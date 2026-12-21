const copyButton = document.querySelector('#copy');
const copyStatus = document.querySelector('#copy-status');
const emailLink = document.querySelector('.email');

if (navigator.clipboard) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailLink.textContent);
      copyStatus.textContent = 'Email copied.';
    } catch {
      copyStatus.textContent = 'Select the email address to copy it manually.';
    }
  });
}

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

// Keep word boundaries and the author's explicit line breaks in the headings.
for (const heading of document.querySelectorAll('.section > h2')) {
  let order = 0;
  for (const node of Array.from(heading.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const words = node.textContent.split(/(\s+)/).map(word => {
      if (!word.trim()) return word;
      const mask = document.createElement('span');
      const text = document.createElement('span');
      text.textContent = word;
      mask.className = 'mask';
      mask.style.setProperty('--order', order++);
      mask.append(text);
      return mask;
    });
    node.replaceWith(...words);
  }
}

if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (motion.matches) entry.target.classList.add('is-entering');
      reveals.unobserve(entry.target);
    }
  }, { threshold: .04 });

  const items = document.querySelectorAll('.section > h2, .section article, #about .split > div, #contact > p');
  items.forEach(item => reveals.observe(item));
}

const metrics = document.querySelector('.metrics');
const strip = document.createElement('div');
const track = document.createElement('div');
const repeat = metrics.cloneNode(true);
repeat.setAttribute('aria-hidden', 'true');
strip.className = 'metric-strip';
track.className = 'metric-track';
metrics.replaceWith(strip);
strip.append(track);
track.append(metrics, repeat);

const menu = document.querySelector('.menu-panel');
document.querySelector('.menu-toggle').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', (event) => {
  if (event.target === menu || event.target.closest('.menu-dismiss, a')) menu.close();
});

const ring = document.querySelector('.scroll-ring');
const label = 'Scroll down · Scroll down · ';
for (let index = 0; index < label.length; index++) {
  const glyph = document.createElement('span');
  glyph.textContent = label[index];
  glyph.style.transform = 'rotate(' + index * 360 / label.length + 'deg)';
  ring.append(glyph);
}
