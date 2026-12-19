"use client";

import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NETWORKS, explorerTx, networkById, publicClient, type Network } from "@/lib/chains";
import { openVault } from "@/lib/vault";
import { accountFrom, formatAmount, loadSent, refreshStatus, saveSent, shortAddress, type SentTx } from "@/lib/wallet";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { Words } from "./Onboarding";
import { Send } from "./Send";

const TABS = ["Wallet", "Send", "Receive", "Activity", "Settings"] as const;
type Tab = (typeof TABS)[number];
type Balances = Record<number, bigint | "error">;

export function Dashboard({ phrase, onLock, onForget }: {
  phrase: string;
  onLock: () => void;
  onForget: (address: string) => void;
}) {
  const address = useMemo(() => accountFrom(phrase)!.address, [phrase]);
  const [tab, setTab] = useState<Tab>("Wallet");
  const [network, setNetwork] = useState<Network>(NETWORKS[0]);
  const [balances, setBalances] = useState<Balances>({});
  const [sent, setSent] = useState<SentTx[]>(() => loadSent(address));

  const refresh = useCallback(async () => {
    await Promise.all(NETWORKS.map(async (n) => {
      const value = await publicClient(n).getBalance({ address }).catch(() => "error" as const);
      setBalances((b) => ({ ...b, [n.chain.id]: value }));
    }));
  }, [address]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 30_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [refresh]);

  useEffect(() => saveSent(address, sent), [address, sent]);

  const waiting = sent.some((t) => t.status === "pending");
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(async () => {
      const pending = loadSent(address).filter((t) => t.status === "pending");
      const done = (await Promise.all(pending.map(refreshStatus))).filter((t) => t.status !== "pending");
      if (!done.length) return;
      setSent((list) => list.map((t) => done.find((d) => d.hash === t.hash) ?? t));
      refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [waiting, address, refresh]);

  const balance = balances[network.chain.id];

  return (
    <div className="app" data-tab={tab}>
      <aside>
        <Logo />
        <nav aria-label="Wallet">
          {TABS.map((t) => (
            <button key={t} aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}><Icon name={t} />{t}</button>
          ))}
        </nav>
        <button className="lock" onClick={onLock}><Icon name="Lock" />Lock</button>
      </aside>

      <main>
        {tab === "Wallet" && (
          <>
            <section className="balance">
              <div className="chips" role="group" aria-label="Network">
                {NETWORKS.map((n) => (
                  <button key={n.chain.id} aria-pressed={n === network} onClick={() => setNetwork(n)}>{n.short}</button>
                ))}
              </div>
              <h1 aria-live="polite">
                {balance === undefined ? "Loading…" : balance === "error" ? "Unavailable" : <>{formatAmount(balance)} <small>ETH</small></>}
              </h1>
              <p>On {network.name}. Test coins, with no money value.</p>
            </section>
            <div className="sheet">
              <div className="acts">
                <button onClick={() => setTab("Send")}><Icon name="Send" />Send</button>
                <button onClick={() => setTab("Receive")}><Icon name="Receive" />Receive</button>
                <CopyTile address={address} />
              </div>
              <h2>Your coins</h2>
              <ul className="rows picks">
                {NETWORKS.map((n) => {
                  const b = balances[n.chain.id];
                  return (
                    <li key={n.chain.id}>
                      <button aria-pressed={n === network} onClick={() => setNetwork(n)}>
                        <i style={{ background: n.color }} />
                        <span>Test ETH<small>{n.name}</small></span>
                        <b>{b === undefined ? "…" : b === "error" ? "Can’t reach network" : formatAmount(b)}</b>
                      </button>
                    </li>
                  );
                })}
              </ul>
            {balance === 0n && <p className="hint">Nothing here yet. Copy your address from Receive, then ask a {network.name} faucet for free test coins.</p>}
              {sent.length > 0 && (
                <>
                  <div className="rows-head"><h2>Latest payments</h2><button className="back" onClick={() => setTab("Activity")}>See all</button></div>
                  <Payments list={sent.slice(0, 3)} />
                </>
              )}
            </div>
          </>
        )}

        {tab === "Send" && (
          <Send
            phrase={phrase} address={address} network={network} onNetwork={setNetwork}
            onSent={(tx) => setSent((list) => [tx, ...list])} onActivity={() => setTab("Activity")}
          />
        )}
        {tab === "Receive" && <Receive address={address} />}
        {tab === "Activity" && <Activity sent={sent} />}
        {tab === "Settings" && <Settings onForget={() => onForget(address)} />}
      </main>
    </div>
  );
}

function CopyTile({ address }: { address: string }) {
  const [note, setNote] = useState("Copy address");
  return (
    <button
      onClick={() => navigator.clipboard.writeText(address).then(() => setNote("Copied"), () => setNote("Couldn’t copy"))}
      onBlur={() => setNote("Copy address")}
    ><Icon name="Copy" /><span role="status">{note}</span></button>
  );
}

function Payments({ list }: { list: SentTx[] }) {
  return (
    <ul className="rows">
      {list.map((t) => {
        const n = networkById(t.chainId);
        return (
          <li key={t.hash}>
            <i style={{ background: n.color }} />
            <span>
              <a href={explorerTx(n, t.hash)} target="_blank" rel="noreferrer">To {shortAddress(t.to)}</a>
              <small>{n.name}, {new Date(t.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</small>
            </span>
            <b>{formatAmount(BigInt(t.value))} ETH<small className={t.status}>{t.status}</small></b>
          </li>
        );
      })}
    </ul>
  );
}

function Receive({ address }: { address: string }) {
  const [note, setNote] = useState("");
  return (
    <section className="panel">
      <h1>Receive</h1>
      <p>This address works on all three test networks. Don’t send real coins to it while Lumbra is in testing.</p>
      <div className="qr"><QRCodeSVG value={address} size={208} fgColor="#24110a" bgColor="#ffffff" title="Your address as a QR code" /></div>
      <code>{address}</code>
      <button
        className="btn dark wide"
        onClick={() => navigator.clipboard.writeText(address).then(
          () => setNote("Copied"),
          () => setNote("Couldn’t copy. Select the address above instead."),
        )}
      >Copy address</button>
      <p role="status">{note}</p>
    </section>
  );
}

function Activity({ sent }: { sent: SentTx[] }) {
  return (
    <section>
      <h1>Activity</h1>
      {sent.length === 0 ? <p className="hint">Payments you send from this browser will show up here.</p> : <Payments list={sent} />}
      <p className="hint">Incoming payments change your balance but aren’t listed here yet.</p>
    </section>
  );
}

function Settings({ onForget }: { onForget: () => void }) {
  const [password, setPassword] = useState("");
  const [words, setWords] = useState("");
  const [error, setError] = useState("");
  const [sure, setSure] = useState(false);

  return (
    <section className="panel">
      <h1>Settings</h1>
      <h2>Recovery phrase</h2>
      {words ? (
        <><Words phrase={words} /><button className="btn line wide" onClick={() => setWords("")}>Hide words</button></>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              setWords(await openVault(password));
              setPassword("");
            } catch {
              setError("That password didn’t work.");
            }
          }}
        >
          <label>Enter your password to see your words
            <input id="reveal-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn dark wide" disabled={!password}>Show words</button>
        </form>
      )}
      <h2>Remove wallet</h2>
      <p>This deletes the wallet from this browser. Only your recovery phrase can bring it back.</p>
      <label className="check"><input id="sure" type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /> I have my recovery phrase written down</label>
      <button className="btn danger wide" disabled={!sure} onClick={onForget}>Remove from this device</button>
    </section>
  );
}
