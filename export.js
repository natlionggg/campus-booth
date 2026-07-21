// Export the visible preview layout, rather than maintaining a separate strip layout.
const originalDownload = document.querySelector('#download');
const syncedDownload = originalDownload.cloneNode(true);
originalDownload.replaceWith(syncedDownload);

function downloadCanvas(canvas) {
  const link = document.createElement('a'); link.download = 'campus-booth-strip.png'; link.href = canvas.toDataURL('image/png'); link.click();
  window.resetPhotoStripOnNavigation = true;
  aiStatus.className = 'status'; aiStatus.innerHTML = '<i></i> Downloaded — photos reset when you leave this page';
}

function copyPreviewStyles(source, target) {
  const computed = getComputedStyle(source);
  for (const property of computed) target.style.setProperty(property, computed.getPropertyValue(property));
  const sourceChildren = [...source.children]; const targetChildren = [...target.children];
  sourceChildren.forEach((child, index) => copyPreviewStyles(child, targetChildren[index]));
}

function exportExactPreview() {
  const bounds = preview.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const clone = preview.cloneNode(true); clone.removeAttribute('id'); copyPreviewStyles(preview, clone);
  clone.style.width = `${bounds.width}px`; clone.style.height = `${bounds.height}px`; clone.style.margin = '0'; clone.style.transform = 'none';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${bounds.width}" height="${bounds.height}" viewBox="0 0 ${bounds.width} ${bounds.height}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${bounds.width}px;height:${bounds.height}px;overflow:hidden">${clone.outerHTML}</div></foreignObject></svg>`;
  const image = new Image(); const svgUrl = URL.createObjectURL(new Blob([svg], { type:'image/svg+xml;charset=utf-8' }));
  image.onload = () => { const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = Math.round(bounds.height * (900 / bounds.width)); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); URL.revokeObjectURL(svgUrl); downloadCanvas(canvas); };
  image.onerror = () => { URL.revokeObjectURL(svgUrl); makePreviewExport(); };
  image.src = svgUrl;
}

function makePreviewExport() {
  const root = preview.getBoundingClientRect();
  if (!root.width || !root.height) return;
  const scale = 900 / root.width;
  const canvas = document.createElement('canvas');
  canvas.width = 900; canvas.height = Math.round(root.height * scale);
  const ctx = canvas.getContext('2d');
  const relativeBox = element => { const rect = element.getBoundingClientRect(); return { x:(rect.left - root.left) * scale, y:(rect.top - root.top) * scale, width:rect.width * scale, height:rect.height * scale }; };
  const style = element => getComputedStyle(element);
  const drawText = (element, value, align = 'left') => {
    const box = relativeBox(element); const css = style(element); const fontSize = parseFloat(css.fontSize) * scale; const lineHeight = (parseFloat(css.lineHeight) || parseFloat(css.fontSize) * 1.1) * scale;
    ctx.fillStyle = css.color; ctx.font = `${css.fontWeight} ${fontSize}px ${css.fontFamily}`; ctx.textAlign = align;
    const x = align === 'left' ? box.x : align === 'right' ? box.x + box.width : box.x + box.width / 2;
    String(value).split('\n').forEach((line, index) => ctx.fillText(line, x, box.y + fontSize * .82 + index * lineHeight));
  };
  const drawWidget = (element) => {
    const box = relativeBox(element); const css = style(element); const fontSize = parseFloat(css.fontSize) * scale;
    ctx.save(); ctx.fillStyle = css.color; ctx.font = `${css.fontWeight} ${fontSize}px ${css.fontFamily}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(element.textContent, box.x + box.width / 2, box.y + box.height / 2); ctx.restore();
  };
  ctx.fillStyle = style(preview).backgroundColor; ctx.fillRect(0, 0, canvas.width, canvas.height);

  const headerSpans = preview.querySelectorAll('.preview-head span');
  drawText(headerSpans[0], headerSpans[0].textContent, 'left'); drawText(headerSpans[1], headerSpans[1].textContent, 'right');
  const photoFrames = [...preview.querySelectorAll('.preview-photo')];
  const paintFrame = (frame, index, source, fallback) => {
    const box = relativeBox(frame); ctx.fillStyle = style(frame).backgroundColor; ctx.fillRect(box.x, box.y, box.width, box.height);
    const visibleImage = frame.querySelector('img');
    source = visibleImage?.currentSrc || visibleImage?.src || source;
    if (!source) { ctx.fillStyle = '#fff'; ctx.font = `${Math.round(box.height * .42)}px serif`; ctx.textAlign = 'center'; ctx.fillText(fallback, box.x + box.width / 2, box.y + box.height * .66); ctx.textAlign = 'left'; return; }
    const image = new Image(); image.onload = () => { ctx.drawImage(image, box.x, box.y, box.width, box.height); complete(); };
    image.onerror = () => complete(); image.src = source; return true;
  };
  let pending = 0;
  photoFrames.forEach((frame, index) => { if (paintFrame(frame, index, uploaded[index], ['☺', '✦'][index])) pending++; });
  const complete = () => { pending--; if (pending === 0) finish(); };
  function finish() {
    drawText(caption, caption.innerText, 'left');
    const bottom = preview.querySelector('.preview-bottom'); const bottomBox = relativeBox(bottom); const bottomStyle = style(bottom);
    ctx.strokeStyle = bottomStyle.borderTopColor; ctx.lineWidth = Math.max(1, parseFloat(bottomStyle.borderTopWidth) * scale); ctx.beginPath(); ctx.moveTo(bottomBox.x, bottomBox.y); ctx.lineTo(bottomBox.x + bottomBox.width, bottomBox.y); ctx.stroke();
    const footer = bottom.querySelectorAll('span'); drawText(footer[0], footer[0].textContent, 'left'); drawWidget(footer[1]); drawText(footer[2], footer[2].textContent, 'right');
    drawWidget(document.querySelector('#preview-widget-a')); drawWidget(document.querySelector('#preview-widget-b'));
    const link = document.createElement('a'); link.download = 'campus-booth-strip.png'; link.href = canvas.toDataURL('image/png'); link.click();
    window.resetPhotoStripOnNavigation = true;
    aiStatus.className = 'status'; aiStatus.innerHTML = '<i></i> Downloaded — photos reset when you leave this page';
  }
  if (pending === 0) finish();
}

syncedDownload.addEventListener('click', makePreviewExport);
