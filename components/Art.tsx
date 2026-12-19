import Image from "next/image";

export type ArtName = "orbit" | "coins" | "links" | "dial" | "plate" | "ribbon" | "steps" | "capsule" | "cubes";

/** Decorative 3D render. Source models live in studio/scene.html. */
export function Art({ name, sizes, eager }: { name: ArtName; sizes: string; eager?: boolean }) {
  return <Image className="art" src={`/art/${name}.webp`} alt="" width={1200} height={1200} sizes={sizes} loading={eager ? "eager" : "lazy"} />;
}
