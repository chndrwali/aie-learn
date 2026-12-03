/**
 * Logika murni pencarian Cmd+K (design.md 7.10).
 *
 * Pure function, tanpa I/O dan tanpa impor Prisma. Diuji di search.test.ts.
 * Dipakai oleh modules/learning/server/search.ts dan notes.ts (excerpt).
 */

/** Query dibersihkan: spasi berlebih dirapikan, huruf tidak diubah. */
export function normalizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/**
 * Markdown diubah jadi teks polos untuk snippet: sintaks tautan, gambar,
 * heading, dan tag HTML dibuang, isinya dipertahankan. Hasilnya teks biasa,
 * aman dirender sebagai teks (bukan HTML).
 */
export function stripMarkdownToText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^```[^\n]*$/gm, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  const body = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return `${body.trimEnd()}…`;
}

/**
 * Snippet pendek di sekitar kemunculan pertama query di isi materi.
 * Null bila query tidak ada di isi (mis. hanya judul yang cocok), supaya UI
 * tidak menampilkan cuplikan yang tidak relevan. contentMd penuh tidak
 * pernah dikembalikan ke client.
 */
export function makeSearchSnippet(
  contentMd: string,
  query: string,
  maxLength = 160,
): string | null {
  const q = normalizeSearchQuery(query);
  if (!q) return null;
  const text = stripMarkdownToText(contentMd);
  const index = text.toLowerCase().indexOf(q.toLowerCase());
  if (index < 0) return null;

  const context = Math.max(0, Math.floor((maxLength - q.length) / 2));
  let start = Math.max(0, index - context);
  if (start > 0) {
    const nextSpace = text.indexOf(" ", start);
    if (nextSpace > 0 && nextSpace < index) start = nextSpace + 1;
  }
  let end = Math.min(text.length, start + maxLength);
  if (end < text.length) {
    const lastSpace = text.lastIndexOf(" ", end);
    if (lastSpace > index) end = lastSpace;
  }
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

/** Cuplikan satu baris untuk daftar catatan: spasi dirapikan lalu dipotong. */
export function excerptText(text: string, maxLength = 160): string {
  return truncateAtWord(text.replace(/\s+/g, " ").trim(), maxLength);
}

export type SearchMatchKind = "title" | "content" | "both";

/** Jenis kecocokan satu materi terhadap query, untuk label di UI bila perlu. */
export function searchMatchKind(
  title: string,
  contentMatched: boolean,
  query: string,
): SearchMatchKind | null {
  const q = normalizeSearchQuery(query).toLowerCase();
  if (!q) return null;
  const titleMatched = title.toLowerCase().includes(q);
  if (titleMatched && contentMatched) return "both";
  if (titleMatched) return "title";
  if (contentMatched) return "content";
  return null;
}

/**
 * Urutan hasil materi: yang judulnya cocok lebih dulu, lalu sortOrder
 * kurikulum. Input tidak diubah; hasil dibatasi limit.
 */
export function rankLessonSearchHits<
  T extends { title: string; sortOrder: number },
>(hits: readonly T[], query: string, limit = 20): T[] {
  const q = normalizeSearchQuery(query).toLowerCase();
  return [...hits]
    .sort((a, b) => {
      const aTitle = q !== "" && a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = q !== "" && b.title.toLowerCase().includes(q) ? 0 : 1;
      if (aTitle !== bTitle) return aTitle - bTitle;
      return a.sortOrder - b.sortOrder;
    })
    .slice(0, limit);
}
