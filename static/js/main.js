/* main.js — Core utilities, sidebar, navigation, toast */

// ── Toast ──────────────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type === 'error' ? ' error' : '');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.className = 'toast', 3000);
}

// ── API helpers ────────────────────────────────────────────────────────────
async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return res.json();
}
const get = url => api(url);
const post = (url, body) => api(url, { method: 'POST', body });

// ── Sidebar ────────────────────────────────────────────────────────────────
async function loadSidebar() {
  const d = await get('/api/sidebar');
  document.getElementById('user-name').textContent = d.name;
  document.getElementById('user-level').textContent = d.level;
  document.getElementById('user-avatar').textContent = d.name[0].toUpperCase();
  document.getElementById('sidebar-xp').textContent = d.xp.toLocaleString();
  document.getElementById('xp-bar').style.width = d.level_pct + '%';
  document.getElementById('sidebar-streak').textContent = d.streak;
  document.getElementById('sidebar-done').textContent = d.habits_done;

  // Apply accent color
  if (d.accent_color) {
    document.documentElement.style.setProperty('--accent', d.accent_color);
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('collapsed');
  document.body.classList.toggle('sidebar-collapsed');
}

// ── Date in sidebar ────────────────────────────────────────────────────────
function updateSidebarDate() {
  const el = document.getElementById('sidebar-date');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
}

// ── Navigation ─────────────────────────────────────────────────────────────
let currentPage = '';
const pageLoaders = {};

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');

  const navEl = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  if (pageLoaders[page]) pageLoaders[page]();
  currentPage = page;

  // Update URL without reload
  history.pushState({page}, '', '/' + (page === 'home' ? 'home' : page));
}

// ── Intercept nav clicks ───────────────────────────────────────────────────
function initNav() {
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      showPage(page);
    });
  });
}

// ── Ring chart ─────────────────────────────────────────────────────────────
function drawRing(canvasId, pct, color = '#FF6B6B', bg = '#222840') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const r = cx - 12;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = bg;
  ctx.lineWidth = 14;
  ctx.stroke();

  // Foreground arc
  const start = -Math.PI / 2;
  const end = start + (pct / 100) * Math.PI * 2;
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#FFE66D');
  ctx.beginPath();
  ctx.arc(cx, cy, r, start, end);
  ctx.strokeStyle = pct > 0 ? grad : 'transparent';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ── Bar chart helper (Chart.js) ────────────────────────────────────────────
function makeBarChart(canvasId, labels, datasets, opts = {}) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  if (ctx._chart) ctx._chart.destroy();
  const chart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#9aa3c0', font: { family: 'Space Grotesk' } } } },
      scales: {
        x: { ticks: { color: '#9aa3c0' }, grid: { color: '#2a3050' }, ...opts.xScale },
        y: { ticks: { color: '#9aa3c0' }, grid: { color: '#2a3050' }, ...opts.yScale },
      },
      ...opts.chart,
    }
  });
  ctx._chart = chart;
  return chart;
}

function makeLineChart(canvasId, labels, datasets, opts = {}) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  if (ctx._chart) ctx._chart.destroy();
  const chart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#9aa3c0', font: { family: 'Space Grotesk' } } } },
      scales: {
        x: { ticks: { color: '#9aa3c0', maxTicksLimit: 10 }, grid: { color: '#2a3050' } },
        y: { ticks: { color: '#9aa3c0' }, grid: { color: '#2a3050' } },
      },
      ...opts,
    }
  });
  ctx._chart = chart;
  return chart;
}

function makeDoughnut(canvasId, labels, data, colors) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (ctx._chart) ctx._chart.destroy();
  ctx._chart = new Chart(ctx, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: { legend: { position: 'right', labels: { color: '#9aa3c0', boxWidth: 12, font: { family: 'Space Grotesk', size: 12 } } } }
    }
  });
}

// ── Confetti ───────────────────────────────────────────────────────────────
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.style.display = 'block';
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20,
    r: Math.random() * 7 + 3,
    color: ['#FF6B6B','#FFE66D','#4ECDC4','#06D6A0','#A855F7'][Math.floor(Math.random()*5)],
    vx: (Math.random() - 0.5) * 4,
    vy: Math.random() * 4 + 2,
    rot: Math.random() * 360,
    rotV: (Math.random() - 0.5) * 5,
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r, -p.r/2, p.r*2, p.r);
      ctx.restore();
      p.x += p.vx; p.y += p.vy;
      p.rot += p.rotV;
      p.vy += 0.05;
    });
    frame++;
    if (frame < 180) requestAnimationFrame(draw);
    else canvas.style.display = 'none';
  }
  draw();
}

// ── Accordion ──────────────────────────────────────────────────────────────
function initAccordions(container = document) {
  container.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      const isOpen = body.classList.contains('open');
      header.classList.toggle('open', !isOpen);
      body.classList.toggle('open', !isOpen);
    });
  });
}

// ── Tabs ───────────────────────────────────────────────────────────────────
function initTabs(container = document) {
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.tabs').dataset.group;
      const target = btn.dataset.tab;
      document.querySelectorAll(`.tab-btn[data-group="${group}"], [data-tab-panel][data-group="${group}"]`).forEach(el => {
        el.classList.remove('active');
      });
      btn.classList.add('active');
      const panel = document.querySelector(`[data-tab-panel="${target}"][data-group="${group}"]`);
      if (panel) panel.classList.add('active');
    });
  });
}

// ── Format ─────────────────────────────────────────────────────────────────
function fmtRupee(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
function fmtPct(n) { return Math.round(n) + '%'; }
function trendArrow(delta) {
  if (delta === null || delta === undefined) return '<span class="text-muted">—</span>';
  if (delta > 0) return `<span class="delta-up">↑ +${delta}</span>`;
  if (delta < 0) return `<span class="delta-down">↓ ${delta}</span>`;
  return '<span class="text-muted">→</span>';
}

// ── Init ───────────────────────────────────────────────────────────────────
async function init(page) {
  initNav();
  updateSidebarDate();
  await loadSidebar();
  showPage(page);

  // Handle browser back/forward
  window.addEventListener('popstate', e => {
    if (e.state?.page) showPage(e.state.page);
  });
}
