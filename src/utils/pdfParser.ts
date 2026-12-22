/**
 * Extracts paginated text from uploaded PDF or plain text files using PDF.js.
 */
export async function extractDocumentText(file: File): Promise<{
  pageCount: number;
  extractedText: string;
  mimeType: string;
}> {
  const lower = file.name.toLowerCase();

  if (file.type === 'text/plain' || lower.endsWith('.txt') || lower.endsWith('.md')) {
    const text = await file.text();
    const trimmed = text.trim();
    return {
      pageCount: Math.max(1, Math.ceil(trimmed.length / 2400)),
      extractedText: trimmed.startsWith('[Page ') ? trimmed : `[Page 1]\n${trimmed}`,
      mimeType: file.type || 'text/plain',
    };
  }

  // Lazy-load PDF.js to keep initial bundle lean
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const maxPages = Math.min(pdf.numPages, 40);
  const pages: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (pageText) {
      pages.push(`[Page ${pageNum}]\n${pageText}`);
    }
  }

  const combined = pages.join('\n\n').trim();
  if (!combined) {
    throw new Error(
      'No selectable text was found in this PDF. Try uploading a text-based PDF or use Image-to-Explanation for scanned pages.',
    );
  }

  return {
    pageCount: pdf.numPages,
    extractedText: combined,
    mimeType: 'application/pdf',
  };
}
