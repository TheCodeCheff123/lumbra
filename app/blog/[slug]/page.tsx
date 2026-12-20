import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Art } from "@/components/Art";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PostCard } from "@/components/PostCard";
import { POSTS, findPost, longDate, readTime } from "@/lib/posts";

const SHARE_ALT = "Lumbra: the crypto wallet only you can open";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => POSTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.summary,
    // Setting openGraph here replaces the one from the layout, so the share image is named again.
    openGraph: {
      type: "article",
      siteName: "Lumbra",
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      images: { url: "/opengraph-image.png", width: 1200, height: 630, alt: SHARE_ALT },
    },
  };
}

export default async function Article({ params }: Props) {
  const post = findPost((await params).slug);
  if (!post) notFound();
  const at = POSTS.indexOf(post);
  const next = [1, 2, 3].map((n) => POSTS[(at + n) % POSTS.length]);
  const tone = post.tone === "ink" ? "dark" : post.tone === "orange" ? "orange" : "light";

  return (
    <>
      <Nav />
      <main>
        <article>
          <header className={`part lead ${post.tone}`} data-tone={tone}>
            <div>
              <Link href="/blog">All articles</Link>
              <h1>{post.title}</h1>
              <p className="post-meta">{post.topic}<time dateTime={post.date}>{longDate(post.date)}</time><span>{readTime(post)}</span></p>
            </div>
            <Art name={post.art} sizes="(max-width: 820px) 90vw, 46vw" eager />
          </header>
          <div className="part bone prose" data-tone="light">
            <p className="intro">{post.intro}</p>
            {post.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                {s.body.map((text) => <p key={text}>{text}</p>)}
                {s.list && <ul>{s.list.map((item) => <li key={item}>{item}</li>)}</ul>}
              </section>
            ))}
          </div>
        </article>
        <aside className="part bone more" data-tone="light">
          <h2>Keep reading</h2>
          <div className="posts">{next.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </aside>
      </main>
      <Footer />
    </>
  );
}
