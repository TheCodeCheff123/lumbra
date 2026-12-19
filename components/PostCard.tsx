import Link from "next/link";
import type { Post } from "@/lib/posts";
import { Art } from "./Art";

export function PostCard({ post, wide, level = 3 }: { post: Post; wide?: boolean; level?: 2 | 3 }) {
  const Title = `h${level}` as const;
  return (
    <article className={`post ${post.tone}${wide ? " post-wide" : ""}`}>
      <div>
        <p className="post-meta">{post.topic}</p>
        <Title><Link href={`/blog/${post.slug}`}>{post.title}</Link></Title>
        <p>{post.summary}</p>
      </div>
      <Art name={post.art} sizes={wide ? "(max-width: 820px) 90vw, 50vw" : "(max-width: 820px) 90vw, 32vw"} />
    </article>
  );
}
