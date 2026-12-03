import { describe, expect, it } from "vitest";
import { noteMatchesQuery } from "./note-search";

const note = {
  lessonTitle: "Backpropagation from Scratch",
  phaseTitle: "Fase 3 Deep Learning Core",
  body: `${"isi awal ".repeat(40)}kata kunci di ujung catatan`,
};

describe("noteMatchesQuery", () => {
  it("mencocokkan isi penuh di luar cuplikan", () => {
    expect(noteMatchesQuery(note, "kata kunci di ujung")).toBe(true);
  });

  it("mencocokkan judul dan fase tanpa peka huruf", () => {
    expect(noteMatchesQuery(note, "BACKPROPAGATION")).toBe(true);
    expect(noteMatchesQuery(note, "deep learning")).toBe(true);
  });

  it("query kosong cocok semua, kata asing tidak cocok", () => {
    expect(noteMatchesQuery(note, "  ")).toBe(true);
    expect(noteMatchesQuery(note, "transformer")).toBe(false);
  });
});
