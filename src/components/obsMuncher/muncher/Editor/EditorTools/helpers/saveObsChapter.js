import { getText, postText } from "pankosmia-lib/http";

const isWindows = () => navigator.userAgent.indexOf("Windows") >= 0;

/**
 * Writes one OBS chapter (story) back to content/NN.md.
 * The file alternates text paragraphs (even parts, replaced by chapterContent)
 * and image lines (odd parts, kept from the current file).
 * Pure helper: no React, no snackbar. Throws on failure.
 */
export default async function saveObsChapter({
  localPath,
  chapterIndex,
  chapterContent,
  debug,
}) {
  const fileName = String(chapterIndex).padStart(2, "0");
  const url = `/api/burrito/ingredient/raw/${localPath}?ipath=content/${fileName}.md`;

  const current = await getText(url, debug);
  if (!current.ok) {
    throw new Error(`Failed to read file ${fileName}: ${current.status}`);
  }

  const parts = current.text.split(/\n\r?\n\r?/).map((line, index) => {
    if (index % 2 === 1) {
      return line.replaceAll(/\n/g, " ");
    }
    return chapterContent[index / 2];
  });
  const obsString = parts.join(isWindows() ? "\r\n\r\n" : "\n\n");

  const response = await postText(
    url,
    JSON.stringify({ payload: obsString }),
    debug,
    "application/json",
  );
  if (!response.ok) {
    throw new Error(`Failed to save file ${fileName}: ${response.status}`);
  }
  return response;
}
