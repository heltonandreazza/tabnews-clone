export const TABNEWS_URL = "https://www.tabnews.com.br";

/**
 * Returns the total number of published posts on TabNews, or `null` when the
 * API does not answer.
 *
 * The API sends the row count in the `x-pagination-total-rows` header, so one
 * row per page is enough. `strategy=new` counts every published post: the
 * default `relevant` strategy returns only a small ranked subset. Comments are
 * not counted, because `with_children` defaults to `false`.
 *
 * `cache: "no-store"` fetches on every request. Without it, Next.js fetches
 * once at build time and prerenders the page.
 */
export async function getPublishedPostCount(): Promise<number | null> {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) && total >= 0 ? total : null;
  } catch {
    return null;
  }
}
