/**
 * Jalur belajar tematik (gelombang 2, design.md bagian 13).
 *
 * Jalur hanya menyusun ulang fase kurikulum yang sudah ada. Tidak ada
 * materi baru. Fase dirujuk lewat nomor fase (0 sampai 19) yang sama
 * dengan kolom `Phase.number` di database, bukan slug, supaya config ini
 * tidak mengarang slug dan tetap benar bila slug fase berubah.
 * Slug fase dan materi selalu diambil dari database oleh server.
 */
export type LearningPath = {
  slug: string;
  title: string;
  description: string;
  phaseNumbers: readonly number[];
};

export const LEARNING_PATHS: readonly LearningPath[] = [
  {
    slug: "membangun-llm-dari-nol",
    title: "Membangun LLM dari nol",
    description:
      "Matematika dan deep learning dulu, lalu transformer, sampai membangun LLM sendiri dari awal.",
    phaseNumbers: [1, 3, 7, 10],
  },
  {
    slug: "agent-engineering",
    title: "Agent engineering",
    description:
      "Memahami LLM, mengoperasikannya sebagai produk, lalu memberi agent alat dan protokol untuk bekerja.",
    phaseNumbers: [10, 11, 13, 14],
  },
  {
    slug: "computer-vision-terapan",
    title: "Computer vision terapan",
    description:
      "Fondasi deep learning, lalu computer vision untuk tugas gambar yang nyata.",
    phaseNumbers: [3, 4],
  },
  {
    slug: "nlp-dan-generative-ai",
    title: "NLP dan generative AI",
    description:
      "Bahasa dari dasar, arsitektur transformer, lalu model generatif yang dibangun di atasnya.",
    phaseNumbers: [5, 7, 8],
  },
  {
    slug: "produksi-etika-capstone",
    title: "Produksi, etika, dan capstone",
    description:
      "Menjalankan AI di produksi, mempertimbangkan etika dan alignment, lalu menutupnya dengan proyek capstone.",
    phaseNumbers: [17, 18, 19],
  },
];

/** Nomor fase terkecil dan terbesar di kurikulum 20 fase. */
export const MIN_PHASE_NUMBER = 0;
export const MAX_PHASE_NUMBER = 19;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validasi config jalur. Mengembalikan daftar masalah dalam Bahasa
 * Indonesia; daftar kosong berarti config valid. Pure function, diuji di
 * learning-paths.test.ts.
 */
export function validateLearningPaths(
  paths: readonly LearningPath[],
): string[] {
  const problems: string[] = [];
  if (paths.length === 0) {
    problems.push("Config jalur belajar kosong.");
    return problems;
  }

  const seenSlugs = new Set<string>();
  for (const path of paths) {
    if (!SLUG_PATTERN.test(path.slug)) {
      problems.push(`Slug jalur "${path.slug}" tidak valid.`);
    }
    if (seenSlugs.has(path.slug)) {
      problems.push(`Slug jalur "${path.slug}" dipakai lebih dari sekali.`);
    }
    seenSlugs.add(path.slug);

    if (path.title.trim() === "") {
      problems.push(`Jalur "${path.slug}" belum punya judul.`);
    }
    if (path.description.trim() === "") {
      problems.push(`Jalur "${path.slug}" belum punya deskripsi.`);
    }
    if (path.phaseNumbers.length < 2) {
      problems.push(`Jalur "${path.slug}" harus berisi minimal dua fase.`);
    }

    const seenPhases = new Set<number>();
    let previous = MIN_PHASE_NUMBER - 1;
    for (const phaseNumber of path.phaseNumbers) {
      if (
        !Number.isInteger(phaseNumber) ||
        phaseNumber < MIN_PHASE_NUMBER ||
        phaseNumber > MAX_PHASE_NUMBER
      ) {
        problems.push(
          `Nomor fase ${phaseNumber} di jalur "${path.slug}" di luar rentang ${MIN_PHASE_NUMBER} sampai ${MAX_PHASE_NUMBER}.`,
        );
        continue;
      }
      if (seenPhases.has(phaseNumber)) {
        problems.push(
          `Fase ${phaseNumber} muncul dua kali di jalur "${path.slug}".`,
        );
      }
      seenPhases.add(phaseNumber);
      if (phaseNumber <= previous) {
        problems.push(
          `Urutan fase di jalur "${path.slug}" harus naik mengikuti nomor fase.`,
        );
      }
      previous = phaseNumber;
    }
  }

  return problems;
}

/** Jalur berdasarkan slug config; undefined bila tidak ada. */
export function getLearningPath(slug: string): LearningPath | undefined {
  return LEARNING_PATHS.find((path) => path.slug === slug);
}

/** Semua nomor fase yang dipakai jalur mana pun, tanpa duplikat, terurut. */
export function allPathPhaseNumbers(
  paths: readonly LearningPath[] = LEARNING_PATHS,
): number[] {
  return [...new Set(paths.flatMap((path) => path.phaseNumbers))].sort(
    (a, b) => a - b,
  );
}
