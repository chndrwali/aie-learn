import { describe, expect, it } from "vitest";
import {
  excerptText,
  makeSearchSnippet,
  normalizeSearchQuery,
  rankLessonSearchHits,
  searchMatchKind,
  stripMarkdownToText,
} from "./search";

describe("normalizeSearchQuery", () => {
  it("merapikan spasi dan memangkas tepi", () => {
    expect(normalizeSearchQuery("  gradient   descent ")).toBe(
      "gradient descent",
    );
    expect(normalizeSearchQuery("   ")).toBe("");
  });
});

describe("stripMarkdownToText", () => {
  it("membuang sintaks markdown dan tag HTML, isi dipertahankan", () => {
    const md =
      "## Judul\n\nLihat [dokumentasi](https://example.com/rahasia) dan **istilah** `kode`.\n\n![diagram alur](gambar.png) <b>tebal</b>";
    const text = stripMarkdownToText(md);
    expect(text).toContain("dokumentasi");
    expect(text).toContain("istilah");
    expect(text).toContain("diagram alur");
    expect(text).not.toContain("https://");
    expect(text).not.toContain("<b>");
    expect(text).not.toContain("##");
  });
});

describe("makeSearchSnippet", () => {
  it("mengembalikan konteks di sekitar kata yang cocok, tanpa isi penuh", () => {
    const filler = "kata pengisi ".repeat(40);
    const content = `${filler}Backpropagation menghitung gradien. ${filler}`;
    const snippet = makeSearchSnippet(content, "backpropagation");
    expect(snippet).not.toBeNull();
    expect(snippet!.toLowerCase()).toContain("backpropagation");
    expect(snippet!.length).toBeLessThanOrEqual(165);
    expect(snippet!.startsWith("…")).toBe(true);
  });

  it("null bila query hanya cocok di judul, bukan di isi", () => {
    expect(makeSearchSnippet("Isi materi lain.", "backpropagation")).toBeNull();
    expect(makeSearchSnippet("Isi materi.", "  ")).toBeNull();
  });

  it("snippet tidak membawa sintaks tautan atau HTML mentah", () => {
    const content =
      "Baca [panduan attention](https://example.com/x) <script>alert(1)</script> sekarang.";
    const snippet = makeSearchSnippet(content, "attention");
    expect(snippet).toContain("panduan attention");
    expect(snippet).not.toContain("https://");
    expect(snippet).not.toContain("<script>");
  });
});

describe("excerptText", () => {
  it("merapikan baris baru dan memotong di batas kata", () => {
    expect(excerptText("baris satu\n\nbaris   dua")).toBe(
      "baris satu baris dua",
    );
    const long = excerptText("kata ".repeat(60), 40);
    expect(long.length).toBeLessThanOrEqual(41);
    expect(long.endsWith("…")).toBe(true);
  });
});

describe("searchMatchKind", () => {
  it("membedakan cocok judul, isi, dan keduanya", () => {
    expect(searchMatchKind("Attention Basics", true, "attention")).toBe(
      "both",
    );
    expect(searchMatchKind("Attention Basics", false, "attention")).toBe(
      "title",
    );
    expect(searchMatchKind("Neural Networks", true, "attention")).toBe(
      "content",
    );
    expect(searchMatchKind("Neural Networks", false, "attention")).toBeNull();
  });
});

describe("rankLessonSearchHits", () => {
  const hits = [
    { title: "Pengantar", sortOrder: 1 },
    { title: "Attention Lanjutan", sortOrder: 50 },
    { title: "Dasar", sortOrder: 2 },
    { title: "Attention Dasar", sortOrder: 10 },
  ];

  it("judul yang cocok didahulukan, lalu sortOrder", () => {
    expect(
      rankLessonSearchHits(hits, "attention").map((h) => h.title),
    ).toEqual([
      "Attention Dasar",
      "Attention Lanjutan",
      "Pengantar",
      "Dasar",
    ]);
  });

  it("menghormati limit dan tidak mengubah input", () => {
    const ranked = rankLessonSearchHits(hits, "attention", 2);
    expect(ranked).toHaveLength(2);
    expect(hits[0].title).toBe("Pengantar");
  });
});
