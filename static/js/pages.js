/* pages.js — All page content renderers */

const MOOD_EMOJI = ['','😞','😟','😕','😐','🙂','😊','😄','😁','🤩','🌟'];
const DAY_NAMES = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const COLORS = ['#FF6B6B','#FFE66D','#4ECDC4','#06D6A0','#A855F7','#F7931E','#E040FB','#00BCD4'];

// ═══════════════════════════════════════════════════════════════════════════
// 🏠 HOME
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['home'] = async function() {
  const d = await get('/api/home');
  const el = document.getElementById('page-home');

  // Morning badge
  const morningBadge = d.is_morning
    ? `<span class="badge badge-yellow">☀️ Morning Mode</span>`
    : '';

  // Habit grid
  const habitGrid = d.habit_status.map(h => `
    <div class="flex-center gap-8 mb-8">
      <div style="width:18px;height:18px;border-radius:5px;background:${h.done ? 'var(--accent4)' : 'var(--bg4)'};
        display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0;">
        ${h.done ? '✓' : ''}
      </div>
      <span style="font-size:13px;color:${h.done ? 'var(--text)' : 'var(--text2)'}">${h.emoji} ${h.name}</span>
    </div>
  `).join('');

  // Priorities
  const prioHtml = d.priorities.filter(p=>p).map((p,i) => `
    <div style="padding:9px 14px;background:var(--bg3);border-radius:8px;margin-bottom:6px;
      border-left:3px solid var(--accent2);font-size:14px;">
      <span style="color:var(--accent2);font-weight:700;margin-right:8px;">${i+1}.</span>${p}
    </div>
  `).join('') || '<p class="text-muted text-sm">Set priorities in Settings or end-of-day review.</p>';

  // Challenges
  const chHtml = d.active_challenges.map(c => `
    <div class="mb-8">
      <div class="flex-between mb-4"><span style="font-size:13px;font-weight:600;">🔥 ${c.name}</span>
        <span class="text-xs text-muted">Day ${c.days_done}/21</span></div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${c.pct}%"></div></div>
    </div>
  `).join('') || '<p class="text-muted text-sm">No active challenges.</p>';

  el.innerHTML = `
    <div class="page-header">
      <div class="flex-between">
        <div>
          <h1>${d.greeting}, <span class="text-red">${d.name}</span>! ${morningBadge}</h1>
          <p>${d.date_label}</p>
        </div>
        <div class="flex-center gap-8">
          <span class="badge badge-yellow">⚡ ${d.xp.toLocaleString()} XP</span>
          <span class="badge badge-red">🔥 ${d.streak}d</span>
        </div>
      </div>
    </div>

    <div class="quote-card">
      <div class="quote-text">${d.quote_text}</div>
      <div class="quote-author">— ${d.quote_author}</div>
    </div>

    <div class="grid-4 mb-16">
      <div class="metric-card red">
        <div class="metric-label">🔥 Streak</div>
        <div class="metric-value">${d.streak}<span style="font-size:14px">d</span></div>
        <div class="metric-sub">consecutive days</div>
      </div>
      <div class="metric-card yellow">
        <div class="metric-label">⚡ Total XP</div>
        <div class="metric-value">${d.xp.toLocaleString()}</div>
        <div class="metric-sub">${d.level}</div>
      </div>
      <div class="metric-card teal">
        <div class="metric-label">✅ Today's Habits</div>
        <div class="metric-value">${d.habits_done}<span style="font-size:14px">/${d.total_habits}</span></div>
        <div class="metric-sub">${d.pct}% complete</div>
      </div>
      <div class="metric-card green">
        <div class="metric-label">😊 Mood</div>
        <div class="metric-value">${d.mood}<span style="font-size:14px">/10</span></div>
        <div class="metric-sub">${MOOD_EMOJI[d.mood] || '—'}</div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Left -->
      <div>
        <div class="card card-accent-red">
          <div class="card-title">Today's Completion</div>
          <div class="flex-center gap-16">
            <div class="ring-wrap">
              <canvas id="home-ring" width="150" height="150" class="ring-canvas"></canvas>
              <div class="ring-label">
                <div class="ring-pct">${d.pct}%</div>
                <div class="ring-sub">${d.habits_done}/${d.total_habits}</div>
              </div>
            </div>
            <div style="flex:1">
              <div class="xp-section" style="padding:0;margin-bottom:12px;">
                <div class="xp-row"><span class="xp-label">Level Progress</span><span class="xp-value">${d.level_pct}%</span></div>
                <div class="xp-bar-bg"><div class="xp-bar-fill" style="width:${d.level_pct}%"></div></div>
              </div>
              <div style="font-size:13px;color:var(--text2);margin-bottom:10px;">${d.level}</div>
              <a href="/checklist" class="btn btn-primary btn-sm" onclick="event.preventDefault();showPage('checklist')">
                ✅ Open Checklist
              </a>
            </div>
          </div>
        </div>

        <div class="card card-accent-teal">
          <div class="card-title">🎯 Today's Top Priorities</div>
          ${prioHtml}
        </div>

        <div class="card card-accent-yellow">
          <div class="card-title">🔥 Active 21-Day Challenges</div>
          ${chHtml}
        </div>
      </div>

      <!-- Right -->
      <div>
        <div class="card card-accent-yellow">
          <div class="card-title">📊 This Week's Habits</div>
          <div class="chart-container"><canvas id="home-week-chart"></canvas></div>
        </div>

        <div class="card card-accent-green">
          <div class="card-title">📋 Habit Status</div>
          ${habitGrid || '<p class="text-muted text-sm">No habits configured. Go to Settings.</p>'}
          <div style="margin-top:12px">
            <a href="/checklist" class="btn btn-secondary btn-sm" onclick="event.preventDefault();showPage('checklist')">
              ✏️ Log habits →
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  // Draw ring
  drawRing('home-ring', d.pct);

  // Week chart
  makeBarChart('home-week-chart',
    ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    [{
      label: 'Habits Done',
      data: d.week_counts,
      backgroundColor: d.week_counts.map(v => v > 0 ? 'rgba(78,205,196,0.7)' : 'rgba(42,48,80,0.8)'),
      borderRadius: 6,
      borderSkipped: false,
    }]
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// ✅ DAILY CHECKLIST
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['checklist'] = async function() {
  const d = await get('/api/checklist');
  const el = document.getElementById('page-checklist');

  const habitsHtml = d.habits.map(h => {
    const hlog = d.log.habits?.[h.name] || {};
    const done = hlog.done || false;
    return `
      <div class="habit-row ${done ? 'done' : ''}" id="hrow-${h.name.replace(/\s/g,'_')}">
        <div class="habit-checkbox ${done ? 'checked' : ''}" onclick="toggleHabit('${h.name.replace(/'/g,"\\'")}', this)">${done ? '✓' : ''}</div>
        <span class="nav-icon">${h.emoji}</span>
        <span class="habit-name">${h.name}</span>
        <div class="habit-meta">
          <input type="text" placeholder="Note..." value="${hlog.note||''}"
            onchange="saveHabitField('${h.name.replace(/'/g,"\\'")}','note',this.value)"
            style="width:150px;font-size:12px;padding:5px 10px;">
          <input type="text" placeholder="07:30" value="${hlog.time||''}"
            onchange="saveHabitField('${h.name.replace(/'/g,"\\'")}','time',this.value)"
            class="time-input" style="font-size:12px;padding:5px 10px;">
        </div>
      </div>
    `;
  }).join('');

  const reviewSection = d.show_review ? `
    <div class="card card-accent-purple mt-16">
      <div class="card-title">🌙 End-of-Day Review</div>
      <div class="form-row">
        <div class="form-group">
          <label>🏆 Win of the Day</label>
          <textarea id="win-of-day" rows="2" placeholder="What went really well today?">${d.log.win_of_day||''}</textarea>
        </div>
        <div class="form-group">
          <label>📈 What Could Be Better</label>
          <textarea id="improve" rows="2" placeholder="What would you do differently?">${d.log.improve_tomorrow||''}</textarea>
        </div>
      </div>
      <label>📋 Tomorrow's Top 3 Priorities</label>
      <div class="form-row-3 mt-8">
        <input type="text" id="tp1" placeholder="Priority 1" value="${(d.log.tomorrow_priorities||['','',''])[0]}">
        <input type="text" id="tp2" placeholder="Priority 2" value="${(d.log.tomorrow_priorities||['','',''])[1]}">
        <input type="text" id="tp3" placeholder="Priority 3" value="${(d.log.tomorrow_priorities||['','',''])[2]}">
      </div>
      <div class="form-group mt-16">
        <label>⭐ Overall Day Rating: <span id="dr-val">${d.log.day_rating||5}</span>/10</label>
        <div class="slider-wrap">
          <input type="range" min="1" max="10" value="${d.log.day_rating||5}" id="day-rating"
            oninput="document.getElementById('dr-val').textContent=this.value">
          <span class="slider-value">${d.log.day_rating||5}</span>
        </div>
      </div>
      <button class="btn btn-primary mt-8" onclick="saveReview()">💾 Save End-of-Day Review</button>
    </div>
  ` : `
    <div class="card mt-16" style="border:1px dashed var(--border);text-align:center;padding:16px;">
      <p class="text-muted text-sm">🌙 End-of-day review becomes available after 6 PM</p>
    </div>
  `;

  el.innerHTML = `
    <div class="page-header">
      <div class="flex-between">
        <div><h1>✅ Daily Checklist</h1><p>Track habits, log metrics, reflect on your day.</p></div>
        <div class="flex-center gap-8">
          <span class="badge badge-yellow">⚡ +<span id="xp-today">${d.xp_today}</span> XP Today</span>
          <span class="badge badge-green">✅ <span id="habits-done-count">${d.habits_done}</span>/${d.total_habits}</span>
          <span class="badge badge-red">🔥 ${d.streak}d</span>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="card card-accent-teal">
          <div class="card-title">🎯 Today's Habits</div>
          ${habitsHtml || '<p class="text-muted">No habits configured. Go to ⚙️ Settings.</p>'}
        </div>
      </div>
      <div>
        <div class="card card-accent-red">
          <div class="card-title">📊 Daily Metrics</div>
          <div class="form-row">
            <div class="form-group">
              <label>📚 Study Hours</label>
              <input type="number" min="0" max="16" step="0.5" value="${d.log.study_hours||0}"
                onchange="saveMetric('study_hours',+this.value)">
            </div>
            <div class="form-group">
              <label>🎯 Deep Work Hours</label>
              <input type="number" min="0" max="12" step="0.5" value="${d.log.deep_work_hours||0}"
                onchange="saveMetric('deep_work_hours',+this.value)">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>💧 Water Glasses</label>
              <input type="number" min="0" max="20" value="${d.log.water_glasses||0}"
                onchange="saveMetric('water_glasses',+this.value)">
            </div>
            <div class="form-group">
              <label>🚶 Steps</label>
              <input type="number" min="0" max="100000" step="500" value="${d.log.steps||0}"
                onchange="saveMetric('steps',+this.value)">
            </div>
          </div>
          <div class="form-group">
            <label>😴 Sleep Hours (last night)</label>
            <input type="number" min="0" max="16" step="0.5" value="${d.log.sleep_hours||7}"
              onchange="saveMetric('sleep_hours',+this.value)">
          </div>

          <div class="form-group">
            <label>😊 Mood: <span id="mood-val">${d.log.mood||5}</span>/10 ${MOOD_EMOJI[d.log.mood||5]}</label>
            <div class="slider-wrap">
              <input type="range" min="1" max="10" value="${d.log.mood||5}" id="mood-slider"
                oninput="document.getElementById('mood-val').textContent=this.value;saveMetric('mood',+this.value)">
              <span class="slider-emoji">${MOOD_EMOJI[d.log.mood||5]}</span>
            </div>
          </div>
          <div class="form-group">
            <label>⚡ Energy: <span id="energy-val">${d.log.energy||5}</span>/10</label>
            <div class="slider-wrap">
              <input type="range" min="1" max="10" value="${d.log.energy||5}" id="energy-slider"
                oninput="document.getElementById('energy-val').textContent=this.value;saveMetric('energy',+this.value)">
              <span class="slider-value" id="energy-bar">${'⚡'.repeat(Math.ceil((d.log.energy||5)/2))}</span>
            </div>
          </div>
          <div class="form-group">
            <label>🙏 Gratitude Log</label>
            <textarea rows="3" placeholder="1. ...\n2. ...\n3. ..."
              onchange="saveMetric('gratitude',this.value)">${d.log.gratitude||''}</textarea>
          </div>
        </div>
      </div>
    </div>
    ${reviewSection}
  `;
};

async function toggleHabit(name, el) {
  const row = document.getElementById('hrow-' + name.replace(/\s/g,'_'));
  const isDone = el.classList.toggle('checked');
  el.textContent = isDone ? '✓' : '';
  if (row) row.classList.toggle('done', isDone);

  const res = await post('/api/checklist/save', { field:'habit', habit_name: name, value: isDone });
  if (res.ok) {
    document.getElementById('xp-today').textContent = res.xp_today;
    toast(isDone ? `✅ ${name} — +10 XP!` : `${name} unchecked`);
    loadSidebar();
  }
}

async function saveHabitField(name, field, value) {
  await post('/api/checklist/save', { field:'habit', habit_name:name, [field]:value, value: undefined });
}

async function saveMetric(field, value) {
  await post('/api/checklist/save', { field, value });
}

async function saveReview() {
  const data = {
    win_of_day: document.getElementById('win-of-day')?.value,
    improve_tomorrow: document.getElementById('improve')?.value,
    tomorrow_priorities: [
      document.getElementById('tp1')?.value,
      document.getElementById('tp2')?.value,
      document.getElementById('tp3')?.value,
    ],
    day_rating: +(document.getElementById('day-rating')?.value||5),
  };
  for (const [k, v] of Object.entries(data)) {
    await post('/api/checklist/save', { field: k, value: v });
  }
  toast('🌙 End-of-day review saved! Great job today!');
}

// ═══════════════════════════════════════════════════════════════════════════
// 📅 WEEKLY TARGETS
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['weekly'] = async function() {
  const d = await get('/api/weekly');
  const el = document.getElementById('page-weekly');

  const habitBars = d.stats.map(s => `
    <div class="mb-16">
      <div class="progress-label">
        <span>${s.emoji} ${s.name}</span>
        <span>${s.done}/${s.target} days ${s.done >= s.target ? '✅' : '🔄'}</span>
      </div>
      <div class="progress-bar-bg" style="height:10px">
        <div class="progress-bar-fill ${s.pct>=100?'green':''}" style="width:${s.pct}%"></div>
      </div>
      <div style="display:flex;gap:4px;margin-top:6px">
        ${DAY_NAMES.map((dn, i) => `
          <div title="${dn}" style="width:24px;height:24px;border-radius:5px;font-size:10px;
            display:flex;align-items:center;justify-content:center;
            background:${s.days[i] ? 'var(--accent4)' : 'var(--bg4)'};
            color:${s.days[i] ? '#0a0c14' : 'var(--text3)'}">
            ${s.days[i] ? '✓' : dn[0]}
          </div>`).join('')}
      </div>
    </div>
  `).join('');

  const targetInputs = d.stats.map(s => `
    <div class="form-group">
      <label>${s.emoji} ${s.name}</label>
      <input type="number" min="0" max="7" value="${s.target}" id="target-${s.name.replace(/\s/g,'_')}">
    </div>
  `).join('');

  el.innerHTML = `
    <div class="page-header">
      <div class="flex-between">
        <div><h1>📅 Weekly Targets</h1><p>Set goals and track your progress this week.</p></div>
        <div class="flex-center gap-8">
          <div class="metric-card yellow" style="padding:12px 20px;margin:0">
            <div class="metric-label">Weekly Score</div>
            <div class="metric-value">${d.score}%</div>
          </div>
          <div class="metric-card green" style="padding:12px 20px;margin:0">
            <div class="metric-label">Targets Hit</div>
            <div class="metric-value">${d.targets_hit}/${d.total}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="card card-accent-yellow">
          <div class="card-title">📊 Habit Progress</div>
          ${habitBars || '<p class="text-muted">No habits configured.</p>'}
        </div>

        <div class="card">
          <div class="accordion-header">⚙️ Set Weekly Targets <span class="accordion-arrow">▼</span></div>
          <div class="accordion-body">
            <div class="form-row">${targetInputs}</div>
            <button class="btn btn-primary" onclick="saveWeeklyTargets()">💾 Save Targets</button>
          </div>
        </div>
      </div>

      <div>
        <div class="card card-accent-teal">
          <div class="card-title">📈 Completions Chart</div>
          <div class="chart-container"><canvas id="weekly-bar"></canvas></div>
        </div>
        <div class="card card-accent-green">
          <div class="card-title">📊 Day-by-Day</div>
          <div class="chart-container-sm"><canvas id="weekly-day-bar"></canvas></div>
        </div>
      </div>
    </div>
  `;

  initAccordions(el);

  makeBarChart('weekly-bar',
    d.stats.map(s => s.emoji + ' ' + s.name),
    [
      { label:'Done', data: d.stats.map(s=>s.done), backgroundColor:'rgba(78,205,196,0.7)', borderRadius:6, borderSkipped:false },
      { label:'Target', data: d.stats.map(s=>s.target), backgroundColor:'rgba(255,107,107,0.35)', borderRadius:6, borderSkipped:false },
    ]
  );

  makeBarChart('weekly-day-bar',
    d.day_totals.map(t=>t.day),
    [{
      label:'Habits Done',
      data: d.day_totals.map(t=>t.count),
      backgroundColor: d.day_totals.map(t => t.count > 0 ? 'rgba(6,214,160,0.7)' : 'rgba(42,48,80,0.8)'),
      borderRadius:6, borderSkipped:false,
    }]
  );
};

async function saveWeeklyTargets() {
  const targets = {};
  document.querySelectorAll('[id^="target-"]').forEach(inp => {
    const name = inp.id.replace('target-','').replace(/_/g,' ');
    targets[name] = +inp.value;
  });
  await post('/api/weekly/targets', targets);
  toast('✅ Weekly targets saved!');
}

// ═══════════════════════════════════════════════════════════════════════════
// 📆 MONTHLY VIEW
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['monthly'] = async function() {
  const now = new Date();
  await loadMonthly(now.getFullYear(), now.getMonth()+1);
};

async function loadMonthly(year, month) {
  const d = await get(`/api/monthly?year=${year}&month=${month}`);
  const el = document.getElementById('page-monthly');

  const heatmaps = d.habit_grid.map(h => `
    <div class="heatmap-row">
      <div class="heatmap-label">${h.emoji} ${h.name}</div>
      <div class="heatmap-cells">
        ${h.days.map((done, i) => `
          <div class="heatmap-cell ${done ? 'done' : ''}" title="Day ${i+1}: ${done ? '✅' : '❌'}"></div>
        `).join('')}
      </div>
    </div>
  `).join('');

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;

  el.innerHTML = `
    <div class="page-header">
      <div class="flex-between">
        <div><h1>📆 Monthly View</h1><p>Calendar heatmaps, trends, and statistics.</p></div>
        <div class="flex-center gap-8">
          <button class="btn btn-secondary btn-sm" onclick="loadMonthly(${prevYear},${prevMonth})">◀ Prev</button>
          <span class="bold">${d.month_name} ${d.year}</span>
          <button class="btn btn-secondary btn-sm" onclick="loadMonthly(${nextYear},${nextMonth})">Next ▶</button>
        </div>
      </div>
    </div>

    <div class="grid-4 mb-16">
      <div class="metric-card teal"><div class="metric-label">📅 Active Days</div>
        <div class="metric-value">${d.active_days}<span style="font-size:14px">/${d.total_days}</span></div></div>
      <div class="metric-card green"><div class="metric-label">🔥 Best Streak</div>
        <div class="metric-value">${d.best_streak}<span style="font-size:14px">d</span></div></div>
      <div class="metric-card yellow"><div class="metric-label">😊 Avg Mood</div>
        <div class="metric-value">${d.avg_mood || '—'}</div></div>
      <div class="metric-card purple"><div class="metric-label">📊 Habit Days</div>
        <div class="metric-value">${d.active_days * (d.habit_grid.length||1)}</div>
        <div class="metric-sub">total completions</div></div>
    </div>

    <div class="card card-accent-green mb-16">
      <div class="card-title">🗓️ Habit Calendar Heatmap</div>
      <div style="overflow-x:auto;">${heatmaps || '<p class="text-muted">No habits configured.</p>'}</div>
    </div>

    <div class="grid-2 mb-16">
      <div class="card card-accent-yellow">
        <div class="card-title">😊 Mood & Energy</div>
        <div class="chart-container"><canvas id="monthly-mood"></canvas></div>
      </div>
      <div class="card card-accent-teal">
        <div class="card-title">😴 Sleep & 📚 Study</div>
        <div class="chart-container"><canvas id="monthly-sleep"></canvas></div>
      </div>
    </div>

    <div class="flex-center gap-8">
      <a href="/api/monthly/export?year=${year}&month=${month}"
         class="btn btn-secondary">📥 Export Month CSV</a>
    </div>
  `;

  const labels = d.trend_data.map(r => r.date.slice(8));
  const moods = d.trend_data.map(r => r.mood);
  const energies = d.trend_data.map(r => r.energy);
  const sleeps = d.trend_data.map(r => r.sleep);
  const studies = d.trend_data.map(r => r.study);

  makeLineChart('monthly-mood', labels, [
    { label:'Mood', data:moods, borderColor:'#FFE66D', backgroundColor:'rgba(255,230,109,0.1)', tension:0.4, fill:true, pointRadius:3 },
    { label:'Energy', data:energies, borderColor:'#FF6B6B', backgroundColor:'rgba(255,107,107,0.1)', tension:0.4, fill:true, pointRadius:3 },
  ]);
  makeLineChart('monthly-sleep', labels, [
    { label:'Sleep (hrs)', data:sleeps, borderColor:'#A855F7', backgroundColor:'rgba(168,85,247,0.1)', tension:0.4, fill:true, pointRadius:3 },
    { label:'Study (hrs)', data:studies, borderColor:'#4ECDC4', backgroundColor:'rgba(78,205,196,0.1)', tension:0.4, fill:true, pointRadius:3 },
  ]);
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔥 21-DAY CHALLENGE
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['challenge'] = async function() {
  const challenges = await get('/api/challenges');
  const el = document.getElementById('page-challenge');

  function dayNum(startDate) {
    const start = new Date(startDate);
    const today = new Date();
    return Math.min(Math.max(1, Math.floor((today-start)/(1000*60*60*24))+1), 21);
  }

  function motivational(day) {
    if (day <= 7) return '🌱 Just getting started! Every legend begins somewhere.';
    if (day <= 14) return '⚡ Halfway hero! You\'re building something real.';
    if (day < 21) return '🔥 Almost legendary! The finish line is in sight.';
    return '🏆 LEGENDARY! You completed the challenge!';
  }

  function renderGrid(ch) {
    const start = new Date(ch.start_date);
    const today = new Date(); today.setHours(0,0,0,0);
    let html = '<div class="day-grid">';
    for (let i = 1; i <= 21; i++) {
      const d = new Date(start); d.setDate(d.getDate() + i - 1);
      const dStr = d.toISOString().slice(0,10);
      const isToday = d.getTime() === today.getTime();
      const isFuture = d > today;
      const dayData = ch.days?.[dStr];
      let cls = 'day-future', label = i;
      if (isToday) { cls = 'day-today'; }
      else if (!isFuture && dayData?.done) { cls = 'day-done'; label = '✓'; }
      else if (!isFuture && dayData && !dayData.done) { cls = 'day-fail'; label = '✗'; }
      html += `<div class="day-cell ${cls}" title="Day ${i}: ${dStr}">${label}</div>`;
    }
    return html + '</div>';
  }

  const activeHtml = challenges.filter(c => !c.completed && !c.failed).map(c => {
    const dn = dayNum(c.start_date);
    const done = Object.values(c.days||{}).filter(d=>d.done).length;
    const pct = Math.round(done/21*100);
    return `
      <div class="card card-accent-red mb-16">
        <div class="flex-between mb-8">
          <div><span class="bold" style="font-size:16px;">🔥 ${c.name}</span>
            ${c.target ? `<span class="text-muted text-sm ml-8"> · ${c.target}</span>` : ''}
          </div>
          <div class="flex-center gap-8">
            <span class="badge badge-yellow">Day ${dn}/21</span>
            <span class="badge badge-red">${21-dn} left</span>
            <button class="btn btn-danger btn-xs" onclick="deleteChallenge(${c.id})">🗑️</button>
          </div>
        </div>
        <div style="padding:12px;background:rgba(255,230,109,0.06);border-radius:10px;border:1px solid rgba(255,230,109,0.2);margin-bottom:12px;text-align:center;font-size:14px;">
          ${motivational(dn)}
        </div>
        ${renderGrid(c)}
        <div class="progress-label mt-8"><span>${done}/21 days done</span><span>${pct}%</span></div>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        <div class="flex-center gap-8 mt-16">
          <input type="text" id="note-${c.id}" placeholder="Optional note..." style="flex:1">
          <button class="btn btn-success btn-sm" onclick="checkinChallenge(${c.id}, true)">✅ Done Today</button>
          <button class="btn btn-danger btn-sm" onclick="checkinChallenge(${c.id}, false)">❌ Missed</button>
        </div>
      </div>
    `;
  }).join('') || '<div class="card" style="text-align:center;padding:32px;color:var(--text2)">No active challenges. Create one below! 👇</div>';

  const pastHtml = challenges.filter(c => c.completed || c.failed).map(c => {
    const done = Object.values(c.days||{}).filter(d=>d.done).length;
    const pct = Math.round(done/21*100);
    return `
      <div class="flex-between" style="padding:12px;background:var(--bg3);border-radius:8px;margin-bottom:6px;">
        <span>${c.completed ? '✅' : '❌'} <strong>${c.name}</strong></span>
        <span class="text-muted text-sm">${done}/21 — ${pct}%</span>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="page-header"><h1>🔥 21-Day Challenge</h1><p>21 days to build a habit that lasts a lifetime.</p></div>
    ${activeHtml}
    <div class="card card-accent-yellow">
      <div class="accordion-header">➕ Create New Challenge <span class="accordion-arrow">▼</span></div>
      <div class="accordion-body">
        <div class="form-row">
          <div class="form-group"><label>Challenge Name</label>
            <input type="text" id="ch-name" placeholder="e.g. No Sugar, Run Daily, Read 20 pages"></div>
          <div class="form-group"><label>Daily Target (optional)</label>
            <input type="text" id="ch-target" placeholder="e.g. Run 5km"></div>
        </div>
        <div class="form-group"><label>Start Date</label>
          <input type="date" id="ch-start" value="${new Date().toISOString().slice(0,10)}"></div>
        <button class="btn btn-primary" onclick="createChallenge()">🚀 Start Challenge</button>
      </div>
    </div>
    ${pastHtml ? `<div class="card mt-16"><div class="card-title">🏛️ Past Challenges</div>${pastHtml}</div>` : ''}
  `;

  initAccordions(el);
};

async function checkinChallenge(id, done) {
  const note = document.getElementById('note-' + id)?.value || '';
  const res = await post('/api/challenges/checkin', { id, done, note });
  if (res.ok) {
    if (res.completed) { launchConfetti(); toast('🏆 CHALLENGE COMPLETE! YOU ARE LEGENDARY!'); }
    else toast(done ? '✅ Checked in! Keep going!' : '❌ Missed logged.');
    pageLoaders['challenge']();
  }
}

async function createChallenge() {
  const name = document.getElementById('ch-name').value.trim();
  if (!name) { toast('Please enter a challenge name.', 'error'); return; }
  await post('/api/challenges/create', {
    name,
    target: document.getElementById('ch-target').value,
    start_date: document.getElementById('ch-start').value,
  });
  toast('🚀 Challenge started!');
  pageLoaders['challenge']();
}

async function deleteChallenge(id) {
  if (!confirm('Delete this challenge?')) return;
  await post('/api/challenges/delete', { id });
  pageLoaders['challenge']();
}

// ═══════════════════════════════════════════════════════════════════════════
// ⏰ REMINDERS
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['reminders'] = async function() {
  const reminders = await get('/api/reminders');
  const el = document.getElementById('page-reminders');

  function isPastDue(t) {
    const [h,m] = t.split(':').map(Number);
    const now = new Date();
    return now.getHours()*60+now.getMinutes() > h*60+m;
  }
  function timeUntil(t) {
    const [h,m] = t.split(':').map(Number);
    const now = new Date();
    const totalTarget = h*60+m;
    const totalNow = now.getHours()*60+now.getMinutes();
    let diff = totalTarget - totalNow;
    if (diff < 0) diff += 24*60;
    return `${Math.floor(diff/60)}h ${diff%60}m`;
  }

  const todayDow = new Date().getDay() === 0 ? 6 : new Date().getDay()-1; // 0=Mon
  const todayRems = reminders
    .filter(r => (r.days||[0,1,2,3,4,5,6]).includes(todayDow))
    .sort((a,b) => a.time.localeCompare(b.time));

  const remsHtml = todayRems.map(r => {
    const due = isPastDue(r.time);
    return `
      <div class="reminder-item ${due ? 'due' : ''}">
        <div class="reminder-time">${r.time}</div>
        <div class="reminder-info">
          <div class="reminder-name">${r.name}</div>
          ${r.message ? `<div class="reminder-msg">💬 ${r.message}</div>` : ''}
          <div class="reminder-msg">⏳ In ${timeUntil(r.time)}</div>
        </div>
        <button class="btn btn-secondary btn-xs" onclick="deleteReminder(${r.id})">🗑️</button>
      </div>
    `;
  }).join('') || '<p class="text-muted">No reminders today.</p>';

  el.innerHTML = `
    <div class="page-header"><h1>⏰ Reminders</h1><p>Stay on schedule with your daily habit reminders.</p></div>

    <div class="grid-2">
      <div>
        <div class="card card-accent-yellow">
          <div class="card-title">📋 Today's Schedule</div>
          ${remsHtml}
        </div>
      </div>
      <div>
        <div class="card card-accent-teal">
          <div class="accordion-header open">➕ Add Reminder <span class="accordion-arrow" style="transform:rotate(180deg)">▼</span></div>
          <div class="accordion-body open">
            <div class="form-row">
              <div class="form-group"><label>Habit / Reminder Name</label>
                <input type="text" id="r-name" placeholder="e.g. Workout"></div>
              <div class="form-group"><label>Time (HH:MM)</label>
                <input type="time" id="r-time"></div>
            </div>
            <div class="form-group"><label>Custom Message</label>
              <input type="text" id="r-msg" placeholder="Optional motivational message..."></div>
            <label style="margin-bottom:8px;display:block">Active Days</label>
            <div class="flex gap-8 mb-16">
              ${DAY_NAMES.map((dn,i) => `
                <label style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;cursor:pointer;">
                  <input type="checkbox" id="rday-${i}" checked style="width:auto;cursor:pointer;"> ${dn}
                </label>`).join('')}
            </div>
            <button class="btn btn-primary" onclick="addReminder()">➕ Add Reminder</button>
          </div>
        </div>

        <div class="card card-accent-green mt-16">
          <div class="card-title">📋 All Reminders</div>
          ${reminders.map(r => `
            <div class="flex-between" style="padding:10px;background:var(--bg3);border-radius:8px;margin-bottom:6px;">
              <span>${r.name} <span class="mono text-muted">${r.time}</span></span>
              <button class="btn btn-danger btn-xs" onclick="deleteReminder(${r.id})">🗑️</button>
            </div>
          `).join('') || '<p class="text-muted text-sm">No reminders yet.</p>'}
          ${reminders.length ? `<a href="/api/reminders/ics" class="btn btn-secondary btn-sm mt-8">📥 Export .ics</a>` : ''}
        </div>
      </div>
    </div>
  `;
  initAccordions(el);
};

async function addReminder() {
  const name = document.getElementById('r-name').value.trim();
  const time = document.getElementById('r-time').value;
  if (!name || !time) { toast('Fill in name and time.', 'error'); return; }
  const days = DAY_NAMES.map((_, i) => document.getElementById(`rday-${i}`)?.checked ? i : null).filter(x=>x!==null);
  await post('/api/reminders/add', { name, time, message: document.getElementById('r-msg').value, days });
  toast('✅ Reminder added!');
  pageLoaders['reminders']();
}

async function deleteReminder(id) {
  await post('/api/reminders/delete', { id });
  pageLoaders['reminders']();
}

// ═══════════════════════════════════════════════════════════════════════════
// 📊 ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['analytics'] = async function() {
  const d = await get('/api/analytics');
  const el = document.getElementById('page-analytics');

  const streakRows = d.habit_streaks.map((h, i) => `
    <div class="flex-center gap-12" style="padding:10px;background:var(--bg3);border-radius:8px;margin-bottom:6px;">
      <span style="font-size:18px;min-width:24px">${['🥇','🥈','🥉'][i]||'  '}</span>
      <span style="flex:1;font-size:14px;">${h.emoji} ${h.name}</span>
      <span class="badge badge-red">🔥 ${h.current}d</span>
      <span class="badge badge-yellow">Best: ${h.longest}d</span>
    </div>
  `).join('') || '<p class="text-muted">No habit data yet.</p>';

  const wordCloud = Object.entries(d.word_freq).map(([w, cnt], i) => {
    const size = 11 + Math.min(cnt*2, 12);
    const colors = ['badge-red','badge-yellow','badge-teal','badge-green','badge-purple'];
    return `<span class="badge ${colors[i%5]}" style="font-size:${size}px">${w}</span>`;
  }).join('') || '<p class="text-muted text-sm">Write gratitude logs to see top words.</p>';

  const trendRows = Object.entries(d.trends).map(([k, v]) => {
    const icons = {mood:'😊',energy:'⚡',sleep:'😴',study:'📚'};
    return `
      <div class="metric-card ${['red','yellow','teal','green'][Object.keys(d.trends).indexOf(k)%4]}">
        <div class="metric-label">${icons[k]} ${k}</div>
        <div class="metric-value">${v.this ?? '—'}</div>
        <div class="metric-delta">${trendArrow(v.delta)} vs last week</div>
      </div>
    `;
  }).join('');

  const records = `
    <div class="grid-2">
      ${d.best_mood ? `<div class="metric-card yellow"><div class="metric-label">😊 Best Mood</div>
        <div class="metric-value">${d.best_mood[1]}/10</div>
        <div class="metric-sub">${d.best_mood[0]}</div></div>` : ''}
      ${d.best_study ? `<div class="metric-card teal"><div class="metric-label">📚 Most Study</div>
        <div class="metric-value">${d.best_study[1]}h</div>
        <div class="metric-sub">${d.best_study[0]}</div></div>` : ''}
    </div>
  `;

  el.innerHTML = `
    <div class="page-header"><h1>📊 Analytics & Insights</h1><p>Deep dive into your data — correlations, trends, personal records.</p></div>

    <div class="section-title">📈 Trends vs Last Week <div class="title-line"></div></div>
    <div class="grid-4 mb-16">${trendRows}</div>

    <div class="grid-2 mb-16">
      <div class="card card-accent-red">
        <div class="card-title">🏆 Habit Streak Leaderboard</div>
        ${streakRows}
      </div>
      <div class="card card-accent-yellow">
        <div class="card-title">🥇 Personal Records</div>
        ${records}
        <div class="divider"></div>
        <div class="metric-label">⚡ Total XP Ever</div>
        <div class="metric-value">${d.total_xp.toLocaleString()}</div>
      </div>
    </div>

    <div class="grid-2 mb-16">
      <div class="card card-accent-teal">
        <div class="card-title">😴 Sleep vs 😊 Mood (correlation)</div>
        <div class="chart-container"><canvas id="corr-sleep-mood"></canvas></div>
      </div>
      <div class="card card-accent-green">
        <div class="card-title">📚 Study vs ⚡ Energy</div>
        <div class="chart-container"><canvas id="corr-study-energy"></canvas></div>
      </div>
    </div>

    <div class="card card-accent-purple mb-16">
      <div class="card-title">⚡ XP Over Time</div>
      <div class="chart-container"><canvas id="xp-history"></canvas></div>
    </div>

    <div class="card card-accent-yellow">
      <div class="card-title">🙏 Top Gratitude Words</div>
      <div class="word-cloud">${wordCloud}</div>
    </div>
  `;

  // Scatter: Sleep vs Mood
  const scatterSM = d.rows.filter(r => r.sleep && r.mood).map(r => ({x:r.sleep, y:r.mood}));
  const ctx1 = document.getElementById('corr-sleep-mood');
  if (ctx1 && scatterSM.length > 1) {
    if (ctx1._chart) ctx1._chart.destroy();
    ctx1._chart = new Chart(ctx1, {
      type: 'scatter',
      data: { datasets: [{ label: 'Sleep→Mood', data: scatterSM, backgroundColor: 'rgba(78,205,196,0.6)', pointRadius: 5 }] },
      options: { responsive:true, maintainAspectRatio:false,
        scales: { x:{title:{display:true,text:'Sleep (hrs)',color:'#9aa3c0'},ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}},
          y:{title:{display:true,text:'Mood',color:'#9aa3c0'},ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}} },
        plugins:{ legend:{labels:{color:'#9aa3c0'}} } }
    });
  }

  // Scatter: Study vs Energy
  const scatterSE = d.rows.filter(r => r.study && r.energy).map(r => ({x:r.study, y:r.energy}));
  const ctx2 = document.getElementById('corr-study-energy');
  if (ctx2 && scatterSE.length > 1) {
    if (ctx2._chart) ctx2._chart.destroy();
    ctx2._chart = new Chart(ctx2, {
      type: 'scatter',
      data: { datasets: [{ label: 'Study→Energy', data: scatterSE, backgroundColor: 'rgba(6,214,160,0.6)', pointRadius: 5 }] },
      options: { responsive:true, maintainAspectRatio:false,
        scales: { x:{title:{display:true,text:'Study (hrs)',color:'#9aa3c0'},ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}},
          y:{title:{display:true,text:'Energy',color:'#9aa3c0'},ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}} },
        plugins:{ legend:{labels:{color:'#9aa3c0'}} } }
    });
  }

  // XP line chart
  const xpRows = d.rows.filter(r => r.xp > 0);
  let cumXP = 0;
  const cumData = xpRows.map(r => { cumXP += r.xp; return cumXP; });
  makeLineChart('xp-history', xpRows.map(r=>r.date.slice(5)), [
    { label:'Daily XP', data: xpRows.map(r=>r.xp), borderColor:'#FF6B6B', borderWidth:2, pointRadius:3, tension:0.3 },
    { label:'Cumulative XP', data: cumData, borderColor:'#FFE66D', backgroundColor:'rgba(255,230,109,0.08)', fill:true, tension:0.4, pointRadius:0, yAxisID:'y1' },
  ], { scales: {
    x:{ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}},
    y:{ticks:{color:'#9aa3c0'},grid:{color:'#2a3050'}},
    y1:{position:'right',ticks:{color:'#FFE66D'},grid:{drawOnChartArea:false}},
  }});
};

// ═══════════════════════════════════════════════════════════════════════════
// 💰 FINANCE & GOALS
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['finance'] = async function() {
  const f = await get('/api/finance');
  const el = document.getElementById('page-finance');

  const now = new Date();
  const thisMonth = now.toISOString().slice(0,7);
  let income = 0, expenses = 0;
  const catMap = {};
  f.transactions.forEach(t => {
    if (t.date.startsWith(thisMonth)) {
      if (t.type === 'income') income += t.amount;
      else { expenses += t.amount; catMap[t.category] = (catMap[t.category]||0) + t.amount; }
    }
  });
  const netSavings = income - expenses;
  const goal = f.monthly_savings_goal || 10000;
  const goalPct = Math.min(Math.max(netSavings/goal*100, 0), 100);

  const recent = [...f.transactions].reverse().slice(0,15);
  const transHtml = recent.map(t => `
    <div class="transaction-item ${t.type}">
      <span class="t-amount ${t.type==='income' ? 'text-green' : 'text-red'}">${t.type==='income'?'+':'-'}${fmtRupee(t.amount)}</span>
      <span class="t-cat">${t.category} ${t.note ? '· '+t.note : ''}</span>
      <span class="t-date">${t.date}</span>
    </div>
  `).join('') || '<p class="text-muted text-sm">No transactions yet.</p>';

  const goalsHtml = (f.long_term_goals||[]).map((g,i) => {
    const p = Math.min(g.saved/g.target*100, 100);
    return `
      <div class="mb-16">
        <div class="flex-between mb-4"><span class="bold">${g.name}</span>
          <span class="text-muted text-sm">${fmtRupee(g.saved)} / ${fmtRupee(g.target)}</span></div>
        <div class="progress-bar-bg"><div class="progress-bar-fill green" style="width:${p}%"></div></div>
        <div class="flex-center gap-8 mt-8">
          <input type="number" id="g-add-${i}" min="0" step="100" placeholder="Add savings..." style="width:160px">
          <button class="btn btn-success btn-xs" onclick="addGoalSaving(${i})">💰 Add</button>
        </div>
      </div>
    `;
  }).join('') || '<p class="text-muted text-sm">No goals yet.</p>';

  el.innerHTML = `
    <div class="page-header"><h1>💰 Finance & Goals</h1><p>Track income, expenses, and long-term financial goals.</p></div>

    <div class="grid-4 mb-16">
      <div class="metric-card green"><div class="metric-label">💚 Income (Month)</div>
        <div class="metric-value mono" style="font-size:20px">${fmtRupee(income)}</div></div>
      <div class="metric-card red"><div class="metric-label">🔴 Expenses</div>
        <div class="metric-value mono" style="font-size:20px">${fmtRupee(expenses)}</div></div>
      <div class="metric-card ${netSavings>=0?'green':'red'}"><div class="metric-label">💰 Net Savings</div>
        <div class="metric-value mono" style="font-size:20px">${fmtRupee(netSavings)}</div></div>
      <div class="metric-card yellow"><div class="metric-label">🎯 Savings Goal</div>
        <div class="metric-value mono" style="font-size:20px">${fmtRupee(goal)}</div></div>
    </div>

    <div class="card mb-16">
      <div class="flex-between mb-8">
        <span class="card-title">💰 Monthly Savings Progress</span>
        <span class="text-muted text-sm">${Math.round(goalPct)}%</span>
      </div>
      <div class="progress-bar-bg" style="height:12px">
        <div class="progress-bar-fill ${netSavings>=goal?'green':''}" style="width:${goalPct}%"></div>
      </div>
    </div>

    <div class="grid-2 mb-16">
      <div>
        <div class="card card-accent-teal">
          <div class="card-title">➕ Log Transaction</div>
          <div class="form-row">
            <div class="form-group"><label>Type</label>
              <select id="t-type"><option value="expense">💸 Expense</option><option value="income">💚 Income</option></select></div>
            <div class="form-group"><label>Amount (₹)</label>
              <input type="number" id="t-amount" min="0" step="10" placeholder="0"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Category</label>
              <select id="t-cat">
                <option>Food</option><option>Transport</option><option>Entertainment</option>
                <option>Health</option><option>Education</option><option>Shopping</option>
                <option>Utilities</option><option>Salary</option><option>Freelance</option><option>Other</option>
              </select></div>
            <div class="form-group"><label>Note</label>
              <input type="text" id="t-note" placeholder="Optional..."></div>
          </div>
          <button class="btn btn-primary" onclick="addTransaction()">➕ Add Transaction</button>
        </div>

        <div class="card card-accent-yellow mt-16">
          <div class="card-title">🎯 Long-Term Goals</div>
          ${goalsHtml}
          <div class="accordion-header">➕ Add Goal <span class="accordion-arrow">▼</span></div>
          <div class="accordion-body">
            <div class="form-group"><label>Goal Name</label>
              <input type="text" id="g-name" placeholder="e.g. Vacation fund"></div>
            <div class="form-row">
              <div class="form-group"><label>Target (₹)</label>
                <input type="number" id="g-target" min="0" step="1000"></div>
              <div class="form-group"><label>Already Saved (₹)</label>
                <input type="number" id="g-saved" min="0" step="100" value="0"></div>
            </div>
            <div class="form-group"><label>Deadline</label>
              <input type="date" id="g-deadline"></div>
            <button class="btn btn-success" onclick="addGoal()">➕ Add Goal</button>
          </div>
        </div>
      </div>

      <div>
        <div class="card card-accent-red">
          <div class="card-title">💸 Expense Breakdown</div>
          <div class="chart-container"><canvas id="finance-pie"></canvas></div>
        </div>
        <div class="card card-accent-green mt-16">
          <div class="card-title">📋 Recent Transactions</div>
          ${transHtml}
        </div>
      </div>
    </div>
  `;

  initAccordions(el);

  if (Object.keys(catMap).length > 0) {
    makeDoughnut('finance-pie',
      Object.keys(catMap), Object.values(catMap),
      ['#FF6B6B','#FFE66D','#4ECDC4','#06D6A0','#A855F7','#F7931E','#E040FB','#00BCD4']
    );
  }
};

async function addTransaction() {
  const amount = parseFloat(document.getElementById('t-amount').value);
  if (!amount || amount <= 0) { toast('Enter a valid amount.', 'error'); return; }
  await post('/api/finance/transaction', {
    type: document.getElementById('t-type').value,
    amount, category: document.getElementById('t-cat').value,
    note: document.getElementById('t-note').value,
  });
  toast('✅ Transaction logged!');
  pageLoaders['finance']();
}

async function addGoal() {
  const f = await get('/api/finance');
  const g = {
    name: document.getElementById('g-name').value,
    target: +document.getElementById('g-target').value,
    saved: +document.getElementById('g-saved').value,
    deadline: document.getElementById('g-deadline').value,
  };
  if (!g.name || !g.target) { toast('Fill in goal name and target.', 'error'); return; }
  f.long_term_goals = [...(f.long_term_goals||[]), g];
  await post('/api/finance/save', f);
  toast('🎯 Goal added!');
  pageLoaders['finance']();
}

async function addGoalSaving(i) {
  const f = await get('/api/finance');
  const add = +document.getElementById('g-add-' + i).value;
  if (!add) return;
  f.long_term_goals[i].saved += add;
  await post('/api/finance/save', f);
  if (f.long_term_goals[i].saved >= f.long_term_goals[i].target) { launchConfetti(); toast('🎉 Goal achieved!'); }
  else toast(`💰 Added ${fmtRupee(add)} to ${f.long_term_goals[i].name}!`);
  pageLoaders['finance']();
}

// ═══════════════════════════════════════════════════════════════════════════
// ⚙️ SETTINGS
// ═══════════════════════════════════════════════════════════════════════════
pageLoaders['settings'] = async function() {
  const p = await get('/api/profile');
  const el = document.getElementById('page-settings');

  const habitsHtml = (p.custom_habits||[]).map((h, i) => `
    <div class="habit-manage-row">
      <span style="font-size:20px">${h.emoji}</span>
      <span class="habit-manage-name">${h.name} <span class="text-muted text-xs">${h.category}</span></span>
      <button class="btn btn-danger btn-xs" onclick="deleteHabit(${i})">🗑️ Remove</button>
    </div>
  `).join('') || '<p class="text-muted text-sm">No habits yet.</p>';

  const targetInputs = (p.custom_habits||[]).map(h => `
    <div class="form-group">
      <label>${h.emoji} ${h.name}</label>
      <input type="number" min="0" max="7" value="${(p.weekly_targets||{})[h.name]||5}" id="wt-${h.name.replace(/\s/g,'_')}">
    </div>
  `).join('');

  el.innerHTML = `
    <div class="page-header"><h1>⚙️ Settings</h1><p>Customize your Life Dashboard experience.</p></div>

    <div class="tabs" data-group="settings">
      <button class="tab-btn active" data-tab="profile" data-group="settings">👤 Profile</button>
      <button class="tab-btn" data-tab="habits" data-group="settings">🎯 Habits</button>
      <button class="tab-btn" data-tab="targets" data-group="settings">📅 Targets</button>
      <button class="tab-btn" data-tab="data" data-group="settings">💾 Data</button>
      <button class="tab-btn" data-tab="about" data-group="settings">ℹ️ About</button>
    </div>

    <!-- PROFILE -->
    <div data-tab-panel="profile" data-group="settings" class="tab-panel active">
      <div class="card">
        <div class="settings-section">
          <h3>User Profile</h3>
          <div class="form-row">
            <div class="form-group"><label>Your Name</label>
              <input type="text" id="s-name" value="${p.name||'Champion'}"></div>
            <div class="form-group"><label>Wake-up Time</label>
              <input type="time" id="s-wake" value="${p.wake_up_time||'06:00'}"></div>
          </div>
          <div class="form-group"><label>OpenWeatherMap API Key</label>
            <input type="password" id="s-weather" value="${p.openweather_api_key||''}" placeholder="Optional — for weather on home page"></div>
        </div>
        <div class="settings-section">
          <h3>Theme</h3>
          <div class="form-group">
            <label>Accent Color</label>
            <div class="flex-center gap-12">
              <input type="color" id="s-color" value="${p.accent_color||'#FF6B6B'}" style="width:60px;height:40px;padding:2px">
              <div class="flex gap-8">
                ${['#FF6B6B','#4ECDC4','#FFE66D','#06D6A0','#A855F7','#F7931E'].map(c =>
                  `<div onclick="document.getElementById('s-color').value='${c}'"
                    style="width:28px;height:28px;border-radius:50%;background:${c};cursor:pointer;border:2px solid transparent;transition:transform 0.2s"
                    onmouseenter="this.style.transform='scale(1.2)'" onmouseleave="this.style.transform=''"></div>`
                ).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="settings-section">
          <h3>Today's Top 3 Priorities</h3>
          <div class="form-row-3">
            <div class="form-group"><input type="text" id="p1" placeholder="Priority 1" value="${(p.top_priorities||['','',''])[0]}"></div>
            <div class="form-group"><input type="text" id="p2" placeholder="Priority 2" value="${(p.top_priorities||['','',''])[1]}"></div>
            <div class="form-group"><input type="text" id="p3" placeholder="Priority 3" value="${(p.top_priorities||['','',''])[2]}"></div>
          </div>
        </div>
        <button class="btn btn-primary" onclick="saveProfile()">💾 Save Profile</button>
      </div>
      <div class="card mt-16">
        <div class="card-title">🏆 Gamification Stats</div>
        <div class="grid-3">
          <div class="metric-card yellow"><div class="metric-label">⚡ Total XP</div><div class="metric-value">${(p.xp||0).toLocaleString()}</div></div>
          <div class="metric-card red"><div class="metric-label">🔥 Streak</div><div class="metric-value">${p.streak||0}d</div></div>
          <div class="metric-card green"><div class="metric-label">🏅 Level</div><div class="metric-value" style="font-size:16px">${p.level||'Beginner'}</div></div>
        </div>
      </div>
    </div>

    <!-- HABITS -->
    <div data-tab-panel="habits" data-group="settings" class="tab-panel">
      <div class="card">
        <div class="settings-section">
          <h3>Your Habits (${(p.custom_habits||[]).length}/10)</h3>
          ${habitsHtml}
        </div>
        <hr class="divider">
        <div class="settings-section">
          <h3>Add New Habit</h3>
          <div class="form-row-3">
            <div class="form-group"><label>Name</label><input type="text" id="h-name" placeholder="e.g. Yoga"></div>
            <div class="form-group"><label>Emoji</label>
              <select id="h-emoji">
                ${['🧘','💪','📚','📝','🚿','📵','🏃','🎯','🍎','💊','🎨','🎵','🌿','🧠','💻','✍️','🌅','🤸','🥗','💧'].map(e=>
                  `<option value="${e}">${e}</option>`).join('')}
              </select></div>
            <div class="form-group"><label>Category</label>
              <select id="h-cat">
                ${['Wellness','Health','Learning','Mindfulness','Productivity','Fitness','Nutrition','Other'].map(c=>
                  `<option>${c}</option>`).join('')}
              </select></div>
          </div>
          <button class="btn btn-primary" onclick="addHabit()">➕ Add Habit</button>
        </div>
      </div>
    </div>

    <!-- WEEKLY TARGETS -->
    <div data-tab-panel="targets" data-group="settings" class="tab-panel">
      <div class="card">
        <div class="settings-section"><h3>Default Weekly Targets (days/week)</h3>
          <div class="form-row">${targetInputs}</div>
          <button class="btn btn-primary" onclick="saveWeeklyTargets()">💾 Save Targets</button>
        </div>
      </div>
    </div>

    <!-- DATA -->
    <div data-tab-panel="data" data-group="settings" class="tab-panel">
      <div class="card mb-16">
        <div class="card-title">📦 Backup All Data</div>
        <p class="text-muted text-sm mb-16">Download a ZIP of all your JSON data files.</p>
        <a href="/api/backup" class="btn btn-secondary">📥 Download Backup ZIP</a>
      </div>
      <div class="card mb-16">
        <div class="card-title">🔄 Reset Today's Data</div>
        <p class="text-muted text-sm mb-16">Clears today's habit log and metrics.</p>
        <button class="btn btn-secondary" onclick="resetToday()">🔄 Reset Today</button>
      </div>
      <div class="danger-zone">
        <div class="card-title text-red">⚠️ Full Data Reset</div>
        <p class="text-muted text-sm mb-16">This will permanently delete ALL your data.</p>
        <input type="text" id="confirm-reset" placeholder="Type DELETE to confirm" style="max-width:280px;margin-bottom:12px">
        <br>
        <button class="btn btn-danger" onclick="fullReset()">🗑️ Full Reset</button>
      </div>
    </div>

    <!-- ABOUT -->
    <div data-tab-panel="about" data-group="settings" class="tab-panel">
      <div class="card">
        <h2 style="margin-bottom:12px">🚀 Life Dashboard <span class="badge badge-green">v1.0</span></h2>
        <p class="text-muted mb-16">Your personal command center for growth, habits & goals.</p>
        <p><strong>Stack:</strong> Python Flask + Vanilla JS + Chart.js</p>
        <p class="mt-8"><strong>Data:</strong> Stored locally in <code style="background:var(--bg3);padding:2px 8px;border-radius:4px">data/</code> folder as JSON files. No cloud, no tracking.</p>
        <p class="mt-8"><strong>Features:</strong> Daily checklist · Weekly targets · Monthly heatmaps · 21-day challenges · Reminders · Analytics · Finance tracking · XP system</p>
        <div class="divider"></div>
        <p class="text-muted text-sm">Built with ❤️ for discipline and personal growth.</p>
      </div>
    </div>
  `;

  initTabs(el);
};

async function saveProfile() {
  await post('/api/profile/save', {
    name: document.getElementById('s-name').value,
    wake_up_time: document.getElementById('s-wake').value,
    openweather_api_key: document.getElementById('s-weather').value,
    accent_color: document.getElementById('s-color').value,
    top_priorities: [
      document.getElementById('p1').value,
      document.getElementById('p2').value,
      document.getElementById('p3').value,
    ],
  });
  // Apply new accent color live
  document.documentElement.style.setProperty('--accent', document.getElementById('s-color').value);
  toast('✅ Profile saved!');
  loadSidebar();
}

async function addHabit() {
  const p = await get('/api/profile');
  if ((p.custom_habits||[]).length >= 10) { toast('Max 10 habits reached.', 'error'); return; }
  const name = document.getElementById('h-name').value.trim();
  if (!name) { toast('Enter a habit name.', 'error'); return; }
  p.custom_habits = [...(p.custom_habits||[]), {
    name, emoji: document.getElementById('h-emoji').value,
    category: document.getElementById('h-cat').value,
  }];
  await post('/api/profile/save', p);
  toast(`✅ Habit '${name}' added!`);
  pageLoaders['settings']();
}

async function deleteHabit(i) {
  if (!confirm('Remove this habit?')) return;
  const p = await get('/api/profile');
  p.custom_habits.splice(i, 1);
  await post('/api/profile/save', p);
  toast('Habit removed.');
  pageLoaders['settings']();
}

async function resetToday() {
  if (!confirm('Reset today\'s log?')) return;
  await post('/api/reset/today', {});
  toast('✅ Today\'s log reset.');
}

async function fullReset() {
  if (document.getElementById('confirm-reset').value !== 'DELETE') {
    toast('Type DELETE to confirm.', 'error'); return;
  }
  await post('/api/reset/all', {});
  toast('All data deleted. Refresh to start fresh.');
}
