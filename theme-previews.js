const miniStrips = {
  y2k: { footer:'♥', a:'✦', b:'♥', className:'mini-y2k' },
  cafe: { footer:'✿', a:'☕', b:'✿', className:'mini-cafe' },
  retro: { footer:'☀', a:'☀', b:'✺', className:'mini-retro' }
};

document.querySelectorAll('.theme[data-theme]').forEach(button => {
  const strip = miniStrips[button.dataset.theme];
  button.classList.add('theme-with-preview');
  button.insertAdjacentHTML('afterbegin', `<span class="theme-strip ${strip.className}"><span class="mini-tape left"></span><span class="mini-tape right"></span><span class="mini-top"><b>Campus Booth</b><b>08.26</b></span><span class="mini-photo"></span><span class="mini-photo"></span><span class="mini-caption">golden hour &amp;<br>good company</span><span class="mini-foot"><b>YOU LOOK CUTE!</b><i>${strip.footer}</i></span><span class="mini-deco a">${strip.a}</span><span class="mini-deco b">${strip.b}</span></span>`);
});

const heroStrip = document.querySelector('.hero-strip');
const heroFooter = heroStrip?.querySelector('.strip-foot');
if (heroStrip && heroFooter) {
  heroFooter.innerHTML = '<span>JULY 2026</span><span>♥</span><span>MEMORY MADE</span>';
  heroStrip.insertAdjacentHTML('beforeend', '<span class="hero-deco hero-deco-a">✦</span><span class="hero-deco hero-deco-b">♥</span>');
}

// Keep the landing page focused on its single primary action.
document.querySelector('.site-header nav')?.remove();
document.querySelector('.trust')?.remove();
document.querySelector('#gallery')?.remove();

const marqueeTrack = document.querySelector('.marquee div');
if (marqueeTrack) marqueeTrack.innerHTML = `${marqueeTrack.innerHTML} ${marqueeTrack.innerHTML} ${marqueeTrack.innerHTML}`;
document.querySelector('.marquee')?.remove();

const finishCopy = document.querySelector('.finish-copy');
const photoChangeButton = finishCopy?.querySelector('.text-button[data-flow-next="method"]');
photoChangeButton?.remove();
const generateCaptionButton = finishCopy?.querySelector('#generate');
if (generateCaptionButton) generateCaptionButton.innerHTML = '✨ Generate caption <span>→</span>';
if (finishCopy) {
  const customCaption = document.createElement('div');
  customCaption.className = 'custom-caption-control';
  customCaption.innerHTML = '<label for="custom-caption">Or write your own caption</label><textarea id="custom-caption" maxlength="58" rows="2" placeholder="e.g. notes, nibbles, and new memories"></textarea>';
  finishCopy.querySelector('#generate').after(customCaption);
  customCaption.querySelector('textarea').addEventListener('input', event => { if (event.target.value.trim()) setCaption(event.target.value.trim()); });
}

const resetCaptionButton = document.querySelector('#shuffle');
if (resetCaptionButton) { resetCaptionButton.innerHTML = '↻ <span>Reset caption</span>'; resetCaptionButton.setAttribute('aria-label', 'Reset caption'); }
