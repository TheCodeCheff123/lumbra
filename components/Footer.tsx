import Link from "next/link";
import { Art } from "./Art";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="part orange footer" data-tone="orange">
      <div className="footer-top">
        <div>
          <h2>Try it before you trust it</h2>
          <p>Make a wallet, send some free test coins, and see how it all works.</p>
          <Link className="btn dark" href="/wallet?start=create">Create a wallet</Link>
        </div>
        <Art name="coins" sizes="(max-width: 820px) 90vw, 46vw" />
      </div>
      <div className="foot-line">
        <Logo />
        <Link href="/blog">Blog</Link>
        <p>We will never ask for your twelve words. Anyone who does is trying to steal from you.</p>
      </div>
    </footer>
  );
}
