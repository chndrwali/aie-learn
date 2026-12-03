import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  buildHeatmap,
  currentStreak,
  mergeDayCounts,
  summarizeActivity,
  weeklyTarget,
  wibDayBounds,
  wibDayKey,
} from "./activity";

describe("wibDayKey", () => {
  it("memakai batas tengah malam WIB, bukan UTC", () => {
    // 16:59 UTC = 23:59 WIB hari yang sama.
    expect(wibDayKey(new Date("2026-12-03T16:59:59Z"))).toBe("2026-12-03");
    // 17:00 UTC = 00:00 WIB hari berikutnya.
    expect(wibDayKey(new Date("2026-12-03T17:00:00Z"))).toBe("2026-12-04");
    expect(wibDayKey(new Date("2026-12-03T17:30:00Z"))).toBe("2026-12-04");
  });

  it("melintasi akhir bulan dan tahun", () => {
    expect(wibDayKey(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
  });
});

describe("wibDayBounds", () => {
  it("awal hari WIB adalah 17:00 UTC hari sebelumnya", () => {
    const { start, end } = wibDayBounds(new Date("2026-12-04T05:00:00Z"));
    expect(start.toISOString()).toBe("2026-12-03T17:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-04T17:00:00.000Z");
  });
});

describe("addDaysToKey", () => {
  it("mundur dan maju melintasi bulan", () => {
    expect(addDaysToKey("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDaysToKey("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("mergeDayCounts", () => {
  it("menghitung log dan memberi hari lama nilai minimal 1", () => {
    const counts = mergeDayCounts(
      [
        new Date("2026-12-04T02:00:00Z"),
        new Date("2026-12-04T03:00:00Z"),
        // 18:00 UTC 3 Des = 01:00 WIB 4 Des, hari WIB yang sama.
        new Date("2026-12-03T18:00:00Z"),
      ],
      [
        // Hari yang sama dengan log: tidak menambah hitungan.
        new Date("2026-12-04T04:00:00Z"),
        // Hari lama tanpa log: terhitung 1.
        new Date("2026-11-20T04:00:00Z"),
        new Date("2026-11-20T05:00:00Z"),
        null,
      ],
    );
    expect(counts.get("2026-12-04")).toBe(3);
    expect(counts.get("2026-11-20")).toBe(1);
    expect(counts.size).toBe(2);
  });
});

describe("currentStreak", () => {
  const today = "2026-12-04";

  it("menghitung hari berurutan yang berakhir hari ini", () => {
    expect(
      currentStreak(["2026-12-02", "2026-12-03", "2026-12-04"], today),
    ).toBe(3);
  });

  it("masih hidup bila terakhir aktif kemarin", () => {
    expect(currentStreak(["2026-12-02", "2026-12-03"], today)).toBe(2);
  });

  it("putus bila terakhir aktif dua hari lalu", () => {
    expect(currentStreak(["2026-12-01", "2026-12-02"], today)).toBe(0);
  });

  it("berhenti di celah dan mengabaikan duplikat", () => {
    expect(
      currentStreak(
        ["2026-11-30", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-04"],
        today,
      ),
    ).toBe(3);
  });

  it("nol tanpa aktivitas", () => {
    expect(currentStreak([], today)).toBe(0);
  });
});

describe("buildHeatmap", () => {
  it("menghasilkan 84 hari berakhir hari ini", () => {
    const counts = new Map([
      ["2026-12-04", 2],
      ["2026-09-12", 1],
      ["2026-09-11", 5],
    ]);
    const heatmap = buildHeatmap(counts, "2026-12-04");
    expect(heatmap).toHaveLength(84);
    expect(heatmap[0]).toEqual({ day: "2026-09-12", count: 1 });
    expect(heatmap[83]).toEqual({ day: "2026-12-04", count: 2 });
    expect(heatmap.filter((d) => d.count > 0)).toHaveLength(2);
  });
});

describe("weeklyTarget", () => {
  it("minggu berjalan Senin sampai Minggu WIB", () => {
    // 4 Des 2026 adalah Jumat; Senin minggu itu 30 Nov 2026.
    const result = weeklyTarget(
      ["2026-11-30", "2026-12-02", "2026-12-04", "2026-11-29"],
      "2026-12-04",
    );
    expect(result.weekStart).toBe("2026-11-30");
    expect(result.weekEnd).toBe("2026-12-06");
    expect(result.activeDays).toBe(3);
    expect(result.target).toBe(5);
    expect(result.days.map((d) => d.active)).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      false,
    ]);
    expect(result.days[4].isToday).toBe(true);
    expect(result.days[5].isFuture).toBe(true);
  });

  it("hari Minggu masih minggu yang sama, Senin berikutnya minggu baru", () => {
    expect(weeklyTarget([], "2026-12-06").weekStart).toBe("2026-11-30");
    expect(weeklyTarget([], "2026-12-07").weekStart).toBe("2026-12-07");
  });
});

describe("summarizeActivity", () => {
  it("pengguna baru tanpa aktivitas", () => {
    const summary = summarizeActivity(
      new Map(),
      new Date("2026-12-04T05:00:00Z"),
    );
    expect(summary.hasActivity).toBe(false);
    expect(summary.activeToday).toBe(false);
    expect(summary.streak).toBe(0);
    expect(summary.weekly.activeDays).toBe(0);
    expect(summary.heatmap).toHaveLength(84);
  });

  it("aktivitas sesudah tengah malam WIB terhitung hari baru", () => {
    const counts = mergeDayCounts(
      [new Date("2026-12-03T16:30:00Z"), new Date("2026-12-03T17:30:00Z")],
      [],
    );
    // Sekarang 00:45 WIB 4 Des.
    const summary = summarizeActivity(counts, new Date("2026-12-03T17:45:00Z"));
    expect(summary.activeToday).toBe(true);
    expect(summary.streak).toBe(2);
    expect(summary.totalActiveDays).toBe(2);
  });
});
