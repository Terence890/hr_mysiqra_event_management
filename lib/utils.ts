export { cn } from "cn";

export const AVATAR_STYLES = [
  "adventurer",
  "avataaars",
  "big-ears",
  "bottts",
  "fun-emoji",
  "identicon",
  "initials",
  "lorelei",
  "micah",
  "miniavs",
  "notionists",
  "open-peeps",
  "personas",
  "shapes",
  "thumbs",
] as const;

export const AVATAR_COLORS = [
  "D4A54A",
  "F3D28A",
  "C89B3C",
  "1A1A1A",
  "71717A",
  "4FAF72",
  "60A5FA",
  "F97316",
] as const;

export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export function getDiceBearAvatarUrl(params: {
  seed: string;
  style?: AvatarStyle;
  backgroundColor?: string;
  size?: number;
}) {
  const style = params.style && AVATAR_STYLES.includes(params.style) ? params.style : "initials";
  const seed = encodeURIComponent(params.seed.trim() || "MYSIQRA");
  const url = new URL(`https://api.dicebear.com/10.x/${style}/svg`);
  url.searchParams.set("seed", seed);
  if (params.size) url.searchParams.set("size", String(params.size));
  if (params.backgroundColor) url.searchParams.set("backgroundColor", params.backgroundColor.replace("#", ""));
  return url.toString();
}
