/**
 * PPTX Export — Key fixes:
 * - Removed all pptx.ShapeType references (they don't exist in pptxgenjs v4 instance API)
 * - Simplified slide creation to avoid silent errors
 * - Correct TipTap JSON tree traversal (listItem → paragraph chains)
 * - Images embedded properly with data: prefix for base64
 * - Tables rendered as native PPTX tables
 */

const SLIDE_W = 10;
const SLIDE_H = 5.625; // True 16:9 layout height!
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

function extractFormattedText(node: any): any[] {
  if (!node) return [];
  if (node.type === 'text') {
    const text = node.text || '';
    const options: any = {};
    if (node.marks) {
      for (const mark of node.marks) {
        if (mark.type === 'bold') options.bold = true;
        if (mark.type === 'italic') options.italic = true;
        if (mark.type === 'subscript') options.subscript = true;
        if (mark.type === 'superscript') options.superscript = true;
      }
    }
    return [{ text, options }];
  }
  if (Array.isArray(node.content)) {
    return node.content.flatMap(extractFormattedText);
  }
  return [];
}

function parseTableRows(tableNode: any): any[][] {
  const rows: any[][] = [];
  for (const row of tableNode.content || []) {
    if (row.type !== 'tableRow') continue;
    const cells: any[] = [];
    for (const cell of row.content || []) {
      if (cell.type !== 'tableCell' && cell.type !== 'tableHeader') continue;
      // Extract formatted text blocks for this cell
      let formattedText = extractFormattedText(cell);
      // If empty, supply a blank text node so the cell still renders
      if (!formattedText.length) formattedText = [{ text: '', options: {} }];
      cells.push(formattedText);
    }
    if (cells.length) rows.push(cells);
  }
  return rows;
}

function shapesToSvg(shapes: any[], width: number, height: number, bg: string): string {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`;
  svg += `<defs>
    <marker id="ah" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto">
      <polygon points="0 0, 6 3, 0 6" fill="#1C1A17" />
    </marker>
  </defs>`;
  if (bg && bg !== 'transparent') {
    svg += `<rect width="100%" height="100%" fill="${bg}" />`;
  }
  for (const s of shapes) {
    const fill = s.fill || "transparent";
    const stroke = s.stroke || "#1C1A17";
    const sw = s.strokeWidth || 2;
    const op = s.opacity ?? 1;
    const cx = s.width / 2;
    const cy = s.height / 2;
    
    let t = `transform="translate(${s.x || 0}, ${s.y || 0})`;
    if (s.rotation) t += ` rotate(${s.rotation}, ${cx}, ${cy})`;
    t += `"`;

    svg += `<g ${t} opacity="${op}">`;
    
    if (s.type === 'rectangle') {
      svg += `<rect x="0" y="0" width="${s.width}" height="${s.height}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" rx="${s.cornerRadius||0}" />`;
    } else if (s.type === 'ellipse') {
      svg += `<ellipse cx="${cx}" cy="${cy}" rx="${cx - sw}" ry="${cy - sw}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;
    } else if (s.type === 'line') {
      svg += `<line x1="${sw}" y1="${cy}" x2="${s.width-sw}" y2="${cy}" stroke="${stroke}" stroke-width="${sw}" />`;
    } else if (s.type === 'arrow') {
      svg += `<line x1="2" y1="${cy}" x2="${s.width-8}" y2="${cy}" stroke="${stroke}" stroke-width="${sw}" marker-end="url(#ah)" />`;
    } else if (s.type === 'image' && s.src) {
      svg += `<image href="${s.src}" x="0" y="0" width="${s.width}" height="${s.height}" />`;
    } else if (s.type === 'text') {
      const text = (s.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      svg += `<text x="${cx}" y="${cy}" fill="${stroke}" font-size="${s.fontSize||18}" font-family="sans-serif" text-anchor="middle" dominant-baseline="central">${text}</text>`;
    } else if (s.type === 'triangle') {
      svg += `<polygon points="${cx},${sw} ${s.width-sw},${s.height-sw} ${sw},${s.height-sw}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;
    } else if (s.type === 'hexagon' || s.type === 'pentagon') {
      // Simplified fallback to ellipse
      svg += `<ellipse cx="${cx}" cy="${cy}" rx="${cx - sw}" ry="${cy - sw}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;
    }
    svg += `</g>`;
  }
  svg += `</svg>`;
  return svg;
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

  // ── Slide state ───────────────────────────────────────────────
  let slideHasContent = false;
  let currentY = MARGIN + 0.15;
  let currentSlide: any = null;

  // ── Helper: create a clean content slide ──────────────────────
  function newSlide() {
    const s = pptx.addSlide();
    slideHasContent = false;
    // Green top stripe (plain rectangle via addShape)
    s.addShape((pptx as any).shapes.RECTANGLE, {
      x: 0, y: 0, w: SLIDE_W, h: 0.08,
      fill: { color: '52B788' },
    });
    // Footer watermark Logo (bottom left)
    try {
      s.addImage({
        path: '/Logo/logo-lit.png',
        x: 0.3, y: SLIDE_H - 0.45, w: 1.0, h: 0.3, // True ~3.33 aspect ratio
      });
    } catch(e) {}
    // Footer watermark text
    s.addText('bioartlab.com', {
      x: SLIDE_W - 2.4, y: SLIDE_H - 0.38, w: 2.3, h: 0.3,
      fontSize: 9, color: 'BBBBBB', italic: true, align: 'right',
    });
    return s;
  }

  // ── Title slide ───────────────────────────────────────────────
  {
    const ts = pptx.addSlide();
    
    // Logo at top center (larger and better positioned)
    try {
      ts.addImage({
        path: '/Logo/logo-lit.png',
        x: SLIDE_W / 2 - 1.5, y: 0.5, w: 3.0, h: 0.9,
        sizing: { type: 'contain', w: 3.0, h: 0.9 }
      });
    } catch(e) {}

    // Full-width green band
    ts.addShape((pptx as any).shapes.RECTANGLE, {
      x: 0, y: 1.6, w: SLIDE_W, h: 2.2,
      fill: { color: '52B788' },
    });
    
    ts.addText(title, {
      x: 0.5, y: 1.8, w: 9.0, h: 1.2,
      fontSize: 44, bold: true, color: 'FFFFFF',
      align: 'center', fontFace: 'Calibri', autoFit: true,
    });
    
    // Beautiful Category Pill
    if (category) {
      let icon = '🔬'; // Default science icon
      const catLower = category.toLowerCase();
      if (catLower.includes('microbiology') || catLower.includes('viral')) icon = '🦠';
      else if (catLower.includes('cell')) icon = '🧫';
      else if (catLower.includes('genetic')) icon = '🧬';
      else if (catLower.includes('ecolog')) icon = '🌍';
      else if (catLower.includes('botan') || catLower.includes('plant')) icon = '🌿';
      else if (catLower.includes('anatom') || catLower.includes('physiol')) icon = '🫀';

      const catText = `${icon}  ${category.toUpperCase()}`;
      ts.addShape((pptx as any).shapes.ROUNDED_RECTANGLE, {
        x: SLIDE_W / 2 - 1.2, y: 3.1, w: 2.4, h: 0.4,
        fill: { color: 'FFFFFF' },
        rectRadius: 0.2, // rounded pill
      });
      ts.addText(catText, {
        x: SLIDE_W / 2 - 1.2, y: 3.1, w: 2.4, h: 0.4,
        fontSize: 12, bold: true, color: '2D6A4F', align: 'center', fontFace: 'Calibri'
      });
    }

    ts.addText(`By ${author}`, {
      x: 0, y: 4.5, w: SLIDE_W, h: 0.5,
      fontSize: 16, color: '555555', align: 'center', italic: true,
    });

    ts.addText('bioartlab.com', {
      x: 0, y: SLIDE_H - 0.4, w: SLIDE_W, h: 0.4,
      fontSize: 12, color: '888888', align: 'center', italic: true,
    });
  }

  // Initialize the first content slide AFTER the Title slide
  currentSlide = newSlide();

  function ensureY(neededH: number) {
    if (currentY + neededH > BOTTOM_SAFE && slideHasContent) {
      currentSlide = newSlide();
      currentY = MARGIN + 0.15;
    }
  }

  // Slide title (H1/H2 → new slide with big heading)
  function addSlideHeading(text: string) {
    if (slideHasContent || currentY > MARGIN + 0.25) {
      currentSlide = newSlide();
    }
    currentY = MARGIN + 0.08;
    currentSlide.addText(text, {
      x: MARGIN, y: currentY, w: CONTENT_W, h: 0.85,
      fontSize: 28, bold: true, color: '2D6A4F',
      fontFace: 'Calibri', autoFit: true,
    });
    currentY += 0.95;
    slideHasContent = true;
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
    slideHasContent = true;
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
      slideHasContent = true;
    }
  }

  // Image
  async function addImg(src: string, caption = '', origW?: number, origH?: number, displaySize: number = 100) {
    if (!src) return;
    
    // Scale max dimensions based on displaySize (default 100%), but apply a global PPTX reduction factor (0.65)
    // to match the visual weight of the web editor.
    const scale = (displaySize / 100) * 0.65;
    const MAX_IMG_H = 4.2 * scale;
    
    // Only page-break if this specific resized image cannot fit
    ensureY(MAX_IMG_H + 0.4); 
    
    let imgH = Math.min(MAX_IMG_H, BOTTOM_SAFE - currentY - 0.3);
    let imgW = CONTENT_W * scale;
    let imgX = MARGIN + (CONTENT_W - imgW) / 2;

    if (origW && origH) {
      const targetRatio = origW / origH;
      const boxRatio = imgW / imgH;
      if (targetRatio > boxRatio) {
        // constrained by width
        imgH = imgW / targetRatio;
      } else {
        // constrained by height
        const newW = imgH * targetRatio;
        imgX = MARGIN + (CONTENT_W - newW) / 2;
        imgW = newW;
      }
    }

    try {
      const imgOpts: any = {
        x: imgX, y: currentY, w: imgW, h: imgH,
        sizing: { type: 'contain', w: imgW, h: imgH },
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
      slideHasContent = true;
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

    ensureY(tableH);

    const styledRows = rows.map((row, rIdx) => {
      return row.map(cellFormattedText => {
        if (rIdx === 0) {
          // Force header text to be white and bold, overriding local marks
          const headerText = cellFormattedText.map((t: any) => ({ ...t, options: { ...t.options, bold: true, color: 'FFFFFF' } }));
          return {
            text: headerText,
            options: { fill: '52B788', color: 'FFFFFF', bold: true, align: 'left', valign: 'middle', margin: 0.1 }
          };
        } else {
          return {
            text: cellFormattedText,
            options: { fill: rIdx % 2 === 0 ? 'F9FAFB' : 'FFFFFF', align: 'left', valign: 'top', margin: 0.1 }
          };
        }
      });
    });

    try {
      currentSlide.addTable(styledRows as any, {
        x: MARGIN, y: currentY,
        colW: Array(colCount).fill(colW),
        rowH: 0.4,
        fontSize: 13,
        color: '333333',
        border: { type: 'solid', color: 'D1D5DB', pt: 1 },
        autoPage: true,
        autoPageRepeatHeader: true,
      });
      currentY += tableH + 0.25;
      slideHasContent = true;
    } catch (e) {
      console.warn('PPTX table failed:', e);
    }
  }

  // ── Recursive TipTap node processor ──────────────────────────
  let isFirstHeading = true;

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

        // Skip the very first H1 if it is an exact duplicate of the Document Title
        if (isFirstHeading && lv === 1 && text.toLowerCase() === title.toLowerCase()) {
          isFirstHeading = false;
          break;
        }
        isFirstHeading = false;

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
          slideHasContent = true;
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
        const { type: dt, src, projectName, shapes = [], width = 1280, height = 720, canvasBackground = '#ffffff', showBackground = true, displaySize = 100 } = node.attrs || {};
        if (dt === 'upload' && src) {
          await addImg(src, projectName || '', undefined, undefined, displaySize);
        } else if (dt === 'canvas') {
          try {
            // Render shapes to SVG string
            const bg = showBackground ? canvasBackground : 'transparent';
            const svgString = shapesToSvg(shapes, width, height, bg);
            // Convert to Base64 data URL
            let b64 = '';
            if (typeof btoa !== 'undefined') {
              b64 = btoa(unescape(encodeURIComponent(svgString)));
            } else {
              b64 = Buffer.from(svgString).toString('base64');
            }
            const dataUrl = `data:image/svg+xml;base64,${b64}`;
            await addImg(dataUrl, projectName || 'Canvas Diagram', width, height, displaySize);
          } catch (e) {
            console.warn('PPTX canvas embed failed:', e);
            // Fallback placeholder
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
            slideHasContent = true;
          }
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
        slideHasContent = true;
        break;
      }

      case 'keyTerms': {
        const terms: { term: string; definition: string }[] = node.attrs?.terms || [];
        if (!terms.length) break;
        
        // Require enough space for the pill AND at least the first couple of terms
        // This prevents the pill from being orphaned at the bottom of a slide.
        ensureY(1.5);
        
        // Beautiful Pill Header for Key Terms
        currentSlide.addShape((pptx as any).shapes.ROUNDED_RECTANGLE, {
          x: MARGIN, y: currentY, w: 2.2, h: 0.35,
          fill: { color: 'FDE68A' }, // soft yellow
          rectRadius: 0.2
        });
        currentSlide.addText('🏷  Key Terms', {
          x: MARGIN, y: currentY, w: 2.2, h: 0.35,
          fontSize: 13, bold: true, color: '92400E', align: 'center', fontFace: 'Calibri'
        });
        currentY += 0.55;
        
        for (const t of terms) {
          const lines = estLines(`${t.term}: ${t.definition}`);
          const h = lines * LINE_H;
          ensureY(h + 0.1);
          currentSlide.addText([
            { text: t.term + ': ', options: { bold: true, color: '166534' } },
            { text: t.definition, options: { color: '444444' } }
          ], {
            x: MARGIN + 0.1, y: currentY, w: CONTENT_W - 0.2, h,
            fontSize: 14, fontFace: 'Calibri', valign: 'top'
          });
          currentY += h + 0.1;
          slideHasContent = true;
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
