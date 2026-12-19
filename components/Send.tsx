"use client";

import { useState, type FormEvent } from "react";
import { BaseError, InsufficientFundsError, getAddress, isAddress, parseEther, type Address } from "viem";
import { NETWORKS, explorerTx, networkById, type Network } from "@/lib/chains";
import { formatAmount, quoteTransfer, sendTransfer, type Quote, type SentTx } from "@/lib/wallet";

type Review = { to: Address; value: bigint; quote: Quote };

const NO_FUNDS = "You don’t have enough ETH for this amount plus the network fee.";

function reason(e: unknown) {
  if (!(e instanceof BaseError)) return "The network didn’t respond. Please try again.";
  return e.walk((x) => x instanceof InsufficientFundsError) ? NO_FUNDS : e.shortMessage;
}

export function Send({ phrase, address, network, onNetwork, onSent, onActivity }: {
  phrase: string;
  address: Address;
  network: Network;
  onNetwork: (n: Network) => void;
  onSent: (tx: SentTx) => void;
  onActivity: () => void;
}) {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [hash, setHash] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function check(e: FormEvent) {
    e.preventDefault();
    setError("");
    const target = to.trim();
    if (!isAddress(target)) return setError("That address isn’t valid. Paste it again in full.");
    const text = amount.trim();
    if (!/^(\d+(\.\d{1,18})?|\.\d{1,18})$/.test(text)) return setError("Enter an amount like 0.05.");
    const value = parseEther(text);
    if (value <= 0n) return setError("Enter an amount above zero.");
    setBusy(true);
    try {
      const recipient = getAddress(target);
      const quote = await quoteTransfer(network, address, recipient, value);
      if (quote.balance < value + quote.maxFee) setError(NO_FUNDS);
      else setReview({ to: recipient, value, quote });
    } catch (err) {
      setError(reason(err));
    }
    setBusy(false);
  }

  async function confirm() {
    if (!review) return;
    setBusy(true);
    setError("");
    try {
      const sentHash = await sendTransfer(phrase, network, review.to, review.value, review.quote);
      onSent({ hash: sentHash, chainId: network.chain.id, to: review.to, value: review.value.toString(), at: Date.now(), status: "pending" });
      setHash(sentHash);
    } catch (err) {
      setError(reason(err));
    }
    setBusy(false);
  }

  if (hash) {
    return (
      <section className="panel">
        <h1>On its way</h1>
        <p>The network has your payment. It usually confirms within a minute.</p>
        <button className="btn dark wide" onClick={onActivity}>See activity</button>
        <a className="btn line wide" href={explorerTx(network, hash)} target="_blank" rel="noreferrer">View on explorer</a>
      </section>
    );
  }

  if (review) {
    return (
      <section className="panel">
        <h1>Review payment</h1>
        <p>Check the whole address. A payment can’t be undone.</p>
        <dl className="receipt">
          <div><dt>Sending</dt><dd>{formatAmount(review.value)} ETH</dd></div>
          <div className="full"><dt>To</dt><dd><code>{review.to}</code></dd></div>
          <div><dt>Network</dt><dd>{network.name}</dd></div>
          <div><dt>Network fee, estimated maximum</dt><dd>{formatAmount(review.quote.maxFee)} ETH</dd></div>
          <div className="total"><dt>Total, at most</dt><dd>{formatAmount(review.value + review.quote.maxFee)} ETH</dd></div>
        </dl>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn dark wide" disabled={busy} onClick={confirm}>{busy ? "Sending…" : "Confirm and send"}</button>
        <button className="btn line wide" disabled={busy} onClick={() => { setReview(null); setError(""); }}>Change something</button>
      </section>
    );
  }

  return (
    <form className="panel" onSubmit={check}>
      <h1>Send</h1>
      <label>Network
        <select id="send-network" disabled={busy} value={network.chain.id} onChange={(e) => onNetwork(networkById(Number(e.target.value)))}>
          {NETWORKS.map((n) => <option key={n.chain.id} value={n.chain.id}>{n.name}</option>)}
        </select>
      </label>
      <label>To
        <input id="send-to" placeholder="0x…" autoComplete="off" spellCheck={false} disabled={busy} value={to} onChange={(e) => setTo(e.target.value)} />
      </label>
      <label>Amount in ETH
        <input id="send-amount" inputMode="decimal" placeholder="0.05" autoComplete="off" disabled={busy} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn dark wide" disabled={busy}>{busy ? "Checking the fee…" : "Review"}</button>
    </form>
  );
}
