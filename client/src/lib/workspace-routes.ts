/** Pages that exist only in the Personal workspace (Lists live on the Personal Home). */
export const PERSONAL_ONLY_PATHS = ["/goals", "/ideas"] as const;

/** True for a Personal-only page or anything under it (e.g. /ideas?new=1). */
export function isPersonalOnlyPath(pathname: string): boolean {
  return PERSONAL_ONLY_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
