import Link from "next/link";
import { Fragment } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PostCard } from "@/components/PostCard";
import { Rail } from "@/components/Rail";
import { DesktopSnap } from "@/components/Snapshots";
import { Story } from "@/components/Story";
import { POSTS } from "@/lib/posts";

const PLEDGE =
  "We hold no copy of your keys. So there is nothing here for us to freeze, lose or hand over. Your wallet opens for you, and for nobody else.";

// Keep these true to lib/vault.ts, lib/chains.ts and lib/wallet.ts.
const kept = [
  ["Your twelve words", "Encrypted, in this browser", "Never sent"],
  ["Your password", "Not saved anywhere", "Never sent"],
  ["Your list of sent payments", "In this browser", "Not sent to us"],
  ["Your address", "Used to look up your balance", "Seen by the network provider"],
  ["Payments you confirm", "On the blockchain", "Public, like all crypto payments"],
];

const ready = ["Create or restore a wallet", "Send and receive test ETH", "Three test networks", "No fee added by Lumbra"];
const notYet = ["Real money", "An independent security audit", "Tokens other than ETH", "Incoming payments in the activity list"];

const faqs = [
  ["Can Lumbra get into my wallet?", "No. Your words are encrypted on your device and never sent to us, so we have nothing to open it with. It also means we can’t get you back in, so keep your words somewhere safe."],
  ["What if I forget my password?", "Remove the wallet from this device, restore it with your twelve words, and choose a new password."],
  ["What if I lose my twelve words?", "If you still know your password, you can see them again in Settings. If you lose both, nobody can recover the wallet."],
  ["What if Lumbra disappears?", "Your words follow a common standard, BIP-39. You can restore the same wallet in other apps that support Ethereum recovery phrases."],
  ["Can I use real money?", "Not yet. Lumbra runs on test networks, where coins are free and worth nothing. Please don’t import a phrase that holds real money."],
  ["What does a payment cost?", "Lumbra adds no fee. The network charges its own, and you see an estimated maximum before you confirm."],
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Story />

        <section className="part bone pledge" data-tone="light">
          <h2>{PLEDGE.split(" ").map((word, i) => <Fragment key={i}><span>{word}</span>{" "}</Fragment>)}</h2>
        </section>

        <section className="part bone" id="keys" data-tone="light"><Rail /></section>

        <section className="part ink" id="why" data-tone="dark">
          <div className="kept">
            <div className="kept-head">
              <h2>Where everything is kept</h2>
              <p>Trust is easier when you can see the details. Here is each thing Lumbra handles, and who else sees it.</p>
            </div>
            <dl>
              {kept.map(([what, where, who]) => (
                <div key={what}><dt>{what}</dt><dd>{where}</dd><dd className={who.startsWith("N") ? "safe" : undefined}>{who}</dd></div>
              ))}
            </dl>
          </div>
          <div className="browser">
            <h2>Nothing to install</h2>
            <DesktopSnap />
          </div>
        </section>

        <section className="part bone" id="today" data-tone="light">
          <h2 className="rise">Where we are today</h2>
          <div className="today">
            <div className="orange rise"><h3>Ready to try</h3><ul>{ready.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className="white rise"><h3>Not ready yet</h3><ul>{notYet.map((t) => <li key={t}>{t}</li>)}</ul></div>
          </div>
        </section>

        <section className="part bone faq" id="questions" data-tone="light">
          <h2 className="rise">Fair questions</h2>
          <div>{faqs.map(([q, a]) => <details className="rise" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="part bone blog" id="blog" data-tone="light">
          <div className="rail-head rise">
            <h2>Learn before you leap</h2>
            <Link className="btn line" href="/blog">All articles</Link>
          </div>
          <PostCard post={POSTS[0]} wide />
          <div className="posts">{POSTS.slice(1, 4).map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </section>
      </main>

      <Footer />
    </>
  );
}
