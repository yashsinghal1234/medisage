import React, { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Renders every page of a PDF Blob/URL directly inline as crisp canvas images.
 * Works natively on Android Chrome, iOS Safari, Firefox, and desktop without iframes or popups.
 */
export const InlinePdfViewer = ({ url, title = 'Document' }) => {
  const [pageImages, setPageImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setPageImages([]);

    (async () => {
      try {
        const res = await fetch(url);
        const buf = await res.arrayBuffer();
        if (cancelled) return;

        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        if (cancelled) return;

        const maxPages = Math.min(pdf.numPages, 25);
        const rendered = [];

        for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const scale = Math.min(2.0, window.devicePixelRatio ? Math.max(1.5, window.devicePixelRatio) : 1.75);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport }).promise;
          if (cancelled) return;
          rendered.push({ pageNum, src: canvas.toDataURL('image/png') });
        }

        if (!cancelled) {
          setPageImages(rendered);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Inline PDF render failed:', err);
          setError('Unable to render PDF pages inline.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [url]);

  if (loading) {
    return (
      <div style={{ padding: '28px 16px', textAlign: 'center', fontSize: '13px', color: '#787774', backgroundColor: '#ffffff' }}>
        Rendering document pages...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px 16px', textAlign: 'center', fontSize: '13px', color: '#b91c1c', backgroundColor: '#fef2f2' }}>
        {error}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#f3f3f1', padding: '10px' }}>
      {pageImages.map((page) => (
        <div
          key={page.pageNum}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            overflow: 'hidden',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
          }}
        >
          <img
            src={page.src}
            alt={`${title} — Page ${page.pageNum}`}
            style={{ display: 'block', width: '100%', height: 'auto' }}
          />
          {pageImages.length > 1 && (
            <div style={{ textAlign: 'center', fontSize: '10.5px', color: '#8a8984', padding: '4px 0', borderTop: '1px solid #f0efea' }}>
              Page {page.pageNum} of {pageImages.length}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
