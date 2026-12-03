import { describe, expect, it } from "vitest";
import { exerciseItemKey, parseExercises } from "./exercises";

describe("parseExercises", () => {
  it("mengambil item bernomor di bawah heading Exercises", () => {
    const md = [
      "# Judul",
      "",
      "Isi materi.",
      "",
      "## Exercises",
      "",
      "1. Latihan pertama.",
      "2. Latihan kedua dengan `kode` dan **tebal**.",
      "",
      "## Key Terms",
      "",
      "- Bukan latihan.",
    ].join("\n");
    const items = parseExercises(md);
    expect(items.map((i) => i.text)).toEqual([
      "Latihan pertama.",
      "Latihan kedua dengan kode dan tebal.",
    ]);
    expect(items[0].index).toBe(0);
    expect(items[0].itemKey).toBe(exerciseItemKey("Latihan pertama.", 0));
  });

  it("menerima heading Latihan dan Tugas di level berapa pun", () => {
    const md = [
      "### Latihan",
      "",
      "- Satu.",
      "",
      "#### Tugas:",
      "",
      "- Dua.",
      "",
      "## Penutup",
      "",
      "- Tiga.",
    ].join("\n");
    expect(parseExercises(md).map((i) => i.text)).toEqual(["Satu.", "Dua."]);
  });

  it("berhenti di heading setara, lanjut melewati subheading", () => {
    const md = [
      "## Exercises",
      "",
      "1. Pertama.",
      "",
      "### Bagian mudah",
      "",
      "2. Kedua.",
      "",
      "## Further Reading",
      "",
      "- Bukan latihan.",
    ].join("\n");
    expect(parseExercises(md).map((i) => i.text)).toEqual([
      "Pertama.",
      "Kedua.",
    ]);
  });

  it("mengabaikan heading dan item di dalam pagar kode", () => {
    const md = [
      "```markdown",
      "## Exercises",
      "1. Contoh di dalam kode.",
      "```",
      "",
      "## Exercises",
      "",
      "1. Latihan sungguhan.",
      "",
      "```python",
      "- bukan item",
      "```",
    ].join("\n");
    expect(parseExercises(md).map((i) => i.text)).toEqual([
      "Latihan sungguhan.",
    ]);
  });

  it("item bersarang dan baris lanjutan menempel ke item di atasnya", () => {
    const md = [
      "## Exercises",
      "",
      "1. Buat model sederhana.",
      "   - Pakai dataset kecil.",
      "   Lanjutan penjelasan.",
      "2. Bandingkan hasilnya.",
    ].join("\n");
    expect(parseExercises(md).map((i) => i.text)).toEqual([
      "Buat model sederhana. Pakai dataset kecil. Lanjutan penjelasan.",
      "Bandingkan hasilnya.",
    ]);
  });

  it("membersihkan checkbox dan tautan markdown", () => {
    const md = [
      "## Latihan",
      "",
      "- [ ] Baca [dokumentasi](https://example.com) dulu.",
      "- [x] Kerjakan soal.",
    ].join("\n");
    expect(parseExercises(md).map((i) => i.text)).toEqual([
      "Baca dokumentasi dulu.",
      "Kerjakan soal.",
    ]);
  });

  it("kosong bila tidak ada bagian latihan", () => {
    expect(parseExercises("# Judul\n\n- Item biasa.\n")).toEqual([]);
    expect(parseExercises("## Exercises\n\nBelum ada item.\n")).toEqual([]);
  });
});

describe("exerciseItemKey", () => {
  it("stabil terhadap kapital dan spasi berlebih", () => {
    expect(exerciseItemKey("Latihan  Pertama.", 0)).toBe(
      exerciseItemKey("latihan pertama.", 0),
    );
  });

  it("berbeda untuk urutan berbeda walau teks sama", () => {
    expect(exerciseItemKey("Ulangi.", 0)).not.toBe(
      exerciseItemKey("Ulangi.", 1),
    );
  });
});
