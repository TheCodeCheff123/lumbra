import type { ArtName } from "@/components/Art";

type Section = { heading: string; body: string[]; list?: string[] };

export type Post = {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  date: string; // YYYY-MM-DD
  art: ArtName;
  tone: "orange" | "sand" | "ink" | "white";
  intro: string;
  sections: Section[];
};

// Newest first. The first post is the featured one. To publish, add an entry here.
export const POSTS: Post[] = [
  {
    slug: "where-your-coins-are",
    title: "Your coins were never in your wallet",
    summary: "A wallet holds keys, and the network holds the record. Knowing the difference makes everything else easier.",
    topic: "Basics",
    date: "2026-12-18",
    art: "orbit",
    tone: "orange",
    intro: "Open a wallet and you see a balance, so it’s natural to think the coins are inside. They aren’t. What you have is the power to move them.",
    sections: [
      { heading: "The network keeps the record", body: ["A blockchain is a shared list of who holds what. Thousands of computers keep copies of that list and agree on each change. Your balance is an entry on it, next to your address.", "When Lumbra shows you an amount, it has just asked the network what that entry says. Close the tab and the entry is still there."] },
      { heading: "Your wallet keeps the key", body: ["To change your entry, someone has to prove they’re allowed to. That proof is a digital signature, and only your private key can make it.", "So a wallet is closer to a pen than a purse. It holds the one thing that can sign for you."] },
      { heading: "Why this matters", body: ["Once you see it this way, a few puzzling things make sense:"], list: ["Losing your laptop doesn’t lose your coins, as long as you have your recovery phrase.", "Anyone who learns your phrase can sign as you, from anywhere.", "You can open the same wallet in a different app, because the keys are what count."] },
    ],
  },
  {
    slug: "storing-twelve-words",
    title: "Twelve words and where to keep them",
    summary: "Paper beats a screenshot. A short guide to storing a recovery phrase so that you can find it and nobody else can.",
    topic: "Security",
    date: "2026-12-18",
    art: "plate",
    tone: "sand",
    intro: "Your recovery phrase is the wallet. Every key comes from those words, so where you keep them matters more than any other choice you make.",
    sections: [
      { heading: "Why twelve ordinary words?", body: ["Each word comes from a fixed list of 2,048. Your browser picks them using secure random numbers, and part of the last word works as a check that catches most typing mistakes.", "There are so many possible phrases that guessing yours isn’t realistic. The real risk is someone finding your copy."] },
      { heading: "Keep it off your devices", body: ["Photos sync. Notes get backed up. Email sits on a server for years. Any of these can turn one stolen password into a stolen wallet.", "Write the words by hand, in order, and number them. Then read them back once, slowly, against the screen."] },
      { heading: "Plan for a bad day", body: ["Paper burns and gets thrown away by helpful relatives. Think through what would happen if you lost the place where the phrase is stored."], list: ["Keep a second copy in a different building.", "Use metal if fire or water worries you.", "Don’t write what it’s for on the same page.", "Tell one person you trust that it exists, but not what it says."] },
    ],
  },
  {
    slug: "after-you-press-send",
    title: "What happens after you press send",
    summary: "From signature to confirmation, follow a single payment through the few seconds when it seems to be nowhere.",
    topic: "How it works",
    date: "2026-12-18",
    art: "steps",
    tone: "ink",
    intro: "You confirm a payment and it says pending. Here’s what is going on in that gap, and what you can do about it.",
    sections: [
      { heading: "First, a quote", body: ["Before you confirm, Lumbra asks the network how much work your payment needs and what that work costs right now. The figure on the review screen is an estimate of the most you’d pay, and the final fee is often lower.", "On some networks a small data charge can be added on top."] },
      { heading: "Then, a signature", body: ["When you confirm, your browser signs the payment with your key. The signature covers the address and the amount, so nobody can change either one along the way.", "Only the signed payment is sent out. Your key stays where it was."] },
      { heading: "Pending, then confirmed", body: ["The payment joins a queue. Once it’s included in a block, Lumbra marks it confirmed. On most days that takes seconds, though a busy network can take longer.", "A payment can also fail. Your coins stay put when that happens, but the network still charges for the work it did."] },
      { heading: "There’s no undo", body: ["A confirmed payment can’t be recalled by us or by anyone else. The review screen is your last chance to check, so read the whole address and not only the ends."] },
    ],
  },
  {
    slug: "how-lumbra-locks-your-phrase",
    title: "How Lumbra locks your phrase",
    summary: "What we store, what we never see, and why a good password still does most of the work.",
    topic: "Inside Lumbra",
    date: "2026-12-18",
    art: "capsule",
    tone: "white",
    intro: "You shouldn’t have to take our word for how your keys are handled. This is what the wallet does, step by step.",
    sections: [
      { heading: "Your password becomes a key", body: ["Lumbra runs your password through a function called PBKDF2 600,000 times. It takes your browser a moment. For someone guessing millions of passwords, that moment adds up quickly.", "A random value is mixed in too, so two people with the same password end up with different keys."] },
      { heading: "The key seals your words", body: ["Your phrase is encrypted with AES-GCM, a widely used standard that also detects tampering. The sealed result is saved in your browser’s storage. The phrase and the password are not."] },
      { heading: "Unlocked means in memory", body: ["While you’re using the wallet, the phrase is held in memory so it can sign. It’s dropped when you lock, reload or close the tab, or after ten minutes without activity."] },
      { heading: "What this can’t do", body: ["Encryption protects what’s stored. It can’t protect you from harmful software on your computer, or a browser extension that reads what you type.", "Lumbra hasn’t had an independent security audit yet. That’s one reason it only works on test networks today."] },
    ],
  },
  {
    slug: "five-requests-to-refuse",
    title: "Five requests you should always refuse",
    summary: "Most stolen wallets aren’t hacked. Their owners are talked into it. These are the lines to listen for.",
    topic: "Security",
    date: "2026-12-18",
    art: "dial",
    tone: "orange",
    intro: "Breaking good encryption is hard. Asking nicely is easy. Scams change their costumes, but the request underneath is nearly always one of these.",
    sections: [
      { heading: "“Confirm your recovery phrase”", body: ["No support team needs it, and that includes ours. The only place to type your phrase is a wallet you opened yourself, when you’re restoring it."] },
      { heading: "“Send a little to receive more”", body: ["Nobody doubles your money. A payment you send is final, and the second half never arrives."] },
      { heading: "“Move your funds to a safe address”", body: ["Someone calls to say your wallet is under attack and offers to help. The safe address is theirs."] },
      { heading: "“Share your screen and I’ll fix it”", body: ["A shared screen shows your phrase as clearly as a photograph. Close the call, then look for help through a link you already know."] },
      { heading: "“You only have ten minutes”", body: ["Hurry is the tool that makes the other four work. Real problems can wait while you check. If a message won’t let you pause, that’s your answer."] },
    ],
  },
  {
    slug: "practise-on-a-test-network",
    title: "Make your mistakes for free",
    summary: "Test networks work like the real thing with coins that cost nothing. Here’s how to spend a useful half hour on one.",
    topic: "Guides",
    date: "2026-12-18",
    art: "cubes",
    tone: "sand",
    intro: "The first time you send crypto shouldn’t also be the first time it matters. Test networks let you rehearse.",
    sections: [
      { heading: "The same steps, without the stakes", body: ["A test network runs like the main one, with addresses, fees and confirmations. Its coins have no money value, so a mistake costs you nothing.", "Lumbra works on three: Ethereum Sepolia, Base Sepolia and Arbitrum Sepolia."] },
      { heading: "Get some test coins", body: ["Websites called faucets give out small amounts. Copy your address from the Receive screen and paste it in. A faucet needs your address and nothing more, so leave if it asks for your recovery phrase."] },
      { heading: "Four things to try", body: ["Work through these in order and you’ll have done almost everything a wallet is for:"], list: ["Send a small amount to a second wallet of your own.", "Open the payment on the public explorer and find the fee.", "Lock the wallet and unlock it again.", "Remove it from your browser and restore it from your written words."] },
      { heading: "The last one counts most", body: ["Restoring is the only real proof that your written copy is right. It’s far better to find a misspelt word now than on the day you need it."] },
    ],
  },
];

export const findPost = (slug: string) => POSTS.find((p) => p.slug === slug);

export function readTime(post: Post) {
  const text = [post.intro, ...post.sections.flatMap((s) => [s.heading, ...s.body, ...(s.list ?? [])])].join(" ");
  return `${Math.max(1, Math.round(text.split(/\s+/).length / 200))} min read`;
}

export const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
