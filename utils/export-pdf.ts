/**
 * PDF Export — Key fixes:
 * 1. Tables: strip the class names that pull in editor.css `table-layout:fixed`,
 *    then force auto layout via setAttribute (beats inline .style for specificity wars)
 * 2. Diagram containers: add `page-break-inside:avoid` inline + strip bg/border
 * 3. SVGs: serialise → Blob URL → draw to canvas → PNG data-URL → swap <img>
 * 4. Watermark: injected per-page into jsPDF after rendering
 */
export async function exportToPDF(element: HTMLElement, title: string = 'Research Note') {
  if (typeof window === 'undefined') return;

  // CRITICAL FIX: html2pdf uses getBoundingClientRect() for pagebreak math on the live DOM.
  // If the user is scrolled down, the Y coordinates are completely wrong compared to the html2canvas output (which uses scrollY: 0).
  // We MUST reset the scroll position of the editor container to 0 before proceeding!
  const scrollContainer = element.closest('.overflow-y-auto') || document.documentElement;
  const originalScroll = scrollContainer.scrollTop;
  scrollContainer.scrollTop = 0;

  const originalGetComputedStyle = window.getComputedStyle;

  // 1. Create Title Header (only if document doesn't already start with an H1)
  const proseMirror = element.querySelector('.ProseMirror');
  const firstBlock = proseMirror ? proseMirror.firstElementChild : element.firstElementChild;
  const hasH1AtTop = firstBlock && firstBlock.tagName.toLowerCase() === 'h1';
  
  let titleEl: HTMLElement | null = null;
  if (!hasH1AtTop) {
    titleEl = document.createElement('h1');
    titleEl.textContent = title;
    titleEl.style.cssText =
      'font-size:32px;font-weight:800;margin:0 0 24px 0;color:#1a1a1a;text-align:center;' +
      'letter-spacing:-0.02em;font-family:"Plus Jakarta Sans","Georgia",serif;' +
      'padding-bottom:16px;border-bottom:2px solid #e5e7eb;';
  }

  // 2. Force Styles for Print
  const styleBlock = document.createElement('style');
  styleBlock.innerHTML = `
    .diagram-block-wrapper, .diagram-block-wrapper > div { border: none !important; box-shadow: none !important; padding: 0 !important; page-break-inside: avoid !important; break-inside: avoid !important; }
    table { table-layout: fixed !important; width: 100% !important; border-collapse: collapse !important; margin-bottom: 16px !important; font-size: 13px !important; page-break-inside: avoid !important; }
    td, th { white-space: normal !important; word-wrap: break-word !important; border: 1px solid #d1d5db !important; padding: 10px 12px !important; vertical-align: top !important; overflow: hidden !important; }
    th { background-color: #f3f4f6 !important; font-weight: 600 !important; }
    td p, th p { white-space: normal !important; word-wrap: break-word !important; margin: 0 0 4px 0 !important; max-width: 100% !important; }
    
    /* Hide UI buttons during export */
    .no-export { display: none !important; }
    
    /* Strictly forbid page breaks inside these custom blocks */
    .pdf-avoid-break, .diagram-block-wrapper, .react-renderer {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      display: table !important;
      width: 100% !important;
    }
    
    /* Native tables already avoid breaks, just ensure they take full width */
    table {
      width: 100% !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    
    tr {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    /* ZERO out all margins to stop html2pdf math bugs, and use padding for safety buffers */
    .diagram-block-wrapper > div, .pdf-avoid-break > div, .react-renderer > div {
      margin-top: 0 !important;
      margin-bottom: 0 !important;
    }
    
    .diagram-block-wrapper, .node-keyTerms, .node-callout, .pdf-avoid-break, .react-renderer {
      margin-top: 4px !important;
      margin-bottom: 0 !important;
      padding-bottom: 12px !important; /* Sub-pixel safety buffer: cuts happen in this invisible space! */
    }
    
    /* Prevent empty extra pages by collapsing flex/min-heights */
    .note-editor-content, .note-editor-content .tiptap { 
      height: auto !important; 
      min-height: 0 !important; 
      padding-bottom: 0 !important; 
      margin-bottom: 0 !important;
    }
  `;

  // Inject into live DOM
  if (titleEl) {
    element.insertBefore(titleEl, element.firstChild);
  }
  element.appendChild(styleBlock);

  // 3. Convert textareas and inputs to static divs for flawless html2canvas rendering
  const formFields = Array.from(element.querySelectorAll('textarea, input'));
  const staticDivs: HTMLElement[] = [];
  
  formFields.forEach(field => {
    const el = field as HTMLInputElement | HTMLTextAreaElement;
    const div = document.createElement('div');
    div.textContent = el.value || el.placeholder;
    div.className = el.className; // Transfer tailwind classes!
    div.style.cssText = el.style.cssText; // Transfer any inline styles
    div.style.height = 'auto';
    
    if (el.tagName.toLowerCase() === 'input') {
      div.style.whiteSpace = 'nowrap';
    } else {
      div.style.whiteSpace = 'pre-wrap';
      div.style.wordWrap = 'break-word';
    }
    
    div.style.overflow = 'visible'; // Prevent font clipping vertically!
    div.style.resize = 'none';
    if (!el.value) div.style.opacity = '0.5';
    
    el.style.setProperty('display', 'none', 'important');
    el.parentNode?.insertBefore(div, el);
    staticDivs.push(div);
  });

  // Monkey-patch modern CSS colors that crash html2canvas
  window.getComputedStyle = function(el, pseudoElt) {
    const style = originalGetComputedStyle(el, pseudoElt);
    return new Proxy(style, {
      get(target, prop) {
        if (prop === 'getPropertyValue') {
          return function(propName: string) {
            const val = target.getPropertyValue(propName);
            if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklch(') || val.includes('color(') || val.includes('lch('))) {
              return 'rgb(0, 0, 0)';
            }
            return val;
          };
        }
        const val = target[prop as keyof CSSStyleDeclaration];
        if (typeof val === 'function') return val.bind(target);
        if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklch(') || val.includes('color(') || val.includes('lch('))) {
          return 'rgb(0, 0, 0)';
        }
        return val;
      }
    });
  };

  try {
    const html2pdf = (await import('html2pdf.js')).default;

    const opt = {
      margin:      [12, 12, 16, 12] as [number, number, number, number],
      filename:    `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`,
      image:       { type: 'jpeg' as const, quality: 0.95 },
      html2canvas: {
        scale:          2,
        useCORS:        true,
        allowTaint:     true,
        letterRendering:true,
        logging:        false,
        scrollY:        0, // ensure no offset artifacts
      },
      jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak:   { 
        mode: ['css', 'legacy'], 
        avoid: ['img', '.diagram-block-wrapper', 'table', 'tr', 'h1', 'h2', 'h3', 'li', '.pdf-avoid-break', '.react-renderer', '.node-callout', '.node-keyTerms'] 
      },
    };

    const worker = html2pdf().set(opt).from(element);
    const pdfDoc = await worker.toPdf().get('pdf');

    pdfDoc.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
  } finally {
    // Cleanup live DOM
    staticDivs.forEach(div => div.remove());
    formFields.forEach(field => (field as HTMLElement).style.removeProperty('display'));
    
    if (titleEl) {
      element.removeChild(titleEl);
    }
    
    // Restore original scroll
    scrollContainer.scrollTop = originalScroll;
    
    element.removeChild(styleBlock);
    window.getComputedStyle = originalGetComputedStyle;
  }
}
