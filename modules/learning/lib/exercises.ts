import { createHash } from "node:crypto";

/**
 * Parse bagian latihan dari contentMd materi.
 *
 * Bagian latihan adalah heading level berapa pun yang bernama
 * "Exercises", "Latihan", atau "Tugas". Item daftar di bawahnya diambil
 * sampai heading setara atau lebih tinggi. Isi materi tidak diubah;
 * hasil parse hanya dipakai panel checklist terpisah.
 *
 * Memakai node:crypto untuk itemKey, jadi file ini hanya boleh diimpor
 * dari server. Pure function selain hash. Diuji di exercises.test.ts.
 */

export type ExerciseItem = {
  itemKey: string;
  text: string;
  index: number;
};

const SECTION_NAMES = new Set(["exercises", "latihan", "tugas"]);

function plainText(inline: string): string {
  return inline
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeForKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Kunci stabil satu item: hash teks ternormalisasi ditambah urutannya,
 * supaya dua item berteks sama tetap berbeda dan centang tidak berpindah
 * selama teks latihan tidak berubah di content:sync.
 */
export function exerciseItemKey(text: string, index: number): string {
  return createHash("sha256")
    .update(`${index}:${normalizeForKey(text)}`)
    .digest("hex")
    .slice(0, 16);
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const LIST_ITEM_RE = /^(\s*)(?:[-*+]|\d{1,3}[.)])\s+(.*)$/;
const FENCE_RE = /^\s{0,3}(`{3,}|~{3,})/;

export function parseExercises(contentMd: string): ExerciseItem[] {
  const texts: string[] = [];
  let sectionLevel: number | null = null;
  let baseIndent: number | null = null;
  let fence: { marker: string; length: number } | null = null;

  for (const line of contentMd.split("\n")) {
    const fenceMatch = FENCE_RE.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) {
        fence = { marker, length: fenceMatch[1].length };
      } else if (marker === fence.marker && fenceMatch[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (fence) continue;

    const heading = HEADING_RE.exec(line);
    if (heading) {
      const level = heading[1].length;
      const name = plainText(heading[2]).toLowerCase().replace(/:$/, "");
      if (SECTION_NAMES.has(name)) {
        sectionLevel = level;
        baseIndent = null;
      } else if (sectionLevel !== null && level <= sectionLevel) {
        sectionLevel = null;
        baseIndent = null;
      }
      continue;
    }
    if (sectionLevel === null) continue;

    const item = LIST_ITEM_RE.exec(line);
    if (item) {
      const indent = item[1].replace(/\t/g, "  ").length;
      const body = item[2].replace(/^\[[ xX]\]\s+/, "");
      if (baseIndent === null) baseIndent = indent;
      if (indent <= baseIndent) {
        texts.push(body);
      } else if (texts.length > 0) {
        // Item bersarang adalah rincian item di atasnya, bukan latihan
        // tersendiri.
        texts[texts.length - 1] += ` ${body}`;
      }
      continue;
    }

    // Baris lanjutan yang menjorok adalah bagian dari item terakhir.
    if (texts.length > 0 && /^\s{2,}\S/.test(line)) {
      texts[texts.length - 1] += ` ${line.trim()}`;
    }
  }

  return texts
    .map((raw) => plainText(raw))
    .filter((text) => text.length > 0)
    .map((text, index) => ({
      itemKey: exerciseItemKey(text, index),
      text,
      index,
    }));
}
