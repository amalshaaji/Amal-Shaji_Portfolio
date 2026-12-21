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

const menu = document.querySelector('.menu-panel');
const toggle = document.querySelector('.menu-toggle');
const menuAction = toggle.querySelector('.menu-action');
const dock = document.querySelector('.menu-dock');

function setMenuOpen(open) {
  if (open === !menu.inert) return;
  menu.inert = !open;
  menuAction.textContent = open ? 'Close' : 'Menu';
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setMenuOpen(menu.inert));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('pointerdown', event => {
  if (!dock.contains(event.target)) setMenuOpen(false);
});
dock.addEventListener('focusout', event => {
  if (!dock.contains(event.relatedTarget)) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.inert) {
    setMenuOpen(false);
    toggle.focus();
  }
});

const locationLabel = document.querySelector('.menu-location');
const destinations = Array.from(menu.querySelectorAll('a'), link => ({
  section: document.querySelector(link.hash),
  label: link.textContent.trim()
}));

function updateLocationLabel() {
  const readingLine = window.innerHeight / 3;
  let label = 'Homepage';
  for (const destination of destinations) {
    if (destination.section.getBoundingClientRect().top > readingLine) break;
    label = destination.label;
  }
  // A short final section may never reach the reading line.
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
    label = destinations[destinations.length - 1].label;
  }
  if (locationLabel.textContent !== label) locationLabel.textContent = label;
}

window.addEventListener('scroll', updateLocationLabel, { passive: true });
window.addEventListener('resize', updateLocationLabel);
window.addEventListener('pageshow', updateLocationLabel);
updateLocationLabel();

const projectVideos = [...document.querySelectorAll('.project-art video')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const visibleVideos = new Set();

function playVisible(video) {
  if (!visibleVideos.has(video) || reducedMotion.matches) return;
  video.play().catch(() => {
    // Native controls remain available when autoplay is blocked.
  });
}

const playback = new IntersectionObserver(entries => {
  for (const { target: video, isIntersecting } of entries) {
    if (isIntersecting) {
      visibleVideos.add(video);
      playVisible(video);
    } else {
      visibleVideos.delete(video);
      video.pause();
    }
  }
});
projectVideos.forEach(video => playback.observe(video));
reducedMotion.addEventListener('change', () => {
  for (const video of visibleVideos) {
    if (reducedMotion.matches) video.pause();
    else playVisible(video);
  }
});
