(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const root = document.documentElement;
  const arriving = sessionStorage.getItem('dive') === 'arriving';
  const firstVisit = !sessionStorage.getItem('dive');
  const coverMs = 850;
  const revealMs = 950;
  let leaving = false;

  sessionStorage.setItem('dive', 'seen');
  if (arriving) root.classList.add('dive-amber');
  if (firstVisit) root.classList.add('dive-dark');

  const falcon = new Image();
  falcon.src = '/assets/falcon.webp';
  falcon.alt = '';
  falcon.className = 'dive-falcon';

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const random = (min, max) => min + Math.random() * (max - min);

  function streakEdge(width, base, reach) {
    let path = `M0 ${base}`;
    let x = 0;
    while (x < width) {
      const next = Math.min(width, x + random(12, 30 + width / 24));
      const middle = (x + next) / 2;
      const fromCenter = Math.abs(middle / width - 0.5) * 2;
      const peak = base - reach * (1 - fromCenter * 0.55) * random(0.25, 1);
      const shoulder = (base + peak) / 2;
      path += ` Q${x + (middle - x) * 0.7} ${shoulder} ${middle} ${peak}`;
      path += ` Q${next - (next - middle) * 0.7} ${shoulder} ${next} ${base}`;
      x = next;
    }
    return path;
  }

  function noseEdge(width, tip, depth, falconSize) {
    const steps = 40;
    const halfWidth = distance => Math.min(width / 2,
      falconSize * 0.3 * Math.sqrt(distance / falconSize) + (width / 2) * (distance / depth) ** 2.2);
    let path = '';
    for (let i = steps; i >= 0; i--) {
      const distance = depth * (i / steps) ** 2;
      path += ` L${width / 2 + halfWidth(distance)} ${tip - distance}`;
    }
    for (let i = 1; i <= steps; i++) {
      const distance = depth * (i / steps) ** 2;
      path += ` L${width / 2 - halfWidth(distance)} ${tip - distance}`;
    }
    return path + ' Z';
  }

  function speedLines(width, top, bottom) {
    const colors = ['#FFD35C', '#F29F05'];
    let lines = '';
    for (let i = 0; i < width / 40; i++) {
      const length = random(0.15, 0.5) * (bottom - top);
      const y = random(top, bottom - length);
      lines += `<rect x="${random(0, width)}" y="${y}" width="${random(1.5, 5)}" height="${length}" rx="2" fill="${colors[i % 2]}" opacity=".6"/>`;
    }
    return lines;
  }

  function buildDive() {
    const width = innerWidth;
    const height = innerHeight;
    const streaks = height * 0.9;
    const middle = height * 1.1;
    const nose = height * 0.9;
    const total = streaks + middle + nose;
    const falconSize = Math.min(height * 0.6, width * 1.15);

    const layer = document.createElement('div');
    layer.className = 'dive';
    layer.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    body.className = 'dive-body';
    body.innerHTML = `<svg width="${width}" height="${total}" viewBox="0 0 ${width} ${total}">
      <path d="${streakEdge(width, streaks + 2, streaks)} Z" fill="#FFD35C" opacity=".55"/>
      <path d="${streakEdge(width, streaks, streaks * 0.8)} V${streaks + middle}${noseEdge(width, total, nose, falconSize)}" fill="#FFB703"/>
      ${speedLines(width, streaks, streaks + middle)}
    </svg>`;

    falcon.style.height = `${falconSize}px`;
    falcon.style.top = `${total - falconSize * 1.07}px`;
    body.append(falcon);
    layer.append(body);
    document.body.append(layer);

    const above = -total;
    const covering = -streaks - height * 0.05;
    const move = (from, to, duration, easing) => {
      body.style.transform = `translateY(${from}px)`;
      const frames = [{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }];
      const animation = body.animate(frames, { duration, easing, fill: 'forwards' });
      return Promise.race([animation.finished, wait(duration + 200)]);
    };

    return {
      cover: () => move(above, covering, coverMs, 'cubic-bezier(.45, .05, .8, .65)'),
      reveal: () => move(covering, height, revealMs, 'cubic-bezier(.3, .45, .7, 1)'),
      hold: () => { body.style.transform = `translateY(${covering}px)`; },
      remove: () => layer.remove(),
    };
  }

  async function arrive() {
    const dive = buildDive();
    dive.hold();
    root.classList.remove('dive-amber');
    await Promise.race([document.fonts.ready, wait(500)]);
    await dive.reveal();
    dive.remove();
  }

  async function open() {
    await Promise.race([falcon.decode().catch(() => {}), wait(1500)]);
    const dive = buildDive();
    await dive.cover();
    root.classList.remove('dive-dark');
    await dive.reveal();
    dive.remove();
  }

  async function leave(url) {
    leaving = true;
    const prefetch = document.createElement('link');
    prefetch.rel = 'prefetch';
    prefetch.href = url.pathname;
    document.head.append(prefetch);
    await buildDive().cover();
    sessionStorage.setItem('dive', 'arriving');
    location.href = url;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target || event.defaultPrevented || event.button) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    if (!leaving) leave(url);
  });

  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    leaving = false;
    sessionStorage.setItem('dive', 'seen');
    document.querySelectorAll('.dive').forEach(layer => layer.remove());
  });

  if (arriving) document.addEventListener('DOMContentLoaded', arrive);
  if (firstVisit) document.addEventListener('DOMContentLoaded', open);
})();
