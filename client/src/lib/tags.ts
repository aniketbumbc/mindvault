/** "#pricing-v2" in text becomes the tag "pricing-v2" (lowercase, no duplicates). */
export function tagsFrom(text: string): string[] {
  return [...new Set([...text.matchAll(/(?:^|\s)#([a-z0-9][\w-]*)/gi)].map((m) => m[1].toLowerCase()))];
}
