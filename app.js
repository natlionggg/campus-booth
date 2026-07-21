const themes = {
  y2k: { name: 'Y2K DREAMS', captions: ['good vibes,\ngreat people', 'caught in a\ncute moment', 'main character\nenergy'], emojis: ['★', '♥'] },
  cafe: { name: 'STUDY CAFÉ', captions: ['notes, nibbles,\nand new memories', 'study date\nwell spent', 'just one more\ncoffee'], emojis: ['☕', '✿'] },
  retro: { name: 'RETRO REWIND', captions: ['living for\nthe little things', 'sunshine &\nside quests', 'rewind this\nmoment'], emojis: ['✺', '☀'] }
};
Object.assign(themes, {
  y2k: { name:'Y2K DREAMS', captions:['good vibes,\ngreat people','caught in a\ncute moment','main character\nenergy'], emojis:['✦','♥'], footer:'♥' },
  cafe: { name:'STUDY CAFÉ', captions:['notes, nibbles,\nand new memories','study date\nwell spent','just one more\ncoffee'], emojis:['☕','✿'], footer:'✿' },
  retro: { name:'RETRO REWIND', captions:['living for\nthe little things','sunshine &\nside quests','rewind this\nmoment'], emojis:['☀','✺'], footer:'☀' }
});
const themeDesigns = {
  y2k: { background:'#f2b7d0', frame:'#745a9d', ink:'#292221', divider:'#a66883', widget:'#6847c7' },
  cafe: { background:'#e6d4ac', frame:'#9f7658', ink:'#3b2b23', divider:'#8d674c', widget:'#5d7c5e' },
  retro: { background:'#f3cb61', frame:'#317174', ink:'#253c3c', divider:'#9f7132', widget:'#df553d' }
};
let currentTheme = 'y2k'; let captionIndex = 0; let uploaded = []; let originalPhotos = []; let photoAdjustments = []; let activePhotoIndex = 0; let photoAdjustmentVersion = 0; let activeFlowPage = 'theme';
const preview = document.querySelector('#preview'); const caption = document.querySelector('#caption');
const stripTheme = document.querySelector('#strip-theme'); const thumbs = document.querySelector('#thumbs');
const aiStatus = document.querySelector('#ai-status'); const generateButton = document.querySelector('#generate');
const cameraModal = document.querySelector('#camera-modal'); const cameraVideo = document.querySelector('#camera-video');
const cameraCountdown = document.querySelector('#camera-countdown'); const captureButton = document.querySelector('#capture-photo');
const cameraStrip = document.querySelector('#camera-strip'); const cameraStripTheme = document.querySelector('#camera-strip-theme');
const previewFooterWidget = document.querySelector('#preview-footer-widget');
const cameraFooterWidget = document.querySelector('#camera-footer-widget'); const cameraWidgetA = document.querySelector('#camera-widget-a'); const cameraWidgetB = document.querySelector('#camera-widget-b');
let cameraStream; let countdownTimer;
const flowShell = document.querySelector('.flow-shell'); const flowPages = document.querySelectorAll('[data-flow-page]');
const photoEditor = document.createElement('section');
photoEditor.className = 'photo-editor'; photoEditor.hidden = true;
photoEditor.innerHTML = '<div class="photo-editor-head"><strong>Position your photos</strong><span>Drag either photo directly in the strip.</span></div><div class="adjustment-strip-wrap"><span>LIVE STRIP PREVIEW</span><div id="adjustment-strip-preview"></div></div>';
thumbs.after(photoEditor);
document.querySelectorAll('[data-flow-page="upload"], [data-flow-page="camera"]').forEach(page => page.querySelector('.flow-intro')?.insertAdjacentHTML('afterend', '<p class="leave-warning">Your unfinished photos will be cleared if you leave this step.</p>'));
document.querySelectorAll('[data-flow-page="upload"], [data-flow-page="camera"]').forEach(page => page.querySelector('.leave-warning')?.insertAdjacentHTML('afterend', '<p class="privacy-note">🔒 Your photos stay in this browser while you create your strip. They are not uploaded to or stored on a server.</p>'));
document.querySelector('.finish-copy h2')?.insertAdjacentHTML('afterend', '<p class="leave-warning">Leaving this step clears your photos and caption draft.</p>');

function resetCameraStrip() { const slots = cameraStrip.querySelectorAll('.preview-photo'); const liveFrame = cameraStrip.querySelector('.camera-live-frame'); if (!slots.length || !liveFrame) return; const liveNodes = [...liveFrame.childNodes]; slots[0].className = 'preview-photo camera-live-frame'; slots[0].id = 'camera-live-frame'; slots[0].innerHTML = ''; liveNodes.forEach(node => slots[0].append(node)); slots[1].className = 'preview-photo camera-next-frame'; slots[1].id = 'camera-next-frame'; slots[1].innerHTML = '<span>✦</span>'; document.querySelector('#camera-hint').textContent = 'Keep it cute. Take 2 snaps for your strip.'; }
function normaliseStripPhoto(source, adjustment = {}) { return new Promise(resolve => { const image = new Image(); image.onload = () => { const ratio = 1.7; const width = 1600; const height = Math.round(width / ratio); const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; const context = canvas.getContext('2d'); const zoom = Number(adjustment.zoom) || 1; const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom; const drawWidth = image.naturalWidth * scale; const drawHeight = image.naturalHeight * scale; const centerX = (width - drawWidth) / 2; const centerY = (height - drawHeight) / 2; const rangeX = Math.abs(width - drawWidth) / 2; const rangeY = Math.abs(height - drawHeight) / 2; const drawX = Math.min(0, Math.max(width - drawWidth, centerX - (Number(adjustment.x) || 0) / 100 * rangeX)); const drawY = Math.min(0, Math.max(height - drawHeight, centerY - (Number(adjustment.y) || 0) / 100 * rangeY)); context.drawImage(image, drawX, drawY, drawWidth, drawHeight); resolve(canvas.toDataURL('image/jpeg', .94)); }; image.onerror = () => resolve(source); image.src = source; }); }
function resetDownloadedPhotos() { uploaded = []; originalPhotos = []; photoAdjustments = []; activePhotoIndex = 0; renderImages(); resetCameraStrip(); const occasion = document.querySelector('#occasion'); const customCaption = document.querySelector('#custom-caption'); if (occasion) occasion.value = ''; if (customCaption) customCaption.value = ''; captionIndex = 0; setCaption(); window.resetPhotoStripOnNavigation = false; aiStatus.className = 'status'; aiStatus.innerHTML = '<i></i> Ready for a new strip'; }
function shouldClearDraft(nextPage) { return ['upload', 'camera', 'finish'].includes(activeFlowPage) && ['theme', 'method'].includes(nextPage); }
function showFlow(page) { const clearingDraft = (window.resetPhotoStripOnNavigation && page !== 'finish') || shouldClearDraft(page); if (clearingDraft) { if (activeFlowPage === 'camera') stopCamera(); resetDownloadedPhotos(); } document.body.classList.add('is-creating'); flowShell.classList.add('active'); flowPages.forEach(item => item.classList.toggle('active', item.dataset.flowPage === page)); activeFlowPage = page; window.scrollTo({ top:0, behavior:'smooth' }); }
function returnHome() { if (window.resetPhotoStripOnNavigation || ['upload', 'camera', 'finish'].includes(activeFlowPage)) resetDownloadedPhotos(); stopCamera(); activeFlowPage = 'theme'; document.body.classList.remove('is-creating'); flowShell.classList.remove('active'); window.scrollTo({ top:0, behavior:'smooth' }); }
document.querySelectorAll('[data-open-flow]').forEach(button => button.addEventListener('click', event => { event.preventDefault(); showFlow('theme'); }));
document.querySelectorAll('[data-flow-next]').forEach(button => button.addEventListener('click', () => showFlow(button.dataset.flowNext)));
document.querySelector('[data-home]').addEventListener('click', returnHome);

function applyTheme(key) { currentTheme = key; captionIndex = 0; preview.className = `preview theme-${key}`; cameraStrip.className = `preview camera-strip theme-${key}`; stripTheme.textContent = themes[key].name; cameraStripTheme.textContent = themes[key].name; previewFooterWidget.textContent = themes[key].footer; cameraFooterWidget.textContent = themes[key].footer; cameraWidgetA.textContent = themes[key].emojis[0]; cameraWidgetB.textContent = themes[key].emojis[1]; setCaption(); document.querySelectorAll('.theme').forEach(b => b.classList.toggle('active', b.dataset.theme === key)); }
function setCaption(custom) { const text = custom || themes[currentTheme].captions[captionIndex]; caption.textContent = text; caption.style.whiteSpace = 'pre-line'; const decos = preview.querySelectorAll('.deco'); decos[0].textContent = themes[currentTheme].emojis[0]; decos[1].textContent = themes[currentTheme].emojis[1]; }
document.querySelectorAll('.theme').forEach(button => button.addEventListener('click', () => { applyTheme(button.dataset.theme); showFlow('method'); }));
document.querySelector('#shuffle').addEventListener('click', () => { const customCaption = document.querySelector('#custom-caption'); if (customCaption) customCaption.value = ''; captionIndex = 0; setCaption(); setAiStatus('Caption reset'); });

function updatePhotoEditor() { photoEditor.hidden = !photoAdjustments.length; }
function renderAdjustmentStrip() { const target = document.querySelector('#adjustment-strip-preview'); if (!target) return; const strip = preview.cloneNode(true); strip.removeAttribute('id'); strip.querySelectorAll('[id]').forEach(element => element.removeAttribute('id')); strip.querySelectorAll('.preview-photo').forEach((frame, index) => { const source = originalPhotos[index]; if (!source) return; const adjustment = photoAdjustments[index]; frame.innerHTML = `<img src="${uploaded[index] || source}" alt="Adjustable photo ${index + 1}">`; frame.classList.add('draggable-photo'); const image = frame.querySelector('img'); frame.addEventListener('pointerdown', event => { event.preventDefault(); activePhotoIndex = index; image.src = source; image.style.objectPosition = `${50 + adjustment.x / 2}% ${50 + adjustment.y / 2}%`; const startX = event.clientX; const startY = event.clientY; const initialX = adjustment.x; const initialY = adjustment.y; frame.setPointerCapture?.(event.pointerId); const move = pointerEvent => { adjustment.x = Math.max(-100, Math.min(100, initialX + (pointerEvent.clientX - startX) / frame.clientWidth * 200)); adjustment.y = Math.max(-100, Math.min(100, initialY + (pointerEvent.clientY - startY) / frame.clientHeight * 200)); image.style.objectPosition = `${50 + adjustment.x / 2}% ${50 + adjustment.y / 2}%`; }; const end = () => { frame.removeEventListener('pointermove', move); frame.removeEventListener('pointerup', end); frame.removeEventListener('pointercancel', end); refreshAdjustedPhoto(); }; frame.addEventListener('pointermove', move); frame.addEventListener('pointerup', end); frame.addEventListener('pointercancel', end); }); }); target.replaceChildren(strip); }
function refreshAdjustedPhoto() { const index = activePhotoIndex; const version = ++photoAdjustmentVersion; if (!originalPhotos[index]) return; normaliseStripPhoto(originalPhotos[index], photoAdjustments[index]).then(source => { if (version === photoAdjustmentVersion && originalPhotos[index]) { uploaded[index] = source; renderImages(); } }); }

document.querySelector('#photo-input').addEventListener('change', event => {
  if (window.resetPhotoStripOnNavigation) resetDownloadedPhotos();
  const files = [...event.target.files].slice(0, 2 - uploaded.length);
  Promise.all(files.map(file => new Promise(resolve => { const reader = new FileReader(); reader.onload = e => resolve(e.target.result); reader.onerror = () => resolve(null); reader.readAsDataURL(file); }))).then(async sources => { const newPhotos = sources.filter(Boolean); const adjustments = newPhotos.map(() => ({ zoom:1, x:0, y:0 })); const prepared = await Promise.all(newPhotos.map((source, index) => normaliseStripPhoto(source, adjustments[index]))); originalPhotos.push(...newPhotos); photoAdjustments.push(...adjustments); uploaded.push(...prepared); activePhotoIndex = Math.max(0, originalPhotos.length - newPhotos.length); renderImages(); });
  event.target.value = '';
});
function renderImages() {
  thumbs.innerHTML = uploaded.map((src, i) => `<div class="thumbnail"><img src="${src}" alt="Uploaded photo ${i + 1}"><button data-index="${i}" aria-label="Remove photo">×</button></div>`).join('');
  document.querySelectorAll('.thumbnail button').forEach(b => b.addEventListener('click', () => { const index = +b.dataset.index; uploaded.splice(index, 1); originalPhotos.splice(index, 1); photoAdjustments.splice(index, 1); activePhotoIndex = Math.max(0, Math.min(activePhotoIndex, uploaded.length - 1)); renderImages(); }));
  updatePhotoEditor();
  const boxes = preview.querySelectorAll('.preview-photo');
  boxes.forEach((box, i) => { const source = uploaded[i]; box.innerHTML = source ? `<img src="${source}" alt="Your photo ${i + 1}">` : `<span>${['☺','✦'][i]}</span>`; box.classList.toggle('placeholder', !source); });
  renderAdjustmentStrip();
}
function setAiStatus(message, state = '') { aiStatus.className = `status ${state}`; aiStatus.innerHTML = `<i></i> ${message}`; }
function animatePreview() { preview.animate([{transform:'rotate(-1deg) scale(.97)'},{transform:'rotate(1deg) scale(1.03)'},{transform:'rotate(0) scale(1)'}],{duration:430}); }
function createCaption(occasion) {
  const closers = { y2k:['but make it iconic', 'core memory unlocked', 'too cute to skip'], cafe:['one cup at a time', 'a soft little moment', 'for the books'], retro:['worth the rewind', 'sunshine on repeat', 'made to remember'] };
  const cleanOccasion = occasion.replace(/[^\w\s&'-]/g, '').trim();
  if (!cleanOccasion) { captionIndex = (captionIndex + 1) % themes[currentTheme].captions.length; setCaption(); return; }
  const words = cleanOccasion.split(/\s+/);
  const firstLine = words.slice(0, 4).join(' ');
  const closing = closers[currentTheme][captionIndex % closers[currentTheme].length];
  captionIndex++;
  setCaption(`${firstLine}\n${closing}`);
}
generateButton.addEventListener('click', () => {
  const occasion = document.querySelector('#occasion').value.trim();
  const customCaption = document.querySelector('#custom-caption')?.value.trim();
  generateButton.disabled = true; generateButton.innerHTML = 'Generating…'; setAiStatus('Styling your caption…', 'busy');
  if (customCaption) { setCaption(customCaption); setAiStatus('Custom caption ready'); } else { createCaption(occasion); setAiStatus('Caption ready'); }
  generateButton.disabled = false; generateButton.innerHTML = '✨ Generate caption <span>→</span>'; animatePreview();
});
function resetCountdown() { clearInterval(countdownTimer); countdownTimer = undefined; cameraCountdown.classList.remove('visible'); cameraCountdown.textContent = ''; captureButton.disabled = false; captureButton.innerHTML = 'Capture photo <span>◉</span>'; }
function stopCamera() { resetCountdown(); if (cameraStream) cameraStream.getTracks().forEach(track => track.stop()); cameraStream = undefined; cameraVideo.srcObject = null; cameraModal.classList.remove('open'); cameraModal.setAttribute('aria-hidden', 'true'); document.querySelector('#camera-empty').classList.remove('hidden'); }
document.querySelector('#open-camera').addEventListener('click', async () => {
  if (window.resetPhotoStripOnNavigation) resetDownloadedPhotos();
  if (uploaded.length >= 2) return;
  cameraModal.classList.add('open'); cameraModal.setAttribute('aria-hidden', 'false');
  const cameraEmpty = document.querySelector('#camera-empty');
  cameraEmpty.classList.remove('hidden'); cameraEmpty.textContent = 'Starting your camera…';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
    cameraStream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ ideal:'user' }, width:{ ideal:1920 }, height:{ ideal:1080 } }, audio:false });
    cameraVideo.srcObject = cameraStream; await cameraVideo.play(); cameraEmpty.classList.add('hidden');
  } catch (error) {
    const messages = { NotAllowedError:'Camera permission was blocked. Allow camera access in your browser settings, then try again.', NotFoundError:'No camera was found on this device.', NotReadableError:'Your camera is being used by another app. Close it, then try again.', unsupported:'Live camera needs a modern browser opened on localhost or HTTPS.' };
    cameraEmpty.textContent = messages[error.name] || messages[error.message] || 'Camera access was not available. Open Campus Booth on localhost or HTTPS, then try again.';
  }
});
document.querySelector('#close-camera').addEventListener('click', stopCamera);
cameraModal.addEventListener('click', event => { if (event.target === cameraModal) stopCamera(); });
function saveCameraPhoto() {
  if (!cameraStream || uploaded.length >= 2) return;
  const canvas = document.createElement('canvas'); canvas.width = cameraVideo.videoWidth; canvas.height = cameraVideo.videoHeight;
  const context = canvas.getContext('2d'); context.translate(canvas.width, 0); context.scale(-1, 1); context.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
  const imageSource = canvas.toDataURL('image/jpeg', .92); const cameraAdjustment = { zoom:1, x:0, y:0 }; normaliseStripPhoto(imageSource, cameraAdjustment).then(normalisedSource => { originalPhotos.push(imageSource); photoAdjustments.push(cameraAdjustment); uploaded.push(normalisedSource); activePhotoIndex = uploaded.length - 1; renderImages();
  if (uploaded.length === 1) {
    const liveFrame = document.querySelector('.camera-live-frame'); const nextFrame = document.querySelector('.camera-next-frame'); const liveNodes = [...liveFrame.childNodes];
    liveFrame.className = 'preview-photo camera-captured-frame'; liveFrame.innerHTML = `<img src="${imageSource}" alt="First captured photo">`;
    nextFrame.className = 'preview-photo camera-live-frame'; nextFrame.innerHTML = ''; liveNodes.forEach(node => nextFrame.append(node));
    resetCountdown(); captureButton.innerHTML = 'Capture photo 2 <span>◉</span>'; document.querySelector('#camera-hint').textContent = 'First snap saved. Now take your second photo.';
  } else { stopCamera(); showFlow('finish'); } });
}
captureButton.addEventListener('click', () => {
  if (!cameraStream || uploaded.length >= 2 || countdownTimer) return;
  let remaining = 3; captureButton.disabled = true; captureButton.textContent = 'Get ready…'; cameraCountdown.textContent = remaining; cameraCountdown.classList.add('visible');
  countdownTimer = setInterval(() => { remaining--; if (remaining <= 0) { clearInterval(countdownTimer); countdownTimer = undefined; saveCameraPhoto(); } else { cameraCountdown.textContent = remaining; } }, 1000);
});
document.querySelector('#download').addEventListener('click', () => {
  const design = themeDesigns[currentTheme];
  const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1570;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = design.background; ctx.fillRect(0, 0, 900, 1570);
  ctx.fillStyle = design.ink; ctx.font = '26px monospace'; ctx.fillText(themes[currentTheme].name, 48, 60); ctx.textAlign = 'right'; ctx.fillText('CB-024', 852, 60); ctx.textAlign = 'left';
  const displayFrame = preview.querySelector('.preview-photo'); const displayPhotos = preview.querySelector('.preview-photos');
  const frameRatio = displayFrame.clientWidth && displayFrame.clientHeight ? displayFrame.clientWidth / displayFrame.clientHeight : 1.7;
  const photoHeight = Math.round(804 / frameRatio); const frameGap = Math.round((parseFloat(getComputedStyle(displayPhotos).rowGap) || 9) * (804 / (displayFrame.clientWidth || 237)));
  const photoY = [95, 95 + photoHeight + frameGap]; const captionTop = photoY[1] + photoHeight + 150; const dividerY = captionTop + 185;
  function drawPlaceholder(y, mark) { ctx.fillStyle = design.frame; ctx.fillRect(48, y, 804, photoHeight); ctx.fillStyle = '#fff'; ctx.font = '112px serif'; ctx.textAlign = 'center'; ctx.fillText(mark, 450, y + 280); ctx.textAlign = 'left'; }
  function drawImageFill(image, x, y, width, height) { const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight); const drawWidth = image.naturalWidth * scale; const drawHeight = image.naturalHeight * scale; const offsetX = x + (width - drawWidth) / 2; const offsetY = y + (height - drawHeight) / 2; ctx.save(); ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip(); ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight); ctx.restore(); }
  let loaded = 0;
  uploaded.forEach((src, i) => { const image = new Image(); image.src = src; image.onload = () => { drawImageFill(image, 48, photoY[i], 804, photoHeight); loaded++; if (loaded === uploaded.length) finish(); }; });
  if (!uploaded.length) { photoY.forEach((y, i) => drawPlaceholder(y, ['☺','✦'][i])); finish(); }
  else { for (let i = uploaded.length; i < 2; i++) drawPlaceholder(photoY[i], ['☺','✦'][i]); }
  function drawHeart(x, y, size, color = design.widget) { ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y + size * .26); ctx.bezierCurveTo(x - size, y - size * .5, x - size * .72, y - size, x, y - size * .28); ctx.bezierCurveTo(x + size * .72, y - size, x + size, y - size * .5, x, y + size * .26); ctx.fill(); ctx.restore(); }
  function previewHeart(id, fallback) { const root = preview.getBoundingClientRect(); const element = document.querySelector(id); if (!root.width || !element) return fallback; const rect = element.getBoundingClientRect(); const scaleX = 900 / root.width; const scaleY = 1570 / root.height; return { x:(rect.left - root.left + rect.width / 2) * scaleX, y:(rect.top - root.top + rect.height / 2) * scaleY, size:Math.max(14, parseFloat(getComputedStyle(element).fontSize) * scaleX * .25), color:getComputedStyle(element).color }; }
  function drawSparkle(x, y, size) { ctx.save(); ctx.fillStyle = design.widget; ctx.beginPath(); ctx.moveTo(x, y - size); ctx.lineTo(x + size * .32, y - size * .32); ctx.lineTo(x + size, y); ctx.lineTo(x + size * .32, y + size * .32); ctx.lineTo(x, y + size); ctx.lineTo(x - size * .32, y + size * .32); ctx.lineTo(x - size, y); ctx.lineTo(x - size * .32, y - size * .32); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function drawFlower(x, y, size) { ctx.save(); ctx.fillStyle = design.widget; for (let i = 0; i < 5; i++) { const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2; ctx.beginPath(); ctx.arc(x + Math.cos(angle) * size * .66, y + Math.sin(angle) * size * .66, size * .52, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#f7df80'; ctx.beginPath(); ctx.arc(x, y, size * .4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  function drawSun(x, y, size) { ctx.save(); ctx.strokeStyle = design.widget; ctx.lineWidth = size * .18; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const angle = (Math.PI * 2 * i) / 8; ctx.beginPath(); ctx.moveTo(x + Math.cos(angle) * size * 1.15, y + Math.sin(angle) * size * 1.15); ctx.lineTo(x + Math.cos(angle) * size * 1.65, y + Math.sin(angle) * size * 1.65); ctx.stroke(); } ctx.fillStyle = design.widget; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  function drawThemeWidget(x, y) { if (currentTheme === 'y2k') drawSparkle(x, y, 37); else if (currentTheme === 'cafe') drawFlower(x, y, 30); else drawSun(x, y, 25); }
  function finish() { ctx.fillStyle = design.ink; ctx.font = 'bold 67px Georgia'; const lines = caption.innerText.split('\n'); lines.forEach((line, i) => ctx.fillText(line, 48, captionTop + i * 70)); ctx.strokeStyle = design.divider; ctx.beginPath(); ctx.moveTo(48, dividerY); ctx.lineTo(852, dividerY); ctx.stroke(); ctx.fillStyle = design.ink; ctx.font = '22px monospace'; ctx.fillText(`${document.querySelector('#strip-date').textContent}  •  MEMORY MADE`, 48, dividerY + 45); [previewHeart('#preview-widget-a', { x:85, y:dividerY - 40, size:20, color:design.widget }), previewHeart('#preview-widget-b', { x:810, y:dividerY + 32, size:20, color:design.widget }), previewHeart('#preview-footer-heart', { x:450, y:dividerY + 32, size:14, color:design.ink })].forEach(widget => drawHeart(widget.x, widget.y, widget.size, widget.color)); const link = document.createElement('a'); link.download = 'campus-booth-strip.png'; link.href = canvas.toDataURL('image/png'); link.click(); }
});
