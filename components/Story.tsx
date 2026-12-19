"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Art, type ArtName } from "./Art";
import { ActivitySnap, HomeSnap, ReceiveSnap, ReviewSnap, UnlockSnap } from "./Snapshots";

const SCREENS = [HomeSnap, ReviewSnap, ReceiveSnap, ActivitySnap, UnlockSnap];

const PANELS: { tone: string; art: ArtName; title: string; text: string }[] = [
  { tone: "orange", art: "coins", title: "See the cost before you say yes", text: "Every payment stops for a review. You see the full address, the amount and the estimated maximum fee, and nothing moves until you confirm." },
  { tone: "sand", art: "links", title: "Get paid with one address", text: "Show your code or copy your address. It’s the same one on every network Lumbra supports, so there’s less to mix up." },
  { tone: "ink", art: "steps", title: "Check our work yourself", text: "Follow a payment from pending to confirmed, then open it on a public explorer. You never have to take our word for it." },
  { tone: "orange", art: "dial", title: "Walk away and it locks itself", text: "After ten quiet minutes, Lumbra drops your unlocked keys and asks for your password again." },
];

export function Story() {
  const story = useRef<HTMLElement>(null);

  // Panels stack: each one slides over the last while the phone stays put, and its top edge uncovers the next screen.
  // --p runs 1 to 0 as a panel arrives, --q runs 0 to 1 as the next panel covers it.
  useEffect(() => {
    const root = story.current!;
    const view = root.querySelector<HTMLElement>(".screen")!;
    const screens = [...view.children] as HTMLElement[];
    const panels = [...root.querySelectorAll<HTMLElement>(".scene")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (root.getBoundingClientRect().bottom < 0) return;
      const box = view.getBoundingClientRect();
      const tops = panels.map((panel) => panel.getBoundingClientRect().top);
      const part = (top: number) => (calm.matches ? 0 : Math.min(Math.max(top / innerHeight, 0), 1));
      panels.forEach((panel, i) => {
        if (i) screens[i].style.clipPath = `inset(${Math.min(Math.max(tops[i] - box.top, 0), box.height)}px 0 0)`;
        panel.style.setProperty("--p", part(tops[i]).toFixed(4));
        const covered = i + 1 < tops.length && !calm.matches ? 1 - part(tops[i + 1]) : 0;
        panel.style.setProperty("--q", covered.toFixed(4));
        // Links under a covering panel must not take keyboard focus.
        panel.inert = i + 1 < tops.length && tops[i + 1] <= 0;
      });
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);

  return (
    <section className="story" ref={story}>
      <span className="tour-mark" id="tour" />
      <div className="pin">
        <div className="phone" role="img" aria-label="Screens from the Lumbra wallet with example data: balances, payment review, receive code, activity and unlock">
          <div className="screen" aria-hidden="true">{SCREENS.map((Screen, i) => <div key={i}><Screen /></div>)}</div>
        </div>
      </div>

      <div className="scene bone hero" data-tone="light">
        <div className="prop orbit"><Art name="orbit" sizes="(max-width: 820px) 130vw, 64vw" eager /></div>
        <div className="say">
          <h1>The crypto wallet only you can open</h1>
          <p>Your keys are made on your device, locked with your password, and never sent to us. No account, no email, no download.</p>
          <div className="row">
            <Link className="btn hot" href="/wallet?start=create">Create a wallet</Link>
            <Link className="btn line" href="/wallet?start=import">I have a phrase</Link>
          </div>
          <p className="note">Lumbra is in testing. It uses free test coins, so you can try everything without risking money.</p>
        </div>
      </div>

      {PANELS.map((p) => (
        <div className={`scene ${p.tone}`} data-tone={p.tone === "ink" ? "dark" : p.tone === "orange" ? "orange" : "light"} key={p.title}>
          <div className={`prop ${p.art}`}><Art name={p.art} sizes="(max-width: 820px) 130vw, 64vw" /></div>
          <div className="say"><h2>{p.title}</h2><p>{p.text}</p></div>
        </div>
      ))}
    </section>
  );
}
