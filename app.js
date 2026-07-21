const themes = {
  y2k: { name: 'Y2K DREAMS', captions: ['good vibes,\ngreat people', 'caught in a\ncute moment', 'main character\nenergy'], emojis: ['★', '♥'] },
  cafe: { name: 'STUDY CAFÉ', captions: ['notes, nibbles,\nand new memories', 'study date\nwell spent', 'just one more\ncoffee'], emojis: ['☕', '✿'] },
  retro: { name: 'RETRO REWIND', captions: ['living for\nthe little things', 'sunshine &\nside quests', 'rewind this\nmoment'], emojis: ['✺', '☀'] }
};
let currentTheme = 'y2k'; let captionIndex = 0; let uploaded = [];
const preview = document.querySelector('#preview'); const caption = document.querySelector('#caption');
const stripTheme = document.querySelector('#strip-theme'); const thumbs = document.querySelector('#thumbs');
const aiStatus = document.querySelector('#ai-status'); const generateButton = document.querySelector('#generate');
const cameraModal = document.querySelector('#camera-modal'); const cameraVideo = document.querySelector('#camera-video');
let cameraStream;

function applyTheme(key) { currentTheme = key; captionIndex = 0; preview.className = `preview theme-${key}`; stripTheme.textContent = themes[key].name; setCaption(); document.querySelectorAll('.theme').forEach(b => b.classList.toggle('active', b.dataset.theme === key)); }
function setCaption(custom) { caption.innerHTML = (custom || themes[currentTheme].captions[captionIndex]).replace('\n', '<br>'); const decos = preview.querySelectorAll('.deco'); decos[0].textContent = themes[currentTheme].emojis[0]; decos[1].textContent = themes[currentTheme].emojis[1]; }
document.querySelectorAll('.theme').forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.theme)));
document.querySelector('#shuffle').addEventListener('click', () => { captionIndex = (captionIndex + 1) % themes[currentTheme].captions.length; setCaption(); });

document.querySelector('#photo-input').addEventListener('change', event => {
  const files = [...event.target.files].slice(0, 3 - uploaded.length);
  files.forEach(file => { const reader = new FileReader(); reader.onload = e => { uploaded.push(e.target.result); renderImages(); }; reader.readAsDataURL(file); });
  event.target.value = '';
});
function renderImages() {
  thumbs.innerHTML = uploaded.map((src, i) => `<div class="thumbnail"><img src="${src}" alt="Uploaded photo ${i + 1}"><button data-index="${i}" aria-label="Remove photo">×</button></div>`).join('');
  document.querySelectorAll('.thumbnail button').forEach(b => b.addEventListener('click', () => { uploaded.splice(+b.dataset.index, 1); renderImages(); }));
  const boxes = preview.querySelectorAll('.preview-photo');
  boxes.forEach((box, i) => { box.innerHTML = uploaded[i] ? `<img src="${uploaded[i]}" alt="Your photo ${i + 1}">` : `<span>${['☺','✦','♡'][i]}</span>`; box.classList.toggle('placeholder', !uploaded[i]); });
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
  generateButton.disabled = true; generateButton.innerHTML = 'Making magic…'; setAiStatus('Styling your caption…', 'busy');
  createCaption(occasion); setAiStatus('Caption ready'); generateButton.disabled = false; generateButton.innerHTML = '✨ Create my caption <span>→</span>'; animatePreview();
});
function stopCamera() { if (cameraStream) cameraStream.getTracks().forEach(track => track.stop()); cameraStream = undefined; cameraVideo.srcObject = null; cameraModal.classList.remove('open'); cameraModal.setAttribute('aria-hidden', 'true'); document.querySelector('#camera-empty').classList.remove('hidden'); }
document.querySelector('#open-camera').addEventListener('click', async () => {
  if (uploaded.length >= 3) return;
  cameraModal.classList.add('open'); cameraModal.setAttribute('aria-hidden', 'false');
  try { cameraStream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user' }, audio:false }); cameraVideo.srcObject = cameraStream; document.querySelector('#camera-empty').classList.add('hidden'); }
  catch { document.querySelector('#camera-empty').textContent = 'Camera access was not available. Check your browser permission and try again.'; }
});
document.querySelector('#close-camera').addEventListener('click', stopCamera);
cameraModal.addEventListener('click', event => { if (event.target === cameraModal) stopCamera(); });
document.querySelector('#capture-photo').addEventListener('click', () => {
  if (!cameraStream || uploaded.length >= 3) return;
  const canvas = document.createElement('canvas'); canvas.width = cameraVideo.videoWidth; canvas.height = cameraVideo.videoHeight;
  const context = canvas.getContext('2d'); context.translate(canvas.width, 0); context.scale(-1, 1); context.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
  uploaded.push(canvas.toDataURL('image/jpeg', .92)); renderImages(); stopCamera();
});
document.querySelector('#download').addEventListener('click', () => {
  const palette = { y2k:'#f2b7d0', cafe:'#e6d4ac', retro:'#f3cb61' };
  const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1570;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = palette[currentTheme]; ctx.fillRect(0, 0, 900, 1570);
  ctx.fillStyle = '#292221'; ctx.font = '26px monospace'; ctx.fillText(themes[currentTheme].name, 48, 60); ctx.textAlign = 'right'; ctx.fillText('CB-024', 852, 60); ctx.textAlign = 'left';
  const photoY = [95, 420, 745];
  function drawPlaceholder(y, mark) { ctx.fillStyle = currentTheme === 'retro' ? '#317174' : currentTheme === 'cafe' ? '#9f7658' : '#b583c9'; ctx.fillRect(48, y, 804, 288); ctx.fillStyle = '#fff'; ctx.font = '112px serif'; ctx.textAlign = 'center'; ctx.fillText(mark, 450, y + 185); ctx.textAlign = 'left'; }
  let loaded = 0;
  uploaded.forEach((src, i) => { const image = new Image(); image.src = src; image.onload = () => { ctx.drawImage(image, 48, photoY[i], 804, 288); loaded++; if (loaded === uploaded.length) finish(); }; });
  if (!uploaded.length) { photoY.forEach((y, i) => drawPlaceholder(y, ['☺','✦','♡'][i])); finish(); }
  else { for (let i = uploaded.length; i < 3; i++) drawPlaceholder(photoY[i], ['☺','✦','♡'][i]); }
  function finish() { ctx.fillStyle = '#292221'; ctx.font = 'bold 67px Georgia'; const lines = caption.innerText.split('\n'); lines.forEach((line, i) => ctx.fillText(line, 48, 1115 + i * 70)); ctx.strokeStyle = '#8d6271'; ctx.beginPath(); ctx.moveTo(48, 1360); ctx.lineTo(852, 1360); ctx.stroke(); ctx.font = '22px monospace'; ctx.fillText(`${document.querySelector('#strip-date').textContent}  •  MEMORY MADE`, 48, 1405); ctx.textAlign = 'right'; ctx.font = '55px serif'; ctx.fillText(themes[currentTheme].emojis[0], 852, 1413); const link = document.createElement('a'); link.download = 'campus-booth-strip.png'; link.href = canvas.toDataURL('image/png'); link.click(); }
});
