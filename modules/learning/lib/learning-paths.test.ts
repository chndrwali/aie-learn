import { describe, expect, it } from "vitest";
import {
  LEARNING_PATHS,
  allPathPhaseNumbers,
  getLearningPath,
  validateLearningPaths,
  type LearningPath,
} from "./learning-paths";

describe("config jalur belajar", () => {
  it("config bawaan valid", () => {
    expect(validateLearningPaths(LEARNING_PATHS)).toEqual([]);
  });

  it("memuat jalur wajib dengan urutan fase yang disepakati", () => {
    expect(getLearningPath("membangun-llm-dari-nol")?.phaseNumbers).toEqual([
      1, 3, 7, 10,
    ]);
    expect(getLearningPath("agent-engineering")?.phaseNumbers).toEqual([
      10, 11, 13, 14,
    ]);
    expect(getLearningPath("computer-vision-terapan")?.phaseNumbers).toEqual([
      3, 4,
    ]);
  });

  it("slug tidak dikenal menghasilkan undefined", () => {
    expect(getLearningPath("jalur-karangan")).toBeUndefined();
  });

  it("semua nomor fase gabungan tanpa duplikat dan terurut", () => {
    const numbers = allPathPhaseNumbers();
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(numbers).toContain(1);
    expect(numbers).toContain(19);
  });
});

describe("validateLearningPaths", () => {
  const valid: LearningPath = {
    slug: "jalur-uji",
    title: "Jalur uji",
    description: "Deskripsi jalur uji.",
    phaseNumbers: [1, 3],
  };

  it("menolak config kosong", () => {
    expect(validateLearningPaths([])).not.toEqual([]);
  });

  it("menolak slug duplikat dan slug tidak valid", () => {
    expect(validateLearningPaths([valid, valid])).not.toEqual([]);
    expect(
      validateLearningPaths([{ ...valid, slug: "Jalur Uji" }]),
    ).not.toEqual([]);
  });

  it("menolak judul atau deskripsi kosong", () => {
    expect(validateLearningPaths([{ ...valid, title: " " }])).not.toEqual([]);
    expect(
      validateLearningPaths([{ ...valid, description: "" }]),
    ).not.toEqual([]);
  });

  it("menolak jalur berisi kurang dari dua fase", () => {
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [3] }]),
    ).not.toEqual([]);
  });

  it("menolak nomor fase di luar rentang 0 sampai 19", () => {
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [1, 20] }]),
    ).not.toEqual([]);
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [-1, 3] }]),
    ).not.toEqual([]);
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [1.5, 3] }]),
    ).not.toEqual([]);
  });

  it("menolak fase duplikat dan urutan yang tidak naik", () => {
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [3, 3] }]),
    ).not.toEqual([]);
    expect(
      validateLearningPaths([{ ...valid, phaseNumbers: [7, 3] }]),
    ).not.toEqual([]);
  });
});
