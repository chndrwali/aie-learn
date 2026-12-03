/**
 * Pencarian catatan: mencocokkan judul materi, judul fase, dan isi penuh
 * catatan (bukan hanya cuplikan), tidak peka huruf besar/kecil.
 */
export function noteMatchesQuery(
  note: { lessonTitle: string; phaseTitle: string; body: string },
  query: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [note.lessonTitle, note.phaseTitle, note.body]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
