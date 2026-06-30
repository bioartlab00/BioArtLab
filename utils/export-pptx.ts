/**
 * PPTX Export — Key fixes:
 * - Removed all pptx.ShapeType references (they don't exist in pptxgenjs v4 instance API)
 * - Simplified slide creation to avoid silent errors
 * - Correct TipTap JSON tree traversal (listItem → paragraph chains)
 * - Images embedded properly with data: prefix for base64
 * - Tables rendered as native PPTX tables
 */

const SLIDE_W = 10;
const SLIDE_H = 7.5;
const MARGIN = 0.5;
const CONTENT_W = SLIDE_W - MARGIN * 2;
const CHARS_PER_LINE = 95;
const LINE_H = 0.30; // inches per line at 16pt
const BOTTOM_SAFE = SLIDE_H - MARGIN - 0.4;

function estLines(text: string): number {
  return Math.max(1, Math.ceil(text.length / CHARS_PER_LINE));
}

function extractText(node: any): string {
  if (!node) return '';
  if (node.type === 'text') return node.text || '';
  if (Array.isArray(node.content)) return node.content.map(extractText).join('');
  return '';
}

function parseTableRows(tableNode: any): string[][] {
  const rows: string[][] = [];
  for (const row of tableNode.content || []) {
    if (row.type !== 'tableRow') continue;
    const cells: string[] = [];
    for (const cell of row.content || []) {
      if (cell.type !== 'tableCell' && cell.type !== 'tableHeader') continue;
      cells.push(extractText(cell).trim());
    }
    if (cells.length) rows.push(cells);
  }
  return rows;
}

export async function exportToPPTX(
  noteJson: any,
  title: string = 'Research Presentation',
  category: string = '',
  author: string = 'BioArtLab'
) {
  if (typeof window === 'undefined') return;

  const PptxGenJS = (await import('pptxgenjs')).default;
  const pptx = new PptxGenJS();
  pptx.layout  = 'LAYOUT_16x9';
  pptx.title   = title;
  pptx.author  = author;
  pptx.subject = category;

  // ── Helper: create a clean content slide ──────────────────────
  function newSlide() {
    const s = pptx.addSlide();
    // Green top stripe (plain rectangle via addShape)
    s.addShape((pptx as any).shapes.RECTANGLE, {
      x: 0, y: 0, w: SLIDE_W, h: 0.08,
      fill: { color: '52B788' },
      line: { color: '52B788' },
    });
    // Footer watermark
    s.addText('bioartlab.com', {
      x: SLIDE_W - 2.4, y: SLIDE_H - 0.38, w: 2.3, h: 0.3,
      fontSize: 9, color: 'BBBBBB', italic: true, align: 'right',
    });
    return s;
  }

  // ── Title slide ───────────────────────────────────────────────
  {
    const ts = pptx.addSlide();
    // Full-width green band
    ts.addShape((pptx as any).shapes.RECTANGLE, {
      x: 0, y: 2.4, w: SLIDE_W, h: 2.7,
      fill: { color: '52B788' },
      line: { color: '52B788' },
    });
    ts.addText(title, {
      x: 0.8, y: 2.6, w: 8.4, h: 1.5,
      fontSize: 38, bold: true, color: 'FFFFFF',
      align: 'center', fontFace: 'Calibri', autoFit: true,
    });
    const meta = [
      category && `Category: ${category}`,
      `By ${author}`,
    ].filter(Boolean).join('   ·   ');
    ts.addText(meta, {
      x: 0.8, y: 4.25, w: 8.4, h: 0.5,
      fontSize: 18, color: 'FFFFFF', align: 'center', italic: true,
    });
    ts.addText('BioArtLab.com', {
      x: 0, y: SLIDE_H - 0.5, w: SLIDE_W, h: 0.4,
      fontSize: 11, color: '888888', align: 'center', italic: true,
    });
  }

  // ── Slide state ───────────────────────────────────────────────
  let currentSlide = newSlide();
  let currentY = MARGIN + 0.15;

  function ensureY(neededH: number) {
    if (currentY + neededH > BOTTOM_SAFE) {
      currentSlide = newSlide();
      currentY = MARGIN + 0.15;
    }
  }

  // Slide title (H1/H2 → new slide with big heading)
  function addSlideHeading(text: string) {
    currentSlide = newSlide();
    currentY = MARGIN + 0.08;
    currentSlide.addText(text, {
      x: MARGIN, y: currentY, w: CONTENT_W, h: 0.85,
      fontSize: 28, bold: true, color: '2D6A4F',
      fontFace: 'Calibri', autoFit: true,
    });
    currentY += 0.95;
  }

  // Sub-heading H3–H6 (stays on current slide)
  function addSubHeading(text: string, size: number) {
    const lines = estLines(text);
    const h = lines * LINE_H + 0.08;
    ensureY(h + 0.1);
    currentSlide.addText(text, {
      x: MARGIN, y: currentY, w: CONTENT_W, h,
      fontSize: size, bold: true, color: '333333', fontFace: 'Calibri',
    });
    currentY += h + 0.18;
  }

  // Body text with auto-chunk → new slides if needed
  function addBody(text: string, bullet = false) {
    if (!text.trim()) return;
    const maxChars = Math.floor(CHARS_PER_LINE * Math.floor((BOTTOM_SAFE - currentY) / LINE_H));
    let remaining = text.trim();

    while (remaining.length > 0) {
      const available = Math.floor((BOTTOM_SAFE - currentY) / LINE_H) * CHARS_PER_LINE;
      let chunk = remaining.substring(0, Math.max(available, CHARS_PER_LINE * 3));
      if (remaining.length > chunk.length) {
        const sp = chunk.lastIndexOf(' ');
        if (sp > chunk.length * 0.5) chunk = chunk.substring(0, sp);
      }
      remaining = remaining.substring(chunk.length).trim();

      const lines = estLines(chunk);
      const h = lines * LINE_H;
      ensureY(h);

      currentSlide.addText(chunk, {
        x: MARGIN + (bullet ? 0.22 : 0),
        y: currentY,
        w: CONTENT_W - (bullet ? 0.22 : 0),
        h,
        fontSize: 16, color: '444444', fontFace: 'Calibri',
        bullet: bullet ? { type: 'bullet' } : false,
      });
      currentY += h + 0.12;
    }
  }

  // Image
  async function addImg(src: string, caption = '') {
    if (!src) return;
    if (currentY > BOTTOM_SAFE - 2.5) {
      currentSlide = newSlide();
      currentY = MARGIN + 0.15;
    }
    const imgH = Math.min(4.2, BOTTOM_SAFE - currentY - 0.3);
    try {
      const imgOpts: any = {
        x: MARGIN, y: currentY, w: CONTENT_W, h: imgH,
        sizing: { type: 'contain', w: CONTENT_W, h: imgH },
      };
      if (src.startsWith('data:')) {
        imgOpts.data = src;
      } else {
        imgOpts.path = src;
      }
      currentSlide.addImage(imgOpts);
      currentY += imgH + 0.08;
      if (caption) {
        currentSlide.addText(caption, {
          x: MARGIN, y: currentY, w: CONTENT_W, h: 0.28,
          fontSize: 11, italic: true, color: '777777', align: 'center',
        });
        currentY += 0.35;
      }
    } catch (e) {
      console.warn('PPTX image embed failed:', e);
      addBody(`[Image: ${caption || 'figure'}]`);
    }
  }

  // Table
  function addTable(tableNode: any) {
    const rows = parseTableRows(tableNode);
    if (!rows.length) return;
    const colCount = rows[0].length || 1;
    const colW = CONTENT_W / colCount;
    const tableH = rows.length * 0.4 + 0.2;

    if (currentY + tableH > BOTTOM_SAFE) {
      currentSlide = newSlide();
      currentY = MARGIN + 0.15;
    }

    try {
      currentSlide.addTable(rows as any, {
        x: MARGIN, y: currentY,
        colW: Array(colCount).fill(colW),
        rowH: 0.4,
        fontSize: 13,
        color: '333333',
        border: { type: 'solid', color: 'D1D5DB', pt: 0.5 },
        autoPage: true,
        autoPageRepeatHeader: true,
      });
      currentY += tableH + 0.25;
    } catch (e) {
      console.warn('PPTX table failed:', e);
    }
  }

  // ── Recursive TipTap node processor ──────────────────────────
  async function processNode(node: any): Promise<void> {
    if (!node) return;

    switch (node.type) {
      case 'doc':
        for (const c of node.content || []) await processNode(c);
        break;

      case 'heading': {
        const text = extractText(node).trim();
        if (!text) break;
        const lv = node.attrs?.level ?? 1;
        if (lv <= 2) addSlideHeading(text);
        else addSubHeading(text, lv === 3 ? 22 : lv === 4 ? 20 : 18);
        break;
      }

      case 'paragraph': {
        const text = extractText(node).trim();
        if (text) addBody(text);
        break;
      }

      // Lists: iterate listItems → paragraphs inside
      case 'bulletList': {
        for (const li of node.content || []) {
          for (const child of li.content || []) {
            const text = extractText(child).trim();
            if (text) addBody(text, true);
          }
        }
        break;
      }

      case 'orderedList': {
        let idx = node.attrs?.start ?? 1;
        for (const li of node.content || []) {
          for (const child of li.content || []) {
            const text = extractText(child).trim();
            if (text) addBody(`${idx}. ${text}`);
          }
          idx++;
        }
        break;
      }

      case 'blockquote': {
        const text = extractText(node).trim();
        if (text) {
          const lines = estLines(text);
          ensureY(lines * LINE_H + 0.15);
          currentSlide.addText(`" ${text} "`, {
            x: MARGIN + 0.3, y: currentY, w: CONTENT_W - 0.3, h: lines * LINE_H,
            fontSize: 15, italic: true, color: '555555',
          });
          currentY += lines * LINE_H + 0.2;
        }
        break;
      }

      case 'image': {
        const src = node.attrs?.src;
        const alt = node.attrs?.alt || '';
        if (src) await addImg(src, alt);
        break;
      }

      case 'diagramBlock': {
        const { type: dt, src, projectName } = node.attrs || {};
        if (dt === 'upload' && src) {
          await addImg(src, projectName || '');
        } else if (dt === 'canvas') {
          // SVG canvas — can't natively embed, show placeholder
          ensureY(1.6);
          currentSlide.addShape((pptx as any).shapes.RECTANGLE, {
            x: MARGIN, y: currentY, w: CONTENT_W, h: 1.4,
            fill: { color: 'F0FDF4' },
            line: { color: '86EFAC' },
          });
          currentSlide.addText(
            `🖼  Canvas Diagram: ${projectName || 'Untitled'}\nOpen in BioArtLab Studio to view`,
            {
              x: MARGIN + 0.2, y: currentY + 0.3, w: CONTENT_W - 0.4, h: 0.8,
              fontSize: 13, italic: true, color: '2D6A4F', align: 'center',
            }
          );
          currentY += 1.55;
        }
        break;
      }

      case 'table':
        addTable(node);
        break;

      // Scientific callout blocks
      case 'callout':
      case 'summary': {
        const text = extractText(node).trim();
        if (!text) break;
        const label = node.type === 'callout' ? '💡 Key Insight' : '📖 Summary';
        const lines = estLines(text);
        const h = (lines + 1) * LINE_H + 0.3;
        ensureY(h);
        currentSlide.addShape((pptx as any).shapes.RECTANGLE, {
          x: MARGIN, y: currentY, w: CONTENT_W, h,
          fill: { color: 'F0FDF4' },
          line: { color: '86EFAC' },
        });
        currentSlide.addText(label, {
          x: MARGIN + 0.15, y: currentY + 0.06, w: CONTENT_W - 0.3, h: 0.3,
          fontSize: 12, bold: true, color: '16A34A',
        });
        currentSlide.addText(text, {
          x: MARGIN + 0.15, y: currentY + 0.37, w: CONTENT_W - 0.3, h: lines * LINE_H,
          fontSize: 14, color: '333333',
        });
        currentY += h + 0.2;
        break;
      }

      case 'keyTerms': {
        const terms: { term: string; definition: string }[] = node.attrs?.terms || [];
        if (!terms.length) break;
        ensureY(0.4);
        currentSlide.addText('🏷  Key Terms', {
          x: MARGIN, y: currentY, w: CONTENT_W, h: 0.35,
          fontSize: 14, bold: true, color: '2D6A4F',
        });
        currentY += 0.4;
        for (const t of terms) {
          const text = `${t.term}: ${t.definition}`;
          addBody(text, true);
        }
        break;
      }

      default:
        // Recurse into unknown nodes
        for (const c of node.content || []) await processNode(c);
        break;
    }
  }

  await processNode(noteJson);

  const fileName = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pptx`;
  await pptx.writeFile({ fileName });
}
