/**
 * Client-side PDF text extraction (Section 4.2.2 / Module 3).
 *
 * Uses `react-pdftotext` (built on Mozilla PDF.js) exactly as specified in the
 * project report. By default that library loads the PDF.js worker from the
 * unpkg CDN, which fails on an offline localhost machine — so we re-point the
 * shared PDF.js GlobalWorkerOptions to a worker file bundled locally by Vite.
 */
import pdfToText from 'react-pdftotext';
import { GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Must run after react-pdftotext is imported (it sets the CDN URL on import).
GlobalWorkerOptions.workerSrc = workerUrl;

export default async function extractPdfText(file) {
  GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfToText(file);
}
