import { QRCodeSVG } from "qrcode.react";
import { NETWORKS } from "@/lib/chains";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";

// Pictures of the wallet, drawn with the same parts and example data so they stay sharp at any size.
// Keep them in step with Dashboard, Send and Onboarding.

const TABS: IconName[] = ["Wallet", "Send", "Receive", "Activity", "Settings"];
const AMOUNTS = ["1.284", "0.6105", "0.35"];

function Frame({ tab, children }: { tab: IconName; children: React.ReactNode }) {
  return (
    <div className={tab === "Wallet" ? "snap snap-home" : "snap"}>
      <div className="snap-top"><Logo /><span className="snap-lock"><Icon name="Lock" /></span></div>
      <div className="snap-body">{children}</div>
      <div className="snap-tabs">
        {TABS.map((t) => <span key={t} className={t === tab ? "on" : undefined}><Icon name={t} />{t}</span>)}
      </div>
    </div>
  );
}

function BalanceCard() {
  return (
    <div className="snap-balance">
      <div className="snap-chips">{NETWORKS.map((n, i) => <span key={n.chain.id} className={i ? undefined : "on"}>{n.short}</span>)}</div>
      <strong>{AMOUNTS[0]} <small>ETH</small></strong>
      <p>Test coins, with no money value</p>
    </div>
  );
}

function Coins() {
  return (
    <>
      <div className="snap-acts">
        <span><Icon name="Send" />Send</span><span><Icon name="Receive" />Receive</span><span><Icon name="Copy" />Copy address</span>
      </div>
      <b className="snap-h">Your coins</b>
      {NETWORKS.map((n, i) => (
        <div className="snap-row" key={n.chain.id}><i style={{ background: n.color }} /><span>Test ETH<small>{n.name}</small></span><b>{AMOUNTS[i]}</b></div>
      ))}
    </>
  );
}

export const HomeSnap = () => <Frame tab="Wallet"><BalanceCard /><Coins /></Frame>;

export const ReviewSnap = () => (
  <Frame tab="Send">
    <b className="snap-title">Review payment</b>
    <p>Check the whole address. A payment can’t be undone.</p>
    <div className="snap-receipt">
      <div><span>Sending</span><b>0.05 ETH</b></div>
      <div><span>To</span><b>0x4b1E…90Cd</b></div>
      <div><span>Network</span><b>{NETWORKS[0].name}</b></div>
      <div><span>Fee, at most</span><b>0.00004 ETH</b></div>
      <div className="total"><span>Total, at most</span><b>0.05004 ETH</b></div>
    </div>
    <span className="snap-btn main">Confirm and send</span>
    <span className="snap-btn edge">Change something</span>
  </Frame>
);

export const ReceiveSnap = () => (
  <Frame tab="Receive">
    <b className="snap-title">Receive</b>
    <p>This address works on all three test networks.</p>
    <div className="snap-qr"><QRCodeSVG value="Example only. Open Lumbra to get your own address." size={180} fgColor="#24110a" bgColor="#ffffff" /></div>
    <code>0x7aF2…31bE</code>
    <span className="snap-btn main">Copy address</span>
  </Frame>
);

const SENT = [["0x4b1E…90Cd", 0, "0.05", "pending"], ["0x19cA…7e02", 1, "0.2", "confirmed"], ["0xD03b…a4F8", 2, "0.015", "confirmed"], ["0x4b1E…90Cd", 0, "0.1", "confirmed"], ["0x88e1…5C6d", 1, "0.03", "confirmed"]] as const;

export const ActivitySnap = () => (
  <Frame tab="Activity">
    <b className="snap-title">Activity</b>
    {SENT.map(([to, net, amount, status], i) => (
      <div className="snap-row" key={i}>
        <i style={{ background: NETWORKS[net].color }} />
        <span>To {to}<small>{NETWORKS[net].name}</small></span>
        <b>{amount} ETH<small className={status}>{status}</small></b>
      </div>
    ))}
  </Frame>
);

export const UnlockSnap = () => (
  <div className="snap snap-gate">
    <Logo />
    <div className="snap-card">
      <b className="snap-title">Welcome back</b>
      <span>Password</span>
      <div className="snap-input">••••••••••••</div>
      <span className="snap-btn main">Unlock</span>
      <u>I forgot my password</u>
    </div>
  </div>
);

export function DesktopSnap() {
  return (
    <div className="desk" role="img" aria-label="The Lumbra wallet open in a desktop browser, with example balances">
      <div className="desk-bar"><i /><i /><i /><span><Icon name="Lock" /> Lumbra wallet</span></div>
      <div className="desk-app">
        <div className="desk-side">
          <Logo />
          {TABS.map((t) => <span key={t} className={t === "Wallet" ? "on" : undefined}><Icon name={t} />{t}</span>)}
        </div>
        <div className="desk-main"><BalanceCard /><Coins /></div>
      </div>
    </div>
  );
}
