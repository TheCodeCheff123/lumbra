"use client";

import { useRef } from "react";
import { Art, type ArtName } from "./Art";

const CARDS: { art: ArtName; tone: string; title: string; text: string }[] = [
  { art: "plate", tone: "orange", title: "Made on your device", text: "Your browser picks twelve random words. They are the wallet, and you hold the only copy." },
  { art: "capsule", tone: "white", title: "Locked before it’s saved", text: "Your password seals those words with AES-256 encryption. Only the sealed version is stored, in this browser." },
  { art: "ribbon", tone: "ink", title: "Signed without sharing", text: "Payments are signed on your device. The network receives your signature and never your key." },
  { art: "cubes", tone: "sand", title: "Safe to practise", text: "Create, send and restore on three test networks. The coins are free, so mistakes cost nothing." },
];

export function Rail() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (by: number) => {
    const el = rail.current!;
    el.scrollBy({ left: by * (el.firstElementChild!.clientWidth + 16), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <>
      <div className="rail-head">
        <h2>How your keys stay yours</h2>
        <div>
          <button className="round" aria-label="Previous cards" onClick={() => move(-1)}>←</button>
          <button className="round" aria-label="Next cards" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <ul className="rail" ref={rail} tabIndex={0} aria-label="How Lumbra keeps your keys">
        {CARDS.map((c) => (
          <li className={c.tone} key={c.art}><h3>{c.title}</h3><p>{c.text}</p><Art name={c.art} sizes="(max-width: 820px) 80vw, 440px" /></li>
        ))}
      </ul>
    </>
  );
}
