"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";

const MENUS = [
  { name: "Wallet", links: [["Create a wallet", "New keys, made on this device", "/wallet?start=create"], ["Use a phrase", "Bring a wallet you already have", "/wallet?start=import"], ["Take the tour", "Five screens, one scroll", "/#tour"]] },
  { name: "Security", links: [["How keys are kept", "Words, encryption and signing", "/#keys"], ["What we can see", "Where each thing is kept", "/#why"], ["Where we are today", "What’s ready and what isn’t", "/#today"]] },
  { name: "Help", links: [["Questions", "Passwords, phrases and fees", "/#questions"]] },
] as const;

export function Nav() {
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      bar.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const toggle = (name: string) => setOpen((now) => (now === name ? null : name));
  const list = (links: readonly (readonly [string, string, string])[]) => links.map(([title, text, href]) => (
    <li key={title}><Link href={href} onClick={() => setOpen(null)}><b>{title}</b><span>{text}</span></Link></li>
  ));

  return (
    <header className="nav" ref={bar}>
      <nav aria-label="Main">
        <ul className="nav-wide">
          {MENUS.map((m) => (
            <li key={m.name}>
              <button className="pill" aria-expanded={open === m.name} aria-controls={`menu-${m.name}`} onClick={() => toggle(m.name)}>{m.name}</button>
              <ul className="menu" id={`menu-${m.name}`} hidden={open !== m.name}>{list(m.links)}</ul>
            </li>
          ))}
          <li><Link className="pill" href="/blog">Blog</Link></li>
        </ul>
        <div className="nav-small">
          <button className="pill" aria-expanded={open === "all"} aria-controls="menu-all" onClick={() => toggle("all")}>{open === "all" ? "Close" : "Menu"}</button>
          <ul className="menu" id="menu-all" hidden={open !== "all"}>{MENUS.map((m) => list(m.links))}{list([["Blog", "Guides in plain words", "/blog"]])}</ul>
        </div>
      </nav>
      <Link className="nav-logo" href="/" aria-label="Lumbra home"><Logo /></Link>
      <div className="nav-end">
        <Link className="pill nav-import" href="/wallet?start=import">I have a phrase</Link>
        <Link className="pill hot" href="/wallet" aria-label="Open wallet">Open<span className="nav-more">&nbsp;wallet</span></Link>
      </div>
    </header>
  );
}
