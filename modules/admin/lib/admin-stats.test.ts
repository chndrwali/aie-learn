import { describe, expect, it } from "vitest";
import {
  clampPage,
  isSelfTarget,
  phaseCompletionPercent,
  summarizeSyncReport,
} from "./admin-stats";

describe("phaseCompletionPercent", () => {
  it("menghitung rata-rata penyelesaian pengguna yang pernah mulai", () => {
    expect(
      phaseCompletionPercent({
        completedTotal: 26,
        starters: 2,
        lessonCount: 13,
      }),
    ).toBe(100);
    expect(
      phaseCompletionPercent({
        completedTotal: 13,
        starters: 2,
        lessonCount: 13,
      }),
    ).toBe(50);
  });

  it("nol bila belum ada yang mulai atau fase kosong", () => {
    expect(
      phaseCompletionPercent({ completedTotal: 0, starters: 0, lessonCount: 13 }),
    ).toBe(0);
    expect(
      phaseCompletionPercent({ completedTotal: 3, starters: 1, lessonCount: 0 }),
    ).toBe(0);
  });
});

describe("summarizeSyncReport", () => {
  it("hanya meneruskan angka dari kunci yang dikenal", () => {
    expect(
      summarizeSyncReport({
        added: 2,
        updated: "3",
        secretPath: "/tmp/x",
        durationMs: 1200,
      }),
    ).toEqual({ added: 2, durationMs: 1200 });
  });

  it("report bukan objek menghasilkan ringkasan kosong", () => {
    expect(summarizeSyncReport(null)).toEqual({});
    expect(summarizeSyncReport([1, 2])).toEqual({});
  });
});

describe("isSelfTarget dan clampPage", () => {
  it("mengenali target diri sendiri", () => {
    expect(isSelfTarget("a", "a")).toBe(true);
    expect(isSelfTarget("a", "b")).toBe(false);
  });

  it("membatasi halaman ke rentang yang ada", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(3, 0)).toBe(1);
  });
});
