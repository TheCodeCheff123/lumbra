import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PostCard } from "@/components/PostCard";
import { POSTS } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Plain guides to crypto wallets, recovery phrases and staying safe, from the team behind Lumbra.",
};

export default function Blog() {
  const [first, ...rest] = POSTS;
  return (
    <>
      <Nav />
      <main className="part bone blog" data-tone="light">
        <h1>Crypto, in plain words</h1>
        <PostCard post={first} wide level={2} />
        <div className="posts">{rest.map((p) => <PostCard key={p.slug} post={p} level={2} />)}</div>
      </main>
      <Footer />
    </>
  );
}
