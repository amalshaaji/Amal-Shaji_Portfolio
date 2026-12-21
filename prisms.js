// Positions are percentages of the stage. Compose portrait screens separately
// so the field can frame a wider headline without shrinking all the facets.
const landscapePrisms = [
  // x, y, width, rotation, height/width, finish
  [  3, 26, 18,  -7, .73, 'deep'],
  [ 28,  3, 17,  41, .83, 'deep'],
  [ 22, 34, 13, -19, .88, 'lit'],
  [ 47, 22, 16,   6, .53, 'clear'],
  [ 68, 24, 16, 114, .60, 'lit'],
  [ 81, 15, 13, 132, .70, 'deep'],
  [ 95, 15, 10, 201, .65, 'lit'],
  [ 94, 45, 20, -28, .54, 'clear'],
  [ 76, 51, 12,  57, .38, 'deep'],
  [ 20, 56, 14, -17, .42, 'clear'],
  [  1, 54, 15, -44, .80, 'clear'],
  [ 10, 86, 25,  26, .77, 'satin'],
  [ 30, 72, 12,  -3, .69, 'clear'],
  [ 38, 79, 10, 124, .28, 'lit'],
  [ 46,102, 19, 184, .87, 'clear'],
  [ 66, 65, 10, 169, .56, 'clear'],
  [ 81, 70,  9, 102, .88, 'deep'],
  [ 67, 90, 13,  69, .44, 'lit'],
  [ 91,101, 31, -10, .72, 'satin'],
];

const portraitPrisms = [
  [  2, 21, 28,  18, .80, 'deep'],
  [ 33,  9, 24,  86, .44, 'deep'],
  [ 30, 28, 19, -22, .78, 'lit'],
  [ 57, 21, 27,   6, .53, 'clear'],
  [ 85, 28, 30, 114, .60, 'lit'],
  [101, 13, 23, 170, .89, 'deep'],
  [ 95, 53, 26,  92, .47, 'clear'],
  [  1, 53, 20, -58, .76, 'deep'],
  [ 17, 66, 29, -17, .47, 'clear'],
  [  0, 80, 43,  27, .78, 'satin'],
  [ 42, 76, 20, -22, .76, 'deep'],
  [ 76, 66, 21, 179, .52, 'lit'],
  [ 95, 77, 25,  43, .83, 'deep'],
  [ 65, 90, 25, 246, .38, 'clear'],
  [101,100, 42,  12, .76, 'satin'],
];

const finishes = {
  deep:  ['#32cbed', '#18b7df', '#0d9bc5'],
  clear: ['#69e7fd', '#38d4f7', '#1cb7de'],
  satin: ['#52e2fc', '#37d6fc', '#28c4ed'],
  lit:   ['#efffff', '#77edff', '#1dbde4'],
};

function gradient(context, x1, y1, x2, y2, stops) {
  const fill = context.createLinearGradient(x1, y1, x2, y2);
  for (const [offset, color] of stops) fill.addColorStop(offset, color);
  return fill;
}

// Paint each beveled triangular plate once at high resolution. CSS moves
// the individual canvases, so idle animation doesn't redraw their surfaces.
function paintPrism(canvas, ratio, finish, index, translucent) {
  const width = 300;
  const height = width * ratio;
  const thickness = finish === 'lit' ? 14 : 9;
  const padding = 20;
  const tip = width * [.34, .61, .47, .72, .24][index % 5];
  const sign = index % 2 ? 1 : -1;
  const context = canvas.getContext('2d');
  canvas.width = (width + 2 * padding) * 2;
  canvas.height = (height + 2 * padding) * 2;
  context.scale(2, 2);
  context.translate(padding, padding);
  const plate = new Path2D();
  plate.moveTo(18, 0);
  plate.arcTo(width, 0, tip, height, 7);
  plate.arcTo(tip, height, 0, 0, 6);
  plate.arcTo(0, 0, width, 0, 7);
  plate.closePath();

  const glint = finish === 'lit' ? '#f5ffff' : '#b2faff';
  const side = gradient(context, 0, 0, width, 0, [
    [0, '#102c65'], [.16, '#067eab'], [.25, '#b5fcff'],
    [.55, '#199eca'], [.8, glint], [.9, '#5aeaff'], [1, '#0a4886'],
  ]);
  context.fillStyle = side;
  for (let depth = thickness; depth > 0; depth--) {
    context.save();
    context.translate(sign * depth * .57, -depth);
    context.fill(plate);
    context.restore();
  }

  // Keep the rim opaque on the two pieces that pass in front of the type.
  if (translucent) {
    context.globalCompositeOperation = 'destination-out';
    context.fill(plate);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = .32;
  }

  const [light, middle, shade] = finishes[finish];
  context.fillStyle = gradient(context, width * .65, 0, width * .48, height, [
    [0, light], [.26, middle], [1, shade],
  ]);
  context.fill(plate);
  context.save();
  context.clip(plate);
  context.fillStyle = gradient(context, 0, 0, width, height, [
    [0, '#a7f9ff35'], [.48, '#d4ffff05'], [.48, '#093f7812'], [1, '#1dbde400'],
  ]);
  context.fillRect(0, 0, width, height);
  context.restore();
  context.globalAlpha = 1;
  context.lineWidth = 1.9;
  context.strokeStyle = gradient(context, 0, 0, width, height * .45, [
    [0, '#a2faff80'], [.3, '#047fae'], [.57, '#3bddff'],
    [.75, glint], [.92, '#94f8ff'], [1, '#188fbe'],
  ]);
  context.stroke(plate);
}

const motionEnabled = matchMedia('(prefers-reduced-motion: no-preference)');
const field = document.querySelector('.prisms');
const portrait = matchMedia('(max-aspect-ratio: 4/5)');
const ice = document.querySelector('.ice');
const plates = [];

function composePrisms() {
  const layout = portrait.matches ? portraitPrisms : landscapePrisms;
  plates.length = 0;
  field.replaceChildren();
  layout.forEach(([x, y, width, angle, ratio, finish], index) => {
    // The outer layer follows scroll. The canvas rotates independently.
    const plate = document.createElement('div');
    const canvas = document.createElement('canvas');
    const front = index === 3 || index === 4;
    plate.className = front ? 'prism foreground' : 'prism';
    plate.style.left = x + '%';
    plate.style.top = y + '%';
    plate.style.width = width + '%';
    plate.style.setProperty('--angle', angle + 'deg');
    plate.style.setProperty('--duration', (4 + index % 5) + 's');
    plate.style.setProperty('--phase', -(index * 1.72) + 's');
    plate.style.setProperty('--delay', (350 + index % 6 * 58) + 'ms');
    paintPrism(canvas, ratio, finish, index, front);
    plate.append(canvas);
    field.append(plate);
    plates.push({ plate, x, y, depth: front ? 1.2 : width / 24 });
  });
}

function composeFrame() {
  // A diagonal procession of plates turns in sequence as the page scrolls.
  ice.replaceChildren();
  const columns = portrait.matches ? 8 : 12;
  for (let index = 0; index < columns; index++) {
    const tile = document.createElement('span');
    tile.style.left = (index / (columns - 1) * 112 - 6) + '%';
    tile.style.top = (83 - index / (columns - 1) * 40) + '%';
    tile.style.rotate = '-12deg';
    ice.append(tile);
  }
  ice.style.setProperty('--columns', columns);
}

const opening = document.querySelector('.opening');
const stage = document.querySelector('.hero');
const wave = document.querySelector('.wave');
const headline = document.querySelector('.wordmark');
const lines = headline.querySelectorAll('span');
const profileTitle = document.querySelector('.profile-title');
const profile = document.querySelectorAll('.profile-title span');
const controls = document.querySelectorAll('.work-preview, .scroll-link');
const header = document.querySelector('.header');
const lightSections = Array.from(document.querySelectorAll('.light-section'));
let lastProgress;
let lastDeparture;
let nextFrame;

function progressBetween(value, start, end) {
  return Math.max(0, Math.min(1, (value - start) / (end - start)));
}

function animateOpening(progress) {
  const exit = progressBetween(progress, 0, .63);
  for (const [index, { plate, x, y, depth }] of plates.entries()) {
    const travel = progressBetween(progress, index % 5 * .018, .7);
    const turn = (index % 2 ? 1 : -1) * travel;
    const pitch = 75 + index % 5 * 27;
    const dx = (x - 50) * travel * depth * .9;
    const dy = (y - 50) * travel * depth * .85;
    plate.style.transform = `perspective(1200px) translate3d(${dx}vw, ${dy}svh, ${travel * depth * 180}px) rotateX(${turn * pitch}deg) rotateY(${turn * 105}deg) rotateZ(${turn * 45}deg)`;
  }

  lines.forEach((line, index) => {
    const delay = .09 + (2 - index) * .079;
    const offset = progressBetween(progress, delay, delay + .24);
    line.firstElementChild.style.translate = '0 ' + offset * 108 + '%';
  });
  headline.style.transform = `perspective(1000px) translateY(${-exit * 12}%) rotateX(${exit * 24}deg)`;

  const hide = progressBetween(progress, 0, .17);
  controls.forEach(link => {
    link.style.transform = `translateY(${hide * 160}%)`;
    link.inert = hide === 1;
  });

  const rise = progressBetween(progress, .045, .8);
  wave.style.transform = `translateY(${(1 - rise) * 124}%)`;
  // Lift the lettering into the crest, then let it settle at the center.
  profileTitle.style.translate = `0 ${-64 * (1 - rise)}svh`;
  profile.forEach((line, index) => {
    const amount = progressBetween(progress, .29 + index * .06, .77 + index * .06);
    line.style.transform = `perspective(800px) rotateX(${(1 - amount) * 51}deg)`;
    line.style.opacity = Math.min(1, amount * 4);
  });

  Array.from(ice.children).forEach((tile, index) => {
    const count = ice.children.length;
    const turn = progressBetween(progress, .24 + index / count * .2, .72 + index / count * .2);
    const eased = turn * turn * (3 - 2 * turn);
    tile.style.transform = `translate3d(-50%, ${(1 - eased) * 75}%, 0) rotateY(${-115 + eased * 195}deg) rotateX(${12 - eased * 24}deg) rotateZ(${(1 - eased) * 28}deg)`;
    tile.style.opacity = Math.min(1, turn * 5);
  });
}

function animateDeparture(departure) {
  profileTitle.style.transform = `translateY(${departure * 42}%) scale(${1 - departure * .15})`;
  profileTitle.style.opacity = 1 - departure;
  ice.style.transform = `scale(${1 + departure * .6})`;
  ice.style.opacity = 1 - departure;
}

function updateStage() {
  nextFrame = null;
  const bounds = opening.getBoundingClientRect();
  const height = stage.offsetHeight;
  const progress = motionEnabled.matches ? progressBetween(-bounds.top, 0, bounds.height - height) : 0;
  const departure = progressBetween(height - bounds.bottom, 0, height * .68);
  const headerCenter = header.offsetTop + header.offsetHeight / 2;
  const lightSection = lightSections.find(section => {
    const box = section.getBoundingClientRect();
    return box.top <= headerCenter && box.bottom > headerCenter;
  });
  const overOpening = bounds.bottom > headerCenter;

  header.style.setProperty('--header-surface', lightSection?.dataset.headerColor || 'var(--lime)');
  header.classList.toggle('on-light', overOpening || Boolean(lightSection));
  header.classList.toggle('on-cyan', overOpening ? !motionEnabled.matches : Boolean(lightSection?.classList.contains('cyan')));
  header.classList.toggle('reading', bounds.bottom < height * .85);
  if (lastProgress !== progress) {
    animateOpening(progress);
    lastProgress = progress;
  }
  if (lastDeparture !== departure) {
    animateDeparture(departure);
    lastDeparture = departure;
  }
}

function scheduleUpdate() {
  if (!nextFrame) nextFrame = requestAnimationFrame(updateStage);
}

function prepareStage() {
  composePrisms();
  composeFrame();
  lastProgress = lastDeparture = null;
  opening.classList.add('ready');
  updateStage();
}

prepareStage();
portrait.addEventListener('change', prepareStage);
motionEnabled.addEventListener('change', prepareStage);
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
