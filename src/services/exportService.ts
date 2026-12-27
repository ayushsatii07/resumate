import type { CVData, CVSection } from '../types';

export function buildPlainText(cv: CVData): string {
  const lines: string[] = [];
  const contact = cv.sections.find((s) => s.type === 'contact' && s.visible)?.data;

  if (contact) {
    if (contact.fullName) lines.push(contact.fullName);
    const details = [
      contact.email,
      contact.phone,
      contact.location,
      contact.website,
      contact.linkedin,
      contact.github,
    ].filter(Boolean);
    if (details.length) lines.push(details.join(' | '));
    lines.push('');
  }

  const sections = [...cv.sections]
    .filter((s) => s.visible && s.type !== 'contact')
    .sort((a, b) => a.order - b.order);

  sections.forEach((section) => {
    const data = section.data || {};
    const body: string[] = [];

    switch (section.type) {
      case 'summary':
        if (data.content?.trim()) body.push(data.content.trim());
        break;
      case 'experience':
        (data.items || []).forEach((item: any) => {
          const period = item.current ? `${item.startDate} - Present` : `${item.startDate} - ${item.endDate}`;
          body.push(`${item.position || 'Role'} — ${item.company || ''}`);
          body.push([period, item.location].filter(Boolean).join(' | '));
          if (item.description) body.push(item.description);
          body.push('');
        });
        break;
      case 'education':
        (data.items || []).forEach((item: any) => {
          body.push(`${item.degree || ''}${item.field ? ` in ${item.field}` : ''} — ${item.institution || ''}`);
          body.push([`${item.startDate} - ${item.endDate}`, item.location, item.gpa ? `GPA: ${item.gpa}` : ''].filter(Boolean).join(' | '));
          if (item.description) body.push(item.description);
          body.push('');
        });
        break;
      case 'skills':
        if (data.items?.length) body.push(data.items.join(', '));
        break;
      case 'projects':
        (data.items || []).forEach((item: any) => {
          body.push(`${item.name || ''}${item.startDate ? ` (${item.startDate}${item.endDate ? ` - ${item.endDate}` : ''})` : ''}`);
          if (item.technologies?.length) body.push(`Tech: ${item.technologies.join(', ')}`);
          if (item.description) body.push(item.description);
          if (item.url || item.github) body.push([item.url, item.github].filter(Boolean).join(' | '));
          body.push('');
        });
        break;
      case 'certifications':
        (data.items || []).forEach((item: any) => {
          body.push(`${item.name || ''} — ${item.issuer || ''}${item.issueDate ? ` (${item.issueDate})` : ''}`);
        });
        break;
      case 'languages':
        (data.items || []).forEach((item: any) => {
          body.push(`${item.name}${item.level ? ` — ${item.level}` : ''}`);
        });
        break;
      case 'hobbies':
        if (data.items?.length) body.push(data.items.join(', '));
        break;
    }

    const content = body.join('\n').trim();
    if (!content) return;
    lines.push(section.title.toUpperCase());
    lines.push(content);
    lines.push('');
  });

  return lines.join('\n').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sectionToHtml(section: CVSection, accent: string): string {
  const data = section.data || {};
  let inner = '';

  switch (section.type) {
    case 'summary':
      inner = `<p>${escapeHtml(data.content || '')}</p>`;
      break;
    case 'experience':
      inner = (data.items || [])
        .map(
          (item: any) => `
          <div class="item">
            <div class="row"><strong>${escapeHtml(item.position || '')}</strong><span>${escapeHtml(item.startDate || '')} - ${escapeHtml(item.current ? 'Present' : item.endDate || '')}</span></div>
            <div class="muted">${escapeHtml(item.company || '')}${item.location ? ` — ${escapeHtml(item.location)}` : ''}</div>
            ${item.description ? `<p>${escapeHtml(item.description).replace(/\n/g, '<br/>')}</p>` : ''}
          </div>`
        )
        .join('');
      break;
    case 'education':
      inner = (data.items || [])
        .map(
          (item: any) => `
          <div class="item">
            <div class="row"><strong>${escapeHtml(item.degree || '')}${item.field ? ` in ${escapeHtml(item.field)}` : ''}</strong><span>${escapeHtml(item.startDate || '')} - ${escapeHtml(item.endDate || '')}</span></div>
            <div class="muted">${escapeHtml(item.institution || '')}${item.gpa ? ` — GPA: ${escapeHtml(item.gpa)}` : ''}</div>
            ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
          </div>`
        )
        .join('');
      break;
    case 'skills':
      inner = `<p>${(data.items || []).map((s: string) => escapeHtml(s)).join(' • ')}</p>`;
      break;
    case 'projects':
      inner = (data.items || [])
        .map(
          (item: any) => `
          <div class="item">
            <div class="row"><strong>${escapeHtml(item.name || '')}</strong><span>${escapeHtml(item.startDate || '')}${item.endDate ? ` - ${escapeHtml(item.endDate)}` : ''}</span></div>
            ${item.technologies?.length ? `<div class="muted">${escapeHtml(item.technologies.join(', '))}</div>` : ''}
            ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
            ${item.url ? `<div class="muted">${escapeHtml(item.url)}</div>` : ''}
          </div>`
        )
        .join('');
      break;
    case 'certifications':
      inner = (data.items || [])
        .map(
          (item: any) => `
          <div class="item">
            <div class="row"><strong>${escapeHtml(item.name || '')}</strong><span>${escapeHtml(item.issueDate || '')}</span></div>
            <div class="muted">${escapeHtml(item.issuer || '')}</div>
          </div>`
        )
        .join('');
      break;
    case 'languages':
      inner = `<p>${(data.items || [])
        .map((item: any) => `${escapeHtml(item.name || '')}${item.level ? ` (${escapeHtml(item.level)})` : ''}`)
        .join(' • ')}</p>`;
      break;
    case 'hobbies':
      inner = `<p>${(data.items || []).map((s: string) => escapeHtml(s)).join(' • ')}</p>`;
      break;
  }

  if (!inner.trim()) return '';

  return `<section><h2 style="color:${accent};border-bottom:1px solid ${accent}40">${escapeHtml(section.title)}</h2>${inner}</section>`;
}

export function buildWordHtml(cv: CVData): string {
  const accent = cv.themeSettings.accentColor;
  const contact = cv.sections.find((s) => s.type === 'contact' && s.visible)?.data;
  const contactLine = contact
    ? [contact.email, contact.phone, contact.location, contact.website, contact.linkedin, contact.github]
        .filter(Boolean)
        .map((v: string) => escapeHtml(v))
        .join(' • ')
    : '';

  const sections = [...cv.sections]
    .filter((s) => s.visible && s.type !== 'contact')
    .sort((a, b) => a.order - b.order)
    .map((s) => sectionToHtml(s, accent))
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(cv.title)}</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; color: #1f2937; font-size: 11pt; line-height: 1.5; margin: 36px; }
  h1 { color: ${accent}; margin: 0 0 6px; font-size: 24pt; }
  h2 { font-size: 13pt; text-transform: uppercase; letter-spacing: 0.5px; padding-bottom: 4px; margin: 22px 0 10px; }
  p { margin: 4px 0; }
  .contact { color: #4b5563; margin-bottom: 18px; }
  .item { margin-bottom: 12px; }
  .row { display: flex; justify-content: space-between; }
  .muted { color: #4b5563; }
</style>
</head>
<body>
  ${contact ? `<h1>${escapeHtml(contact.fullName || 'Your Name')}</h1><div class="contact">${contactLine}</div>` : ''}
  ${sections}
</body>
</html>`;
}

function sanitizeFileName(name: string): string {
  return (name || 'Resume').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'Resume';
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface PageBreak {
  startPx: number;
  endPx: number;
}

/**
 * Split the rendered CV into A4 pages. Breaks prefer the bottom or top of a
 * block (heading, paragraph, job entry) so text lines stay in one piece.
 */
function getPageBreaks(element: HTMLElement, canvasWidth: number, canvasHeight: number): PageBreak[] {
  const rootRect = element.getBoundingClientRect();
  const elementWidth = element.offsetWidth || rootRect.width;
  const scale = canvasWidth / elementWidth;
  const pageHeightCss = elementWidth * (297 / 210);
  const pageHeightPx = pageHeightCss * scale;

  const candidates = new Set<number>();
  element.querySelectorAll<HTMLElement>('*').forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.height <= 0 || rect.height > pageHeightCss) return;
    const top = Math.round((rect.top - rootRect.top) * scale);
    const bottom = Math.round((rect.bottom - rootRect.top) * scale);
    if (top > 0 && top < canvasHeight) candidates.add(top);
    if (bottom > 0 && bottom < canvasHeight) candidates.add(bottom);
  });

  const sortedCandidates = [...candidates].sort((a, b) => a - b);
  const breaks: PageBreak[] = [];
  const tolerancePx = 2; // Ignore rounding slivers that would create a blank page
  let offset = 0;

  while (offset < canvasHeight) {
    const remaining = canvasHeight - offset;
    if (remaining <= pageHeightPx + tolerancePx) {
      breaks.push({ startPx: offset, endPx: canvasHeight });
      break;
    }

    const idealEnd = offset + pageHeightPx;
    const minEnd = offset + pageHeightPx * 0.6;
    let cut = Math.floor(idealEnd);

    for (let i = sortedCandidates.length - 1; i >= 0; i--) {
      const candidate = sortedCandidates[i];
      if (candidate > idealEnd - 1) continue;
      if (candidate < minEnd) break;
      if (candidate > offset + 20) {
        cut = candidate;
        break;
      }
    }

    if (cut <= offset) cut = Math.floor(idealEnd);
    breaks.push({ startPx: offset, endPx: cut });
    offset = cut;
  }

  return breaks;
}

/**
 * High-quality raster PDF fallback (direct download without print dialog).
 * Uses scale: 4 and lossless PNG so text stays sharp without JPEG ringing.
 */
export async function exportToPDFRaster(cv: CVData, elementId = 'cv-export'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Resume preview element not found');

  const [{ jsPDF }, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);
  const html2canvas = html2canvasModule.default;

  await document.fonts?.ready.catch(() => undefined);

  const width = element.offsetWidth || 794;
  const height = element.scrollHeight || element.offsetHeight || 1123;

  const canvas = await html2canvas(element, {
    scale: 4,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    width,
    height,
    windowWidth: width,
    windowHeight: height,
    scrollX: 0,
    scrollY: 0,
    logging: false,
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = 210;
  const pageHeight = 297;
  const pxPerMm = canvas.width / pageWidth;
  const breaks = getPageBreaks(element, canvas.width, canvas.height);

  breaks.forEach(({ startPx, endPx }, pageIndex) => {
    const sliceHeight = Math.max(1, endPx - startPx);
    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeight;

    const ctx = sliceCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not create canvas context');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, startPx, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

    // Lossless PNG avoids fuzzy JPEG artifacts around sharp resume text.
    const image = sliceCanvas.toDataURL('image/png');
    if (pageIndex > 0) pdf.addPage();
    pdf.addImage(image, 'PNG', 0, 0, pageWidth, Math.min(pageHeight, sliceHeight / pxPerMm), undefined, 'FAST');
  });

  pdf.save(`${sanitizeFileName(cv.title)}.pdf`);
}

/**
 * Vector PDF export via a hidden print iframe.
 * Produces real selectable, ATS-readable text with exact browser alignment.
 */
export async function exportToPDF(cv: CVData, elementId = 'cv-export'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Resume preview element not found');

  await document.fonts?.ready.catch(() => undefined);

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!frameDoc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return exportToPDFRaster(cv, elementId);
  }

  // Copy active stylesheets & font links so templates match pixel-for-pixel.
  const styleNodes = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map((node) => node.outerHTML)
    .join('\n');

  const title = sanitizeFileName(cv.title);

  frameDoc.open();
  frameDoc.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  ${styleNodes}
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      width: 210mm !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-sheet {
      width: 794px !important;
      margin: 0 auto !important;
      background: #ffffff !important;
      overflow: visible !important;
    }
    .print-sheet section,
    .print-sheet header,
    .print-sheet li {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .print-sheet h2,
    .print-sheet h3 {
      break-after: avoid;
      page-break-after: avoid;
    }
  </style>
</head>
<body>
  <div class="print-sheet">${element.outerHTML}</div>
</body>
</html>`);
  frameDoc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  };

  await new Promise<void>((resolve) => {
    const win = iframe.contentWindow!;
    const triggerPrint = async () => {
      try {
        await win.document.fonts?.ready.catch(() => undefined);
      } finally {
        setTimeout(() => {
          win.focus();
          win.print();
          cleanup();
          resolve();
        }, 250);
      }
    };

    if (win.document.readyState === 'complete') {
      void triggerPrint();
    } else {
      iframe.onload = () => void triggerPrint();
    }
  });
}

export function exportToWord(cv: CVData): void {
  const blob = new Blob(['\ufeff', buildWordHtml(cv)], {
    type: 'application/msword;charset=utf-8',
  });
  downloadBlob(blob, `${sanitizeFileName(cv.title)}.doc`);
}

export function exportToText(cv: CVData): void {
  const blob = new Blob([buildPlainText(cv)], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, `${sanitizeFileName(cv.title)}.txt`);
}
