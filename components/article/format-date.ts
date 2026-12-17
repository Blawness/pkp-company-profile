/** Zona waktu dikunci supaya teks dari server dan browser selalu sama. */
export const formatArticleDate = (date: string | Date) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
