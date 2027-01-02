export function buildContext(relevantChunks) {
  return relevantChunks
    .map(
      (chunk) =>
        `<source file="${chunk.payload.filePath}" paragraph="${chunk.payload.paragraphIndex}">\n${chunk.payload.text}\n</source>`,
    )
    .join("\n\n");
  // 'File: sam.txt - Paragraph 1 - Samual Harish Altman .................'
}
