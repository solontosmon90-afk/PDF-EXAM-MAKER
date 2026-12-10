/* ==========================================================================
   todo.js: To-Do list + study scheduler. Vanilla JS, offline-first (localStorage).

   Sections
     1. State & storage
     2. Date helpers
     3. Smart quick-add parser
     4. Task operations (recurrence, subtasks, calendar hooks)
     5. Calendar sync glue (native Capacitor or .ics / Google link)
     6. Views: Today · Upcoming · Matrix · Backlog · Done
     7. Editor sheet
     8. Settings panel
     9. Reminders, home card, backup hooks

   Uses from app.js at call time: me, view, render, esc, toast, myName.   Uses CalSync from calendarSync.js.
   ========================================================================== */

/* ---------- 1. State & storage ---------- */
const TD = {
  tasks: [], cal: { ym: '', sel: '' }, add: { date: '', pri: 2 }, addMsg: null, loaded: null, open: new Set(), tag: '', ed: null, showSet: false, err: '', snack: null, synced: false,
  cfg: { auto: false, allDay: false, dur: 60, remind: 10, tab: 'today' }
};
const TD_TABS = [['add', 'Add'], ['today', 'Today'], ['upcoming', 'Upcoming'], ['calendar', 'Calendar'], ['matrix', 'Matrix'], ['backlog', 'Backlog'], ['done', 'Done']];
const TD_ICO = { add: '✏️', today: '☀️', upcoming: '🌙', calendar: '📅', matrix: '🧮', backlog: '📥', done: '✅' };
const TD_SUB = { add: 'Plan something new', today: 'Your day at a glance', upcoming: 'Coming up next', calendar: 'Everything in one place', matrix: 'What matters most', backlog: 'Someday pile', done: 'Nice work!' };
const TD_PRIS = [[1, '🌱', 'Chill'], [2, '⭐', 'Normal'], [3, '🔥', 'High'], [4, '🚨', 'Urgent']];
const TD_PRI = { 1: ['Low', '#94a3b8'], 2: ['Medium', '#3b82f6'], 3: ['High', '#f97316'], 4: ['Urgent', '#ef4444'] };
const TD_REM = [[null, 'None'], [0, 'At start'], [5, '5 min before'], [10, '10 min before'], [15, '15 min before'], [30, '30 min before'], [60, '1 hour before'], [120, '2 hours before'], [1440, '1 day before']];
const TD_DUR = [15, 30, 45, 60, 90, 120, 180, 240];
const tdKey = () => 'rq_todo2:' + (typeof me !== 'undefined' && me ? me : 'local');
const tdId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tdE = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

function tdLoad() {
  const k = tdKey(); if (TD.loaded === k) return; TD.loaded = k; TD.synced = false;
  try { TD.tasks = JSON.parse(localStorage.getItem(k) || '[]'); if (!Array.isArray(TD.tasks)) TD.tasks = [] } catch (e) { TD.tasks = [] }
  try { Object.assign(TD.cfg, JSON.parse(localStorage.getItem('rq_todocfg') || '{}')) } catch (e) { }
  TD.cfg.auto = false; TD.cfg.allDay = false;                         // phone-calendar sync was removed: the in-app Calendar tab replaces it
}
function tdSave() {
  try { localStorage.setItem(tdKey(), JSON.stringify(TD.tasks)); localStorage.setItem('rq_todocfg', JSON.stringify(TD.cfg)) }
  catch (e) { if (typeof toast === 'function') toast('Storage is full: your latest to-do changes may not be saved') }
}
const tdFind = id => TD.tasks.find(t => t.id === id);

/* ---------- 2. Date helpers ---------- */
const tdPad = n => String(n).padStart(2, '0');
const tdYmd = d => d.getFullYear() + '-' + tdPad(d.getMonth() + 1) + '-' + tdPad(d.getDate());
const tdToday = () => tdYmd(new Date());
const tdAdd = (date, n) => { const [y, m, d] = date.split('-').map(Number), x = new Date(y, m - 1, d + n); return tdYmd(x) };
const tdLocal = (date, time) => CalSync.parseLocal(date, time);
const tdHM = d => tdPad(d.getHours()) + ':' + tdPad(d.getMinutes());
const tdFmtT = hm => hm ? tdLocal('2000-01-01', hm).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
const tdEnd = t => t.time ? tdHM(new Date(tdLocal(t.due || '2000-01-01', t.time).getTime() + (t.dur || 60) * 60000)) : '';
function tdLabel(date) {
  if (!date) return '';
  const t = tdToday(); if (date === t) return 'Today'; if (date === tdAdd(t, 1)) return 'Tomorrow'; if (date === tdAdd(t, -1)) return 'Yesterday';
  const d = tdLocal(date), far = Math.abs((d - tdLocal(t)) / 864e5) > 150;
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...(far ? { year: 'numeric' } : {}) });
}
const tdDurS = m => m >= 60 ? (Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '')) : m + 'm';
const tdRecS = r => !r ? '' : r.type === 'daily' ? (r.every > 1 ? 'Every ' + r.every + ' days' : 'Daily') : r.type === 'weekdays' ? 'Weekdays'
  : r.type === 'monthly' ? (r.every > 1 ? 'Every ' + r.every + ' months' : 'Monthly')
  : (r.every > 1 ? 'Every ' + r.every + ' weeks' : (r.days && r.days.length ? r.days.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(' ') : 'Weekly'));
const tdRemS = m => m == null ? '' : m === 0 ? 'At start' : m >= 1440 ? (m / 1440) + 'd before' : m >= 60 ? (m / 60) + 'h before' : m + 'm before';

/* ---------- 3. Smart quick-add parser ----------
   "Solve 50 Thermo problems tomorrow at 2pm for 90m #MELE !high"
   → title · due · time · duration · tags · priority.  Also: every monday / daily / every 2 weeks, remind 30m, 6-7pm,
   in 2 hours, next friday, mar 3, 2/14, 2026-03-15, on the 15th, noon, tonight.  !1 urgent · !2 high · !3 medium · !4 low. */
const TD_DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], TD_MO = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const TD_DOWRE = '(?:sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?)';
const TD_MORE = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const tdDow = s => TD_DOW.indexOf(s.slice(0, 3).toLowerCase()), tdMon = s => TD_MO.indexOf(s.slice(0, 3).toLowerCase());
const tdMin = (n, u) => Math.round(parseFloat(n) * (/^h/i.test(u) ? 60 : /^d/i.test(u) ? 1440 : 1));
function tdParse(input, now, cfg) {
  now = now || new Date(); cfg = cfg || TD.cfg || {};
  let s = ' ' + String(input || '').trim() + ' ';
  const r = { title: '', due: null, time: null, dur: null, pri: null, tags: [], rec: null, remind: null };
  const take = (re, fn) => { const m = re.exec(s); if (!m) return false; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); fn(m); return true };
  const today = tdYmd(now), nowMin = now.getHours() * 60 + now.getMinutes();
  const nextDow = (idx, incl) => { const cur = now.getDay(); let d = (idx - cur + 7) % 7; if (d === 0 && !incl) d = 7; return tdAdd(today, d) };

  /* priority, tags */
  take(/(?:^|\s)!(urgent|high|medium|med|low|[1-4])(?=\s|$)/i, m => { const v = m[1].toLowerCase(); r.pri = { urgent: 4, high: 3, medium: 2, med: 2, low: 1, 1: 4, 2: 3, 3: 2, 4: 1 }[v] });
  while (take(/(?:^|\s)#([\p{L}\p{N}_-]+)(?=\s|$|[,.;!?])/iu, m => { if (!r.tags.includes(m[1])) r.tags.push(m[1]) }));

  /* reminder */
  take(/(?:^|\s)(?:remind(?:\s+me)?|alert(?:\s+me)?|notify(?:\s+me)?)\s+(\d+(?:\.\d+)?)\s*(m(?:ins?|inutes?)?|h(?:rs?|ours?)?|d(?:ays?)?)\b(?:\s+before)?/i, m => { r.remind = tdMin(m[1], m[2]) })
    || take(/(?:^|\s)@(\d+)(m|h|d)(?=\s|$)/i, m => { r.remind = tdMin(m[1], m[2]) })
    || take(/(?:^|\s)(?:remind(?:\s+me)?|alert)\s+(?:at\s+start|on\s+time)/i, () => { r.remind = 0 });

  /* recurrence */
  const dl = '(' + TD_DOWRE + '(?:\\s*(?:,|and|&)\\s*' + TD_DOWRE + ')*)';
  take(new RegExp('(?:^|\\s)every\\s+' + dl + '(?=\\s|$|[,.;])', 'i'), m => { const days = [...new Set(m[1].toLowerCase().match(new RegExp(TD_DOWRE, 'g')).map(tdDow))].sort((a, b) => a - b); r.rec = { type: 'weekly', every: 1, days } })
    || take(/(?:^|\s)every\s+(\d+)\s*(day|week|month)s?(?=\s|$|[,.;])/i, m => { r.rec = { type: { day: 'daily', week: 'weekly', month: 'monthly' }[m[2].toLowerCase()], every: +m[1], days: [] } })
    || take(/(?:^|\s)every\s+other\s+(day|week|month)(?=\s|$|[,.;])/i, m => { r.rec = { type: { day: 'daily', week: 'weekly', month: 'monthly' }[m[1].toLowerCase()], every: 2, days: [] } })
    || take(/(?:^|\s)(?:every\s+)?weekdays?(?=\s|$|[,.;])/i, () => { r.rec = { type: 'weekdays', every: 1, days: [] } })
    || take(/(?:^|\s)(?:every\s+(day|week|month|year)|(daily|weekly|monthly|yearly|annually))(?=\s|$|[,.;])/i, m => { const w = (m[1] || m[2]).toLowerCase(); r.rec = { type: w[0] === 'd' ? 'daily' : w[0] === 'w' ? 'weekly' : 'monthly', every: w[0] === 'y' || w[0] === 'a' ? 12 : 1, days: [] } });

  if (r.rec) while (take(/(?:^|\s)(?:every\s+(?:day|week|month)|daily|weekly|monthly)(?=\s|$|[,.;])/i, () => { }));   // a second repeat phrase ("Daily drill every day") must not stay in the title

  /* "in 2 hours / 30 min / 3 days / 1 week" is an offset from now, so it also sets the time for hours / minutes */
  take(/(?:^|\s)in\s+(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|h|days?|weeks?|wks?|months?)(?=\s|$|[,.;])/i, m => {
    const n = parseFloat(m[1]), u = m[2].toLowerCase();
    if (/^(min|h)/.test(u)) { const t = new Date(now.getTime() + n * (/^min/.test(u) ? 1 : 60) * 60000); r.due = tdYmd(t); r.time = tdHM(t) }
    else if (/^d/.test(u)) r.due = tdAdd(today, Math.round(n));
    else if (/^w/.test(u)) r.due = tdAdd(today, Math.round(7 * n));
    else { const d = new Date(now); d.setMonth(d.getMonth() + Math.round(n)); r.due = tdYmd(d) }
  });

  /* duration: "for 90m", "for 1.5h", "for 1h30m", or a bare "90m" / "45 min" / "2 hours" */
  take(/(?:^|\s)(?:for\s+)(\d+)\s*h(?:ours?|rs?)?\s*(?:and\s*)?(\d+)\s*m(?:in(?:ute)?s?)?(?=\s|$|[,.;])/i, m => { r.dur = +m[1] * 60 + +m[2] })
    || take(/(?:^|\s)for\s+(\d+(?:\.\d+)?)\s*(h(?:ours?|rs?)?|m(?:in(?:ute)?s?)?)(?=\s|$|[,.;])/i, m => { r.dur = tdMin(m[1], m[2]) })
    || take(/(?:^|\s)(\d+)\s*h(?:ours?|rs?)?\s*(\d+)\s*m(?:in(?:ute)?s?)?(?=\s|$|[,.;])/i, m => { r.dur = +m[1] * 60 + +m[2] })
    || take(/(?:^|\s)(\d+(?:\.\d+)?)(?:\s*(h|hr|hrs|hours?|min|mins|minutes?)|(m|h))(?=\s|$|[,.;])/i, m => { r.dur = tdMin(m[1], m[2] || m[3]) });

  /* time range "6-7pm", "2pm to 4pm", "14:00-16:00": sets time and duration together */
  const h24 = (h, mer) => { h = +h; if (mer) { mer = mer[0].toLowerCase(); if (mer === 'p' && h < 12) h += 12; if (mer === 'a' && h === 12) h = 0 } return h };
  if (!r.time) {
    take(/(?:^|\s)(?:from\s+)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:-|–|to|until)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?=\s|$|[,.;])/i, m => {
      const mer2 = m[6], mer1 = m[3] || mer2; let h1 = h24(m[1], mer1); const h2 = h24(m[4], mer2);
      if (!m[3] && h1 > h2) h1 = h24(m[1], mer2[0].toLowerCase() === 'p' ? 'am' : 'pm');                      // "11-1pm" starts in the morning
      const a = h1 * 60 + (+m[2] || 0), b = h2 * 60 + (+m[5] || 0);
      r.time = tdPad(Math.floor(a / 60) % 24) + ':' + tdPad(a % 60); r.dur = Math.max(5, b > a ? b - a : b + 1440 - a);
    }) || take(/(?:^|\s)(?:from\s+)?([01]?\d|2[0-3]):([0-5]\d)\s*(?:-|–|to|until)\s*([01]?\d|2[0-3]):([0-5]\d)(?=\s|$|[,.;])/i, m => {
      const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; r.time = tdPad(+m[1]) + ':' + m[2]; r.dur = Math.max(5, b > a ? b - a : b + 1440 - a);
    });
  }
  /* single time */
  if (!r.time) {
    take(/(?:^|\s)(?:at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?=\s|$|[,.;])/i, m => { if (+m[1] >= 1 && +m[1] <= 12) { const t = h24(m[1], m[3]) * 60 + (+m[2] || 0); r.time = tdPad(Math.floor(t / 60)) + ':' + tdPad(t % 60) } else s += ' ' + m[0] })
      || take(/(?:^|\s)(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s|$|[,.;])/i, m => { r.time = tdPad(+m[1]) + ':' + m[2] })
      || take(/(?:^|\s)at\s+(\d{1,2})(?=\s|$|[,.;])/i, m => { let h = +m[1]; if (h >= 1 && h <= 6) h += 12; if (h < 24) r.time = tdPad(h) + ':00' })
      || take(/(?:^|\s)(?:at\s+)?noon(?=\s|$|[,.;])/i, () => { r.time = '12:00' })
      || take(/(?:^|\s)(?:at\s+)?midnight(?=\s|$|[,.;])/i, () => { r.time = '00:00'; r.due = r.due || tdAdd(today, 1) });
  }
  /* part of day words (only if no explicit time) */
  take(/(?:^|\s)tonight(?=\s|$|[,.;])/i, () => { if (!r.time) r.time = '20:00'; r.due = r.due || today });
  if (!r.time) take(/(?:^|\s)(?:in the |this )?(morning|afternoon|evening)(?=\s|$|[,.;])/i, m => { r.time = { morning: '09:00', afternoon: '14:00', evening: '18:00' }[m[1].toLowerCase()] });

  /* dates */
  if (!r.due) {
    take(/(?:^|\s)(?:on\s+)?(\d{4})-(\d{2})-(\d{2})(?=\s|$|[,.;])/i, m => { r.due = m[1] + '-' + m[2] + '-' + m[3] })
      || take(/(?:^|\s)day\s+after\s+tomorrow(?=\s|$|[,.;])/i, () => { r.due = tdAdd(today, 2) })
      || take(/(?:^|\s)(?:on\s+|by\s+|due\s+)?(tomorrow|tmrw|tmr)(?=\s|$|[,.;])/i, () => { r.due = tdAdd(today, 1) })
      || take(/(?:^|\s)(?:on\s+|by\s+|due\s+)?today(?=\s|$|[,.;])/i, () => { r.due = today })
      || take(/(?:^|\s)next\s+week(?=\s|$|[,.;])/i, () => { r.due = tdAdd(today, 7) })
      || take(/(?:^|\s)next\s+month(?=\s|$|[,.;])/i, () => { const d = new Date(now); d.setMonth(d.getMonth() + 1); r.due = tdYmd(d) })
      || take(/(?:^|\s)(?:this\s+)?weekend(?=\s|$|[,.;])/i, () => { r.due = nextDow(6, true) })
      || take(new RegExp('(?:^|\\s)next\\s+(' + TD_DOWRE + ')(?=\\s|$|[,.;])', 'i'), m => { r.due = nextDow(tdDow(m[1]), false) })
      || take(new RegExp('(?:^|\\s)this\\s+(' + TD_DOWRE + ')(?=\\s|$|[,.;])', 'i'), m => { r.due = nextDow(tdDow(m[1]), true) })
      || take(new RegExp('(?:^|\\s)(on|by|due|until)\\s+(' + TD_DOWRE + ')(?=\\s|$|[,.;])', 'i'), m => { r.due = nextDow(tdDow(m[2]), false) })
      || take(/(?:^|\s)(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?=\s|$|[,.;])/i, m => { r.due = nextDow(tdDow(m[1]), false) })
      || take(new RegExp('(?:^|\\s)(?:on\\s+)?(' + TD_MORE + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s*(\\d{4}))?(?=\\s|$|[,.;])', 'i'), m => tdSetMD(tdMon(m[1]), +m[2], m[3]))
      || take(new RegExp('(?:^|\\s)(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + TD_MORE + ')(?:,?\\s*(\\d{4}))?(?=\\s|$|[,.;])', 'i'), m => tdSetMD(tdMon(m[2]), +m[1], m[3]))
      || take(/(?:^|\s)(?:on\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s|$|[,.;])/i, m => tdSetMD(+m[1] - 1, +m[2], m[3] && (m[3].length === 2 ? '20' + m[3] : m[3])))
      || take(/(?:^|\s)on\s+the\s+(\d{1,2})(?:st|nd|rd|th)?(?=\s|$|[,.;])/i, m => { const d = +m[1]; let y = now.getFullYear(), mo = now.getMonth(); if (d < now.getDate()) mo++; const x = new Date(y, mo, d); r.due = tdYmd(x) });
  }
  function tdSetMD(mo, d, yr) {
    if (mo < 0 || d < 1 || d > 31) return;
    let y = yr ? +yr : now.getFullYear(); let x = new Date(y, mo, d);
    if (!yr && tdYmd(x) < today) x = new Date(y + 1, mo, d);                                                // already passed: next year
    r.due = tdYmd(x);
  }

  /* fill in what was implied: a recurrence picks its own first date, otherwise a bare time means today (or tomorrow if it has passed) */
  const tMin = r.time ? +r.time.split(':')[0] * 60 + +r.time.split(':')[1] : null;
  if (r.rec && !r.due) {
    const start = tMin !== null && tMin <= nowMin ? tdAdd(today, 1) : today;                              // a time that already passed today starts tomorrow
    r.due = r.rec.type === 'weekly' && r.rec.days.length ? (() => { let d = start; for (let i = 0; i < 8; i++, d = tdAdd(d, 1)) if (r.rec.days.includes(tdLocal(d).getDay())) return d; return start })()
      : r.rec.type === 'weekdays' ? (() => { let d = start; while ([0, 6].includes(tdLocal(d).getDay())) d = tdAdd(d, 1); return d })() : start;
  } else if (r.time && !r.due) r.due = tMin <= nowMin ? tdAdd(today, 1) : today;
  if (r.time && !r.dur) r.dur = (cfg && cfg.dur) || 60;
  if (r.rec && r.rec.type === 'weekly' && !r.rec.days.length && r.due) r.rec.days = [tdLocal(r.due).getDay()];

  r.title = s.replace(/\s+/g, ' ').replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, '').replace(/\s+(?:on|at|by|for|from|due|every|in|to|until)$/i, '').trim();
  return r;
}
/* the little chips shown while typing */
function tdPreviewChips(p) {
  const c = [];
  if (p.due) c.push('📅 ' + tdLabel(p.due) + (p.time ? ' · ' + tdFmtT(p.time) + '–' + tdFmtT(tdEnd(p)) : ''));
  if (p.dur && p.time) c.push('⏱ ' + tdDurS(p.dur));
  if (p.pri) c.push('<span style="color:' + TD_PRI[p.pri][1] + '">⚑ ' + TD_PRI[p.pri][0] + '</span>');
  p.tags.forEach(t => c.push('#' + tdE(t)));
  if (p.rec) c.push('🔁 ' + tdRecS(p.rec));
  if (p.remind != null) c.push('🔔 ' + tdRemS(p.remind));
  return c;
}

/* ---------- 4. Task operations ---------- */
function tdBlank() {
  return { id: tdId(), title: '', notes: '', done: false, doneAt: null, created: Date.now(), updated: Date.now(), due: null, time: null, dur: null, pri: 2, tags: [], subs: [], rec: null, remind: null, cal: null, rdone: 0 };
}
function tdFromParsed(p) {
  const t = tdBlank();
  Object.assign(t, { title: p.title, due: p.due, time: p.time, dur: p.time ? (p.dur || TD.cfg.dur || 60) : (p.dur || null), pri: p.pri || 2, tags: p.tags, rec: p.rec, remind: p.remind != null ? p.remind : (p.time ? (TD.cfg.remind == null ? null : TD.cfg.remind) : null) });
  return t;
}
const tdIsUrg = t => t.urg !== undefined ? t.urg : (t.pri === 4 || (!!t.due && t.due <= tdAdd(tdToday(), 1)));
const tdIsImp = t => t.imp !== undefined ? t.imp : t.pri >= 3;
const tdProg = t => { const n = (t.subs || []).length, d = (t.subs || []).filter(s => s.d).length; return { n, d, pc: n ? Math.round(100 * d / n) : 0 } };
function tdSort(a, b) {
  return (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99:99').localeCompare(b.time || '99:99') || (b.pri - a.pri) || (a.created - b.created);
}
function tdSetDone(t) {
  const now = Date.now();
  if (t.rec && t.due) {                                              // recurring: log it and roll to the next occurrence
    const nx = CalSync.nextAfter(t.rec, t.due); let n = nx;
    if (t.due < tdToday()) { let g = 0; while (n && n < tdToday() && g++ < 400) n = CalSync.nextAfter(t.rec, n) }  // overdue: catch up to today onward
    t.rdone = (t.rdone || 0) + 1; t.lastDone = now;
    if (!n || (t.rec.until && n > t.rec.until)) { t.done = true; t.doneAt = now } else { t.due = n; (t.subs || []).forEach(s => { s.d = false }) }
  } else { t.done = true; t.doneAt = now }
  t.updated = now;
}
function tdTog(id) {
  const t = tdFind(id); if (!t) return;
  if (t.done) { t.done = false; t.doneAt = null; t.updated = Date.now() } else { tdSetDone(t); if (typeof toast === 'function' && t.rec && !t.done) toast('Done. Next: ' + tdLabel(t.due) + (t.time ? ' ' + tdFmtT(t.time) : '')) }
  tdSave(); tdRedraw(); tdAuto(t, true);
}
function tdCommit(t, isNew) {
  t.updated = Date.now();
  if (isNew) TD.tasks.unshift(t);
  tdSave(); tdRedraw(); tdAuto(t, false);
}
async function tdDelete(id) {
  const t = tdFind(id); if (!t) return;
  if (!confirm('Delete “' + t.title + '”' + (t.cal && t.cal.ids && t.cal.ids.length ? ' and remove it from your phone calendar' : '') + '?')) return;
  try { if (t.cal && t.cal.ids && t.cal.ids.length && CalSync.hasPlugin()) await CalSync.remove(t) } catch (e) { if (typeof toast === 'function') toast('Removed here; the calendar event could not be deleted: ' + (e.message || e)) }
  TD.tasks = TD.tasks.filter(x => x.id !== id); TD.open.delete(id); tdCloseSheet(); tdSave(); tdRedraw();
}
function tdSubAdd(id, inp) {
  const t = tdFind(id), v = inp && inp.value.trim(); if (!t || !v) return;
  (t.subs = t.subs || []).push({ id: tdId(), t: v.slice(0, 140), d: false }); t.updated = Date.now(); inp.value = ''; tdSave(); tdRedraw(); tdAuto(t, true);
  const n = document.getElementById('sub_' + id); if (n) n.focus();
}
function tdSubTog(id, sid) { const t = tdFind(id), s = t && t.subs.find(x => x.id === sid); if (!s) return; s.d = !s.d; t.updated = Date.now(); tdSave(); tdRedraw(); tdAuto(t, true) }
function tdSubDel(id, sid) { const t = tdFind(id); if (!t) return; t.subs = t.subs.filter(x => x.id !== sid); t.updated = Date.now(); tdSave(); tdRedraw(); tdAuto(t, true) }
function tdMoveQ(id, q) {                                            // Eisenhower: set the two flags explicitly
  const t = tdFind(id); q = +q; if (!t || !q) return;
  t.imp = q === 1 || q === 2; t.urg = q === 1 || q === 3; t.updated = Date.now(); tdSave(); tdRedraw();
}
function tdClearDone() { const n = TD.tasks.filter(t => t.done).length; if (!n || !confirm('Delete ' + n + ' completed task' + (n > 1 ? 's' : '') + '?')) return; TD.tasks = TD.tasks.filter(t => !t.done); tdSave(); tdRedraw() }

/* ---------- 5. Calendar sync glue ---------- */
const tdOnCal = t => !!(t.cal && t.cal.ids && t.cal.ids.length);
/* after any change: native app + auto-sync on → update the real calendar; browser + auto-sync on → offer a one-tap add */
async function tdAuto(t, quiet) {
  return;                                                            // in-app calendar redraws by itself; nothing is written to the phone
  if (!TD.cfg.auto) return;
  if (CalSync.hasPlugin()) { if (CalSync.canSchedule(t, TD.cfg) || tdOnCal(t)) await tdSyncTask(t, quiet); return }
  if (!quiet && CalSync.canSchedule(t, TD.cfg)) tdSnack('Added “' + t.title + '”', '📅 Add to calendar', () => tdCalFile(t.id));
}
async function tdSyncTask(t, quiet) {
  if (!CalSync.hasPlugin()) { if (!quiet) tdCalMenu(t.id); return false }
  try {
    const cal = await CalSync.upsert(t, TD.cfg); t.cal = cal; TD.err = ''; tdSave(); tdRedraw();
    if (!quiet && typeof toast === 'function') toast(cal ? '📅 On your phone calendar' : 'Removed from your calendar');
    return true;
  } catch (e) { TD.err = String(e && e.message || e); if (typeof toast === 'function') toast('Calendar: ' + TD.err); tdRedraw(); return false }
}
async function tdSyncAll() {
  if (!CalSync.hasPlugin()) { tdExportAll(); return }
  let ok = 0, bad = 0;
  for (const t of TD.tasks) { if (CalSync.canSchedule(t, TD.cfg) || tdOnCal(t)) { (await tdSyncTask(t, true)) ? ok++ : bad++; if (bad && TD.err && /denied/i.test(TD.err)) break } }
  if (typeof toast === 'function') toast(bad ? 'Synced ' + ok + ', ' + bad + ' failed: ' + TD.err : '📅 Synced ' + ok + ' task' + (ok === 1 ? '' : 's') + ' to your calendar');
}
function tdCalFile(id) { const t = tdFind(id); if (!t) return; if (!t.due) { toast('Give the task a date first'); return } CalSync.download([t], 'task-' + (t.title.replace(/[^\w]+/g, '-').slice(0, 30) || 'task'), { allDay: true }) }
function tdCalGoogle(id) { const t = tdFind(id); if (!t || !t.due) { toast('Give the task a date first'); return } const u = CalSync.googleUrl(t); if (u) window.open(u, '_blank', 'noopener') }
function tdExportAll() { const l = TD.tasks.filter(t => !t.done && t.due && (t.time || TD.cfg.allDay)); if (!l.length) { toast('No scheduled tasks to export'); return } CalSync.download(l, 'reviewer-quiz-tasks', TD.cfg) }
async function tdToggleAuto() {
  const on = !TD.cfg.auto;
  if (on && CalSync.hasPlugin()) { try { await CalSync.ensurePermission() } catch (e) { toast('Calendar: ' + (e.message || e)); return } }
  TD.cfg.auto = on; tdSave(); tdRedraw();
  if (on && CalSync.hasPlugin()) tdSyncAll(); else if (on) toast('Browser mode: use “Add to calendar” on a task (.ics or Google Calendar)');
}
const tdSetCfg = (k, v) => { TD.cfg[k] = v === '' ? null : (isNaN(+v) || typeof TD.cfg[k] === 'boolean' ? v : +v); tdSave(); tdRedraw() };
function tdToggleAllDay() { TD.cfg.allDay = !TD.cfg.allDay; tdSave(); tdRedraw(); if (TD.cfg.auto && CalSync.hasPlugin()) tdSyncAll() }
/* a tiny snackbar with one action */
function tdSnack(msg, label, fn) {
  TD.snack = fn; let el = document.getElementById('tdsnack');
  if (!el) { el = document.createElement('div'); el.id = 'tdsnack'; document.body.appendChild(el) }
  el.innerHTML = '<span>' + tdE(msg) + '</span><button onclick="tdSnackGo()">' + label + '</button>'; el.classList.add('on');
  clearTimeout(tdSnack.t); tdSnack.t = setTimeout(() => el.classList.remove('on'), 7000);
}
function tdSnackGo() { const el = document.getElementById('tdsnack'); if (el) el.classList.remove('on'); const f = TD.snack; TD.snack = null; if (f) f() }
/* the per-task "calendar" popover: what is possible depends on native app vs browser */
function tdCalMenu(id) {
  const t = tdFind(id); if (!t) return;
  if (!t.due) { toast('Give the task a date first'); return }
  const native = CalSync.hasPlugin();
  tdSheetRaw('<h3>📅 Phone calendar</h3><p class="tdhint">' + tdE(t.title) + '<br><small>' + tdE(tdLabel(t.due) + (t.time ? ' · ' + tdFmtT(t.time) + '–' + tdFmtT(tdEnd(t)) : ' · all day')) + (t.rec ? ' · ' + tdE(tdRecS(t.rec)) : '') + '</small></p>' +
    (native ? '<button class="b p" onclick="tdCloseSheet();tdSyncTask(tdFind(\'' + id + '\'))">' + (tdOnCal(t) ? '↻ Update calendar event' : '＋ Add to phone calendar') + '</button>' + (tdOnCal(t) ? '<button class="b" onclick="tdCloseSheet();tdUnsync(\'' + id + '\')">Remove from calendar</button>' : '')
      : '<button class="b p" onclick="tdCloseSheet();tdCalFile(\'' + id + '\')">⬇ Add via .ics file<br><small>Opens Apple / Google Calendar</small></button><button class="b" onclick="tdCloseSheet();tdCalGoogle(\'' + id + '\')">Open in Google Calendar</button>') +
    '<button class="b" onclick="tdCloseSheet()">Close</button>');
}
async function tdUnsync(id) { const t = tdFind(id); if (!t) return; try { await CalSync.remove(t); t.cal = null; tdSave(); tdRedraw(); toast('Removed from your calendar') } catch (e) { toast('Calendar: ' + (e.message || e)) } }

/* ---------- 6. Views ---------- */
function tdOpenTasks() { return TD.tasks.filter(t => !t.done && (!TD.tag || (t.tags || []).includes(TD.tag))) }
function tdCounts() {
  tdLoad(); const today = tdToday(), o = TD.tasks.filter(t => !t.done);
  return { today: o.filter(t => t.due === today).length, over: o.filter(t => t.due && t.due < today).length, up: o.filter(t => t.due && t.due > today).length, back: o.filter(t => !t.due).length };
}
function tdChips(t, ctx) {
  const c = [], p = TD_PRI[t.pri] || TD_PRI[2];
  if (t.time) c.push('<span class="tdc">🕑 ' + tdFmtT(t.time) + '–' + tdFmtT(tdEnd(t)) + '</span>');
  if (t.due && ctx !== 'today') c.push('<span class="tdc ' + (!t.done && t.due < tdToday() ? 'bad' : '') + '">📅 ' + tdLabel(t.due) + '</span>');
  if (t.pri >= 3 || ctx === 'matrix') c.push('<span class="tdc" style="color:' + p[1] + '">⚑ ' + p[0] + '</span>');
  (t.tags || []).forEach(x => c.push('<span class="tdc tdtag" onclick="event.stopPropagation();tdSetTag(\'' + tdE(x).replace(/'/g, '') + '\')">#' + tdE(x) + '</span>'));
  if (t.rec) c.push('<span class="tdc">🔁 ' + tdE(tdRecS(t.rec)) + '</span>');
  if (t.remind != null && t.time) c.push('<span class="tdc">🔔 ' + tdRemS(t.remind) + '</span>');
    return c.join('');
}
function tdItem(t, ctx) {
  const pr = tdProg(t), open = TD.open.has(t.id), p = TD_PRI[t.pri] || TD_PRI[2];
  return `<div class="tdi ${t.done ? 'done' : ''} ${open ? 'open' : ''}" style="--pc:${p[1]}" data-id="${t.id}">
<div class="tdrow"><button class="tdck" aria-label="${t.done ? 'Mark not done' : 'Mark done'}" onclick="tdTog('${t.id}')"><i></i></button>
<div class="tdmain" onclick="tdEdit('${t.id}')"><b class="tdt">${tdE(t.title)}</b><div class="tdm">${tdChips(t, ctx)}</div>${pr.n ? `<div class="tdpb" title="${pr.d} of ${pr.n} subtasks"><i style="width:${pr.pc}%"></i><small>${pr.d}/${pr.n}</small></div>` : ''}</div>
<button class="tdx" aria-label="Details" aria-expanded="${open}" onclick="tdExp('${t.id}')">▾</button></div>${open ? tdExpand(t) : ''}</div>`;
}
function tdExpand(t) {
  return `<div class="tdex">${(t.subs || []).map(s => `<div class="tdsub ${s.d ? 'd' : ''}"><button class="tdck sm" aria-label="Toggle subtask" onclick="tdSubTog('${t.id}','${s.id}')"><i></i></button><span>${tdE(s.t)}</span><button class="tdd" aria-label="Delete subtask" onclick="tdSubDel('${t.id}','${s.id}')">✕</button></div>`).join('')}
<input class="tdsubin" id="sub_${t.id}" placeholder="＋ Add a subtask and press Enter" maxlength="140" onkeydown="if(event.key==='Enter'){event.preventDefault();tdSubAdd('${t.id}',this)}">
${t.notes ? `<p class="tdnote">${tdE(t.notes)}</p>` : ''}
<div class="tdact"><button onclick="tdEdit('${t.id}')">✎ Edit</button><button onclick="tdCalShow('${t.id}')">📅 Show on calendar</button><button class="dng" onclick="tdDelete('${t.id}')">🗑 Delete</button></div></div>`;
}
const tdExp = id => { TD.open.has(id) ? TD.open.delete(id) : TD.open.add(id); tdRedraw() };
const tdSetTag = t => { TD.tag = TD.tag === t ? '' : t; tdRedraw() };
const tdEmpty = (ic, h, s) => `<div class="empty"><div>${ic}</div><b>${h}</b><small>${s}</small></div>`;

function tdBodyToday() {
  const today = tdToday(), all = TD.tasks.filter(t => !TD.tag || (t.tags || []).includes(TD.tag)), open = all.filter(t => !t.done);
  const over = open.filter(t => t.due && t.due < today).sort(tdSort), tod = open.filter(t => t.due === today).sort(tdSort);
  const doneT = all.filter(t => t.done && t.doneAt && tdYmd(new Date(t.doneAt)) === today), total = over.length + tod.length + doneT.length;
  const planned = tod.filter(t => t.time).reduce((n, t) => n + (t.dur || 60), 0), pc = total ? Math.round(100 * doneT.length / total) : 0;
  const hdr = `<div class="tdday"><div class="tdring" style="--p:${pc}"><b>${doneT.length}/${total}</b></div><div><b>${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</b><small>${total ? (over.length + tod.length) + ' to do' : 'A clear day'}${planned ? ' · ⏱ ' + tdDurS(planned) + ' time-blocked' : ''}</small></div></div>`;
  let h = hdr;
  if (over.length) h += `<div class="tdsec tdbad">Overdue · ${over.length}</div>` + over.map(t => tdItem(t, 'today')).join('');
  if (tod.length) h += `<div class="tdsec">Today · ${tod.length}</div>` + tod.map(t => tdItem(t, 'today')).join('');
  if (!over.length && !tod.length) h += tdEmpty(doneT.length ? '🎉' : '☀️', doneT.length ? 'All done for today' : 'Nothing planned today', 'Tap the round button, then ✏️ Add, to plan something.');
  if (doneT.length) h += `<div class="tdsec">Done today · ${doneT.length}</div>` + doneT.map(t => tdItem(t, 'today')).join('');
  const back = open.filter(t => !t.due).length; if (back) h += `<button class="tdlink" onclick="tdTab('backlog')">${back} undated task${back > 1 ? 's' : ''} in Backlog ›</button>`;
  return h;
}
function tdBodyUpcoming() {
  const today = tdToday(), up = tdOpenTasks().filter(t => t.due && t.due > today).sort(tdSort); if (!up.length) return tdEmpty('🗓', 'Nothing upcoming', 'Tasks with a future date appear here, grouped by day.');
  const groups = []; up.forEach(t => { const g = groups[groups.length - 1]; if (g && g.d === t.due) g.l.push(t); else groups.push({ d: t.due, l: [t] }) });
  return groups.map(g => `<div class="tdsec">${tdLabel(g.d)}<small>${g.l.length}</small></div>` + g.l.map(t => tdItem(t, 'up')).join('')).join('');
}
function tdBodyMatrix() {
  const o = tdOpenTasks(), q = [[], [], [], []];
  o.sort(tdSort).forEach(t => { const u = tdIsUrg(t), i = tdIsImp(t); q[i && u ? 0 : i ? 1 : u ? 2 : 3].push(t) });
  const meta = [['Do first', 'Urgent · Important', 'q1'], ['Schedule', 'Not urgent · Important', 'q2'], ['Quick wins', 'Urgent · Not important', 'q3'], ['Drop / later', 'Not urgent · Not important', 'q4']];
  const mini = t => `<div class="tdmini ${t.done ? 'done' : ''}"><button class="tdck sm" aria-label="Mark done" onclick="tdTog('${t.id}')"><i></i></button><span onclick="tdEdit('${t.id}')">${tdE(t.title)}${t.due ? `<small>${tdLabel(t.due)}${t.time ? ' ' + tdFmtT(t.time) : ''}</small>` : ''}</span><select aria-label="Move to quadrant" onchange="tdMoveQ('${t.id}',this.value);this.value=''"><option value="">⋯</option><option value="1">→ Do first</option><option value="2">→ Schedule</option><option value="3">→ Quick wins</option><option value="4">→ Drop / later</option></select></div>`;
  return `<div class="tdmx">${meta.map((m, i) => `<div class="tdq ${m[2]}"><div class="tdqh"><b>${m[0]}</b><small>${m[1]}</small><span>${q[i].length}</span></div>${q[i].length ? q[i].map(mini).join('') : '<em>Empty</em>'}</div>`).join('')}</div><p class="tdhint">Urgent = Urgent priority or due within a day. Important = High / Urgent priority. Use ⋯ to override.</p>`;
}
function tdBodyBacklog() {
  const l = tdOpenTasks().filter(t => !t.due).sort(tdSort); return l.length ? l.map(t => tdItem(t, 'back')).join('') : tdEmpty('📥', 'Backlog is empty', 'Tasks without a date wait here until you schedule them.');
}
function tdBodyDone() {
  const l = TD.tasks.filter(t => t.done && (!TD.tag || (t.tags || []).includes(TD.tag))).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  return l.length ? `<button class="tdlink" onclick="tdClearDone()">🗑 Clear ${l.length} completed</button>` + l.map(t => tdItem(t, 'done')).join('') : tdEmpty('✅', 'Nothing completed yet', 'Finished tasks show up here.');
}

/* ---------- 6b. Calendar tab: every dated task shows up here automatically ---------- */
const TD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function tdCalInit() { if (!TD.cal.ym) { const t = tdToday(); TD.cal.ym = t.slice(0, 7); TD.cal.sel = t } }
function tdOcc(t, from, to) {                                         // dates (within from..to) a task falls on, repeats included
  if (!t.due) return [];
  if (!t.rec) return t.due >= from && t.due <= to ? [t.due] : [];
  const out = []; let d = t.due, g = 0;
  while (d && d <= to && g++ < 1500) { if (t.rec.until && d > t.rec.until) break; if (d >= from) out.push(d); d = CalSync.nextAfter(t.rec, d) }
  return out;
}
function tdCalMap(from, to) {
  const map = {};
  TD.tasks.filter(t => t.due && (!TD.tag || (t.tags || []).includes(TD.tag))).forEach(t => tdOcc(t, from, to).forEach(d => (map[d] = map[d] || []).push(t)));
  Object.values(map).forEach(l => l.sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99') || (b.pri - a.pri) || (a.created - b.created)));
  return map;
}
function tdCalMonth(n) { tdCalInit(); const [y, m] = TD.cal.ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); TD.cal.ym = d.getFullYear() + '-' + tdPad(d.getMonth() + 1); tdRedraw() }
function tdCalToday() { TD.cal.ym = ''; tdCalInit(); tdRedraw() }
function tdCalPick(date) { TD.cal.sel = date; TD.cal.ym = date.slice(0, 7); tdRedraw() }
function tdCalShow(id) { const t = tdFind(id); if (!t || !t.due) { toast('Give the task a date first'); return } TD.cal.sel = t.due; TD.cal.ym = t.due.slice(0, 7); tdTab('calendar'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
function tdCalAdd() {
  const v = id => { const n = document.getElementById(id); return n ? n.value.trim() : '' };
  const due = v('tcd'), time = v('tct'), title = v('tcr');
  if (!due) { toast('Pick a date'); return }
  if (!title) { toast('Add a reason'); const r = document.getElementById('tcr'); if (r) r.focus(); return }
  const t = tdBlank();
  Object.assign(t, { title: title.slice(0, 160), due, time: time || null, pri: TD.add.pri || 2, dur: time ? (TD.cfg.dur || 60) : null, remind: time ? (TD.cfg.remind == null ? null : TD.cfg.remind) : null });
  TD.add.date = due; TD.cal.sel = due; TD.cal.ym = due.slice(0, 7);
  TD.addMsg = { d: due, t: '“' + title + '” · ' + tdLabel(due) + (time ? ' · ' + tdFmtT(time) : '') };
  tdCommit(t, true);
}
function tdBodyCalendar() {
  tdCalInit();
  const [y, m] = TD.cal.ym.split('-').map(Number), first = new Date(y, m - 1, 1), start = new Date(y, m - 1, 1 - first.getDay());
  const from = tdYmd(start), to = tdAdd(from, 41), map = tdCalMap(from, to), today = tdToday(), sel = TD.cal.sel || today;
  const short = hm => tdFmtT(hm).replace(/ ?([AP])M$/i, (x, a) => a.toLowerCase());
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = tdAdd(from, i), l = map[d] || [], dn = +d.slice(8), other = d.slice(0, 7) !== TD.cal.ym;
    const chips = l.slice(0, 3).map(t => `<i class="tdev ${t.done ? 'd' : ''}" style="--pc:${(TD_PRI[t.pri] || TD_PRI[2])[1]}">${t.time ? short(t.time) + ' ' : ''}${tdE(t.title)}</i>`).join('') + (l.length > 3 ? `<i class="tdmore">+${l.length - 3} more</i>` : '');
    const dots = l.slice(0, 4).map(t => `<i style="--pc:${(TD_PRI[t.pri] || TD_PRI[2])[1]}"></i>`).join('');
    cells += `<button class="tdcell ${other ? 'o' : ''} ${d === today ? 't' : ''} ${d === sel ? 's' : ''}" onclick="tdCalPick('${d}')" aria-label="${tdE(tdLabel(d))}, ${l.length} task${l.length === 1 ? '' : 's'}"><span class="tdn">${dn}</span><span class="tdce">${chips}</span><span class="tddots">${dots}</span></button>`;
  }
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<span>${x}</span>`).join('');
  const list = map[sel] || (sel >= from && sel <= to ? [] : tdCalMap(sel, sel)[sel] || []);
  return `<div class="tdcnav"><button class="b" onclick="tdCalMonth(-1)" aria-label="Previous month">‹</button><b>${TD_MONTHS[m - 1]} ${y}</b><button class="b" onclick="tdCalMonth(1)" aria-label="Next month">›</button><button class="b tdcnow" onclick="tdCalToday()">Today</button></div>
<div class="tdcdow">${dow}</div><div class="tdcgrid">${cells}</div>
<div class="tdsec">${tdE(tdLabel(sel))}<small>${list.length} task${list.length === 1 ? '' : 's'}</small></div>
${list.length ? list.map(t => tdItem(t, 'today')).join('') : tdEmpty('🗓', 'Nothing on this day', 'Add something below and it lands on the calendar right away.')}
<button class="tdlink" onclick="tdAddOn('${sel}')">＋ Add something on this day</button>`;
}

/* ---------- 6c. Round menu: one ball that fans out into the tabs ---------- */
let tdFabOpen = false;
function tdFabHtml() {
  const c = tdCounts(), n = { today: c.today + c.over, upcoming: c.up, backlog: c.back }, N = TD_TABS.length, R = 118;
  return '<div id="tdfabbg" onclick="tdFab(false)"></div><div id="tdfabit">' + TD_TABS.map(([k, l], i) => {
    const ang = Math.PI - i * Math.PI / (N - 1), x = Math.round(Math.cos(ang) * R), y = Math.round(Math.sin(ang) * R);
    return `<button class="tdfi ${TD.cfg.tab === k ? 'on' : ''}" data-k="${k}" data-n="${n[k] || 0}" style="--x:${x}px;--y:${y}px;--d:${i * 40}ms" onclick="tdTab('${k}')" aria-label="${l}"><span>${TD_ICO[k]}</span><small>${l}</small></button>`;
  }).join('') + `</div><button id="tdfabm" aria-label="Open menu" aria-expanded="false" onclick="tdFab()"><span class="tdfm1">${TD_ICO[TD.cfg.tab] || '✨'}</span><span class="tdfm2">✕</span></button>`;
}
function tdFabSync() {                                                // called after every render: shows the ball on this page only
  let f = document.getElementById('tdfab');
  if (typeof view === 'undefined' || view !== 'td') { if (f) f.remove(); tdFabOpen = false; return }
  if (!f) { f = document.createElement('div'); f.id = 'tdfab'; document.body.appendChild(f); f.innerHTML = tdFabHtml(); return }
  const c = tdCounts(), n = { today: c.today + c.over, upcoming: c.up, backlog: c.back };      // update in place so the open / close animation is never cut off
  f.querySelectorAll('.tdfi').forEach(b => { b.classList.toggle('on', b.dataset.k === TD.cfg.tab); b.dataset.n = n[b.dataset.k] || 0 });
  const m = f.querySelector('.tdfm1'); if (m) m.textContent = TD_ICO[TD.cfg.tab] || '✨';
}
function tdFab(on) {
  tdFabOpen = on === undefined ? !tdFabOpen : !!on; const f = document.getElementById('tdfab'); if (!f) return;
  f.classList.toggle('open', tdFabOpen); const m = document.getElementById('tdfabm'); if (m) m.setAttribute('aria-expanded', tdFabOpen);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && tdFabOpen) tdFab(false) });
const TD_BODY = { add: tdBodyAdd, today: tdBodyToday, upcoming: tdBodyUpcoming, calendar: tdBodyCalendar, matrix: tdBodyMatrix, backlog: tdBodyBacklog, done: tdBodyDone };
function tdTabs() {
  const k = TD_TABS.some(x => x[0] === TD.cfg.tab) ? TD.cfg.tab : 'today', t = TD_TABS.find(x => x[0] === k), c = tdCounts();
  const n = { today: c.today + c.over, upcoming: c.up, backlog: c.back, done: TD.tasks.filter(x => x.done).length }[k];
  return `<div class="tdpt"><span class="tdpi">${TD_ICO[k]}</span><b>${t[1]}</b>${n ? `<em>${n}</em>` : ''}<small>${TD_SUB[k]}</small></div>`;
}
function tdTagBar() {
  const tags = [...new Set(TD.tasks.flatMap(t => t.tags || []))].sort(); if (!tags.length) return '';
  return `<div class="tdtags">${tags.map(t => `<button class="${TD.tag === t ? 'on' : ''}" onclick="tdSetTag('${tdE(t).replace(/'/g, '')}')">#${tdE(t)}</button>`).join('')}</div>`;
}
const tdTab = k => { TD.cfg.tab = k; TD.addMsg = null; TD.enter = true; tdFab(false); tdSave(); tdRedraw(); window.scrollTo({ top: 0 }) };

/* the page: header + settings + quick-add (rendered once) and the parts that redraw on every change */
function tdv() {
  tdLoad(); tdBoot();
  const native = CalSync.hasPlugin();
  return `<div class="tdhead"><button class="b tdback" onclick="view='home';render()" aria-label="Back">←</button><h2>✅ To-Do</h2><button class="tdgear ${TD.showSet ? 'on' : ''}" aria-label="To-Do settings" aria-expanded="${TD.showSet}" onclick="tdSettings()">⚙</button></div>
<div id="tdset">${tdSettingsHtml()}</div>
<div id="tdtabs">${tdTabs()}</div><div id="tdtagbar">${tdTagBar()}</div><div id="tdbody" class="tdbody">${(TD_BODY[TD.cfg.tab] || tdBodyToday)()}</div>`;
}
function tdRedraw() {
  if (typeof view === 'undefined' || view !== 'td') return;
  const set = (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML = h };
  tdFabSync(); set('tdtabs', tdTabs()); set('tdtagbar', tdTagBar()); set('tdset', tdSettingsHtml()); set('tdbody', (TD_BODY[TD.cfg.tab] || tdBodyToday)());
  { const b = document.getElementById('tdbody'); if (b) { b.classList.remove('tdenter'); if (TD.enter) { void b.offsetWidth; b.classList.add('tdenter') } } TD.enter = false }
}
function tdPreview(v) {
  const el = document.getElementById('tdprev'); if (!el) return;
  if (!v.trim()) { el.innerHTML = ''; return }
  const p = tdParse(v), c = tdPreviewChips(p);
  el.innerHTML = (p.title ? '<b>' + tdE(p.title) + '</b>' : '<b class="mut">…</b>') + (c.length ? c.map(x => '<span class="tdc">' + x + '</span>').join('') : '<span class="tdc mut">No date: it goes to Backlog</span>');
}
function tdQuick() {
  const inp = document.getElementById('tdq'); if (!inp) return; const v = inp.value.trim(); if (!v) return;
  const p = tdParse(v); if (!p.title) { toast('Add a title for the task'); return }
  const t = tdFromParsed(p); TD.tag = '';
  TD.addMsg = { d: t.due, t: '“' + t.title + '” · ' + (t.due ? tdLabel(t.due) + (t.time ? ' · ' + tdFmtT(t.time) : '') : 'saved to Backlog') };
  tdCommit(t, true); const n = document.getElementById('tdq'); if (n) n.focus();
}
const tdAddPri = (v, b) => { TD.add.pri = v; if (b && b.parentNode) b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)) };
function tdAddOn(d) { TD.add.date = d; tdTab('add') }
function tdCalShowDate(d) { TD.cal.sel = d; TD.cal.ym = d.slice(0, 7); tdTab('calendar') }
function tdBodyAdd() {
  const a = TD.add, recent = TD.tasks.slice().sort((x, y) => y.created - x.created).slice(0, 4);
  const msg = TD.addMsg ? `<div class="tdwin"><span>🎉</span><div><b>Added to your calendar!</b><small>${tdE(TD.addMsg.t)}</small></div>${TD.addMsg.d ? `<button onclick="tdCalShowDate('${TD.addMsg.d}')">See it ›</button>` : ''}</div>` : '';
  return msg + `<div class="card tdform"><div class="tdhello">✨ What’s the plan?</div>
<input id="tcr" placeholder="Reason, e.g. Thermo 2 exam review" maxlength="160" autocomplete="off" enterkeyhint="done" onkeydown="if(event.key==='Enter'){event.preventDefault();tdCalAdd()}">
<div class="tdg2"><label class="tdl">📅 Date<input type="date" id="tcd" value="${a.date || tdToday()}"></label><label class="tdl">⏰ Time <small>(optional)</small><input type="time" id="tct"></label></div>
<div class="tdpris">${TD_PRIS.map(([v, e, l]) => `<button type="button" class="${(a.pri || 2) === v ? 'on' : ''}" onclick="tdAddPri(${v},this)"><span>${e}</span><small>${l}</small></button>`).join('')}</div>
<button class="b p tdgo" onclick="tdCalAdd()">✨ Add to calendar</button></div>
<div class="tdor"><i></i><span>or just type it</span><i></i></div>
<div class="tdadd"><input id="tdq" placeholder="Solve 50 thermo problems tomorrow 2pm for 90m #MELE !high" autocomplete="off" enterkeyhint="done" oninput="tdPreview(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();tdQuick()}"><button class="b p" onclick="tdQuick()" aria-label="Add task">＋</button></div>
<div id="tdprev" class="tdprev"></div>
${recent.length ? `<div class="tdsec">Recently added</div>` + recent.map(t => tdItem(t, 'up')).join('') : ''}`;
}

/* ---------- 7. Editor sheet ---------- */
function tdSheetRaw(html) {
  tdCloseSheet(true);
  const o = document.createElement('div'); o.id = 'tdsheet'; o.className = 'tdm'; o.innerHTML = '<div class="tdsh" role="dialog" aria-modal="true">' + html + '</div>';
  o.addEventListener('mousedown', e => { if (e.target === o) tdCloseSheet() }); document.body.appendChild(o); document.body.classList.add('tdlock');
  const f = o.querySelector('input,select,button'); if (f && !/INPUT|SELECT/.test(f.tagName)) f.focus();
}
function tdCloseSheet(keep) { const o = document.getElementById('tdsheet'); if (o) o.remove(); document.body.classList.remove('tdlock'); if (!keep) TD.ed = null }
addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('tdsheet')) tdCloseSheet() });
function tdEdit(id) {
  tdLoad(); const t = id ? tdFind(id) : null;
  TD.ed = t ? JSON.parse(JSON.stringify(t)) : tdBlank(); TD.ed._new = !t; TD.ed.autoUrg = tdIsUrg(TD.ed); TD.ed.autoImp = tdIsImp(TD.ed);
  tdEditorHtml();
}
function tdEditorHtml() {
  const e = TD.ed, rec = e.rec || { type: '', every: 1, days: [] }, durs = TD_DUR.includes(e.dur) || !e.dur ? TD_DUR : [...TD_DUR, e.dur].sort((a, b) => a - b);
  const sel = (id, opts, cur, oc) => `<select id="${id}" ${oc ? 'onchange="' + oc + '"' : ''}>${opts.map(([v, l]) => `<option value="${v == null ? '' : v}" ${String(v == null ? '' : v) === String(cur == null ? '' : cur) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const urg = e.urg !== undefined ? e.urg : e.autoUrg, imp = e.imp !== undefined ? e.imp : e.autoImp;
  tdSheetRaw(`<h3>${e._new ? 'New task' : 'Edit task'}</h3>
<label class="tdl">Title<input id="edt" value="${tdE(e.title)}" maxlength="160" placeholder="What needs doing?"></label>
<div class="tdg2"><label class="tdl">Date<input type="date" id="edd" value="${e.due || ''}"></label><label class="tdl">Start time<input type="time" id="edtm" value="${e.time || ''}"></label></div>
<div class="tdg2"><label class="tdl">Duration${sel('edu', [[0, 'Not set']].concat(durs.map(d => [d, tdDurS(d)])), e.dur || 0)}</label><label class="tdl">Reminder${sel('edr', TD_REM, e.remind)}</label></div>
<div class="tdg2"><label class="tdl">Priority${sel('edp', [[1, 'Low'], [2, 'Medium'], [3, 'High'], [4, 'Urgent']], e.pri)}</label><label class="tdl">Repeat${sel('edrt', [['', 'Does not repeat'], ['daily', 'Daily'], ['weekdays', 'Weekdays'], ['weekly', 'Weekly'], ['monthly', 'Monthly']], rec.type, 'tdRecUi()')}</label></div>
<div id="edrec" class="tdrec">${tdRecUi(true)}</div>
<label class="tdl">Tags<input id="edtg" value="${tdE((e.tags || []).join(', '))}" placeholder="MELE, thermo"></label>
<div class="tdtoggles"><button type="button" id="edurg" class="${urg ? 'on' : ''}" onclick="this.classList.toggle('on')">⚡ Urgent</button><button type="button" id="edimp" class="${imp ? 'on' : ''}" onclick="this.classList.toggle('on')">⭐ Important</button></div>
<label class="tdl">Notes<textarea id="edn" rows="2" placeholder="Details, links…">${tdE(e.notes)}</textarea></label>
<div class="tdl">Subtasks<div id="edsubs">${tdEdSubs()}</div><input id="edsubin" placeholder="＋ Add a subtask and press Enter" maxlength="140" onkeydown="if(event.key==='Enter'){event.preventDefault();tdEdSubAdd()}"></div>
<div class="row tdbtns"><button class="b" onclick="tdCloseSheet()">Cancel</button>${e._new ? '' : '<button class="b dng" onclick="tdDelete(TD.ed.id)">Delete</button>'}<button class="b p" onclick="tdEdSave()">Save</button></div>`);
}
function tdRecUi(ret) {
  const t = (document.getElementById('edrt') || {}).value, e = TD.ed, r = e.rec || { type: '', every: 1, days: [] }, ty = t === undefined ? r.type : t;
  const day = d => `<button type="button" class="${(r.days || []).includes(d) ? 'on' : ''}" data-d="${d}" onclick="this.classList.toggle('on')">${['S', 'M', 'T', 'W', 'T', 'F', 'S'][d]}</button>`;
  const h = !ty || ty === 'weekdays' ? '' : `<div class="tdg2"><label class="tdl">Every<input type="number" id="edev" min="1" max="30" value="${r.every || 1}"></label><label class="tdl">Until (optional)<input type="date" id="edun" value="${r.until || ''}"></label></div>` + (ty === 'weekly' ? `<div class="tdl">On<div class="tdtoggles days">${[0, 1, 2, 3, 4, 5, 6].map(day).join('')}</div></div>` : '');
  if (ret) return h; const el = document.getElementById('edrec'); if (el) el.innerHTML = h;
}
const tdEdSubs = () => (TD.ed.subs || []).map(s => `<div class="tdsub ${s.d ? 'd' : ''}"><button type="button" class="tdck sm" onclick="tdEdSubTog('${s.id}')"><i></i></button><span>${tdE(s.t)}</span><button type="button" class="tdd" aria-label="Delete subtask" onclick="tdEdSubDel('${s.id}')">✕</button></div>`).join('');
const tdEdSubsRedraw = () => { const el = document.getElementById('edsubs'); if (el) el.innerHTML = tdEdSubs() };
function tdEdSubAdd() { const i = document.getElementById('edsubin'), v = i.value.trim(); if (!v) return; TD.ed.subs.push({ id: tdId(), t: v.slice(0, 140), d: false }); i.value = ''; tdEdSubsRedraw() }
function tdEdSubTog(id) { const s = TD.ed.subs.find(x => x.id === id); if (s) s.d = !s.d; tdEdSubsRedraw() }
function tdEdSubDel(id) { TD.ed.subs = TD.ed.subs.filter(x => x.id !== id); tdEdSubsRedraw() }
function tdEdCal() { const id = TD.ed.id; tdEdSave(true); tdCalMenu(id) }
function tdEdSave(keepOpen) {
  const e = TD.ed, v = id => { const n = document.getElementById(id); return n ? n.value : '' };
  const title = v('edt').trim(); if (!title) { toast('Give the task a title'); document.getElementById('edt').focus(); return false }
  const pend = document.getElementById('edsubin'); if (pend && pend.value.trim()) tdEdSubAdd();
  const t = e._new ? e : tdFind(e.id); if (!t) return false;
  t.title = title; t.notes = v('edn').trim(); t.due = v('edd') || null; t.time = t.due ? (v('edtm') || null) : null;
  t.dur = +v('edu') || (t.time ? TD.cfg.dur || 60 : null); t.remind = v('edr') === '' ? null : +v('edr'); t.pri = +v('edp') || 2;
  t.tags = [...new Set(v('edtg').split(/[,\s]+/).map(x => x.replace(/^#/, '').replace(/[^\p{L}\p{N}_-]/gu, '')).filter(Boolean))];   // letters / digits / _ - only (tags end up in inline handlers)
  t.subs = e.subs;
  const ty = v('edrt');
  if (!ty || !t.due) t.rec = null; else {
    const days = [...document.querySelectorAll('#edrec .days button.on')].map(b => +b.dataset.d);
    t.rec = { type: ty, every: ty === 'weekdays' ? 1 : Math.max(1, +v('edev') || 1), days: ty === 'weekly' ? (days.length ? days : [CalSync.parseLocal(t.due).getDay()]) : [], until: v('edun') || undefined };
    if (!t.rec.until) delete t.rec.until;
  }
  const uOn = document.getElementById('edurg').classList.contains('on'), iOn = document.getElementById('edimp').classList.contains('on');
  const au = tdIsUrg({ ...t, urg: undefined }), ai = tdIsImp({ ...t, imp: undefined });
  if (uOn !== au) t.urg = uOn; else delete t.urg; if (iOn !== ai) t.imp = iOn; else delete t.imp;
  delete t._new; delete t.autoUrg; delete t.autoImp;
  const isNew = !TD.tasks.includes(t); tdCloseSheet(true); TD.ed = keepOpen ? t : null;
  tdCommit(t, isNew); return true;
}

/* ---------- 8. Settings panel ---------- */
function tdSettings() { TD.showSet = !TD.showSet; const g = document.querySelector('.tdgear'); if (g) { g.classList.toggle('on', TD.showSet); g.setAttribute('aria-expanded', TD.showSet) } tdRedraw() }
function tdSettingsHtml() {
  if (!TD.showSet) return '';
  const c = TD.cfg;
  const opt = (arr, cur) => arr.map(([v, l]) => `<option value="${v == null ? '' : v}" ${String(v == null ? '' : v) === String(cur == null ? '' : cur) ? 'selected' : ''}>${l}</option>`).join('');
  const notif = 'Notification' in window ? Notification.permission : 'unsupported';
  return `<div class="card tdsetp">
<div class="tdg2"><label class="tdl">Default duration<select onchange="tdSetCfg('dur',this.value)">${opt([30, 45, 60, 90, 120].map(m => [m, tdDurS(m)]), c.dur)}</select></label><label class="tdl">Default reminder<select onchange="tdSetCfg('remind',this.value)">${opt(TD_REM, c.remind)}</select></label></div>
${notif === 'default' ? '<div class="row tdsb"><button class="b" onclick="tdAskNotif()">🔔 Enable alerts</button></div>' : ''}</div>`;
}
async function tdAskNotif() { try { await Notification.requestPermission() } catch (e) { } tdRedraw() }

/* ---------- 9. Reminders, home card, backup hooks ---------- */
let tdBooted = false, tdTimer = 0;
function tdBoot() {
  if (!tdBooted) { tdBooted = true; tdTimer = setInterval(tdTick, 30000) }
  if (!TD.synced && TD.cfg.auto && CalSync.hasPlugin()) { TD.synced = true; setTimeout(tdSyncAll, 1500) }                 // roll recurring events forward
}
/* in-app alert while the app is open (the calendar's own alerts cover the rest) */
function tdTick() {
  if (typeof me === 'undefined' || !me) return; tdLoad();
  let fired; try { fired = JSON.parse(localStorage.getItem('rq_todo_fired') || '[]') } catch (e) { fired = [] }
  const now = Date.now(); let changed = false;
  TD.tasks.forEach(t => {
    if (t.done || !t.due || !t.time || t.remind == null) return;
    const start = tdLocal(t.due, t.time).getTime(), at = start - t.remind * 60000, key = t.id + '|' + t.due + '|' + t.time + '|' + t.remind;
    if (now >= at && now < start + 5 * 60000 && !fired.includes(key)) {
      fired.push(key); changed = true;
      const m = t.remind ? 'in ' + (t.remind >= 60 ? (t.remind / 60) + ' h' : t.remind + ' min') : 'now';
      if (typeof toast === 'function') toast('⏰ ' + t.title + ' · ' + m);
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification(t.title, { body: 'Starts ' + m + ' · ' + tdFmtT(t.time), tag: key }) } catch (e) { }
      try { if (navigator.vibrate) navigator.vibrate(120) } catch (e) { }
    }
  });
  if (changed) { try { localStorage.setItem('rq_todo_fired', JSON.stringify(fired.slice(-200))) } catch (e) { } }
}
function tdCard() {
  const c = tdCounts();
  return `<button class="card tdhome" onclick="view='td';render()"><span class="tdhi">✅</span><div><b>To-Do</b><small>${c.today ? c.today + ' due today' : 'Nothing due today'}${c.over ? ' · <span class="tdbad">' + c.over + ' overdue</span>' : ''}${c.back ? ' · ' + c.back + ' in backlog' : ''}</small></div><i>›</i></button>`;
}
const tdExport = () => { tdLoad(); return { tasks: TD.tasks, cfg: TD.cfg } };
function tdImport(o) {
  if (!o || !Array.isArray(o.tasks)) return; tdLoad();
  TD.tasks = o.tasks.map(t => ({ ...tdBlank(), ...t, cal: null })); if (o.cfg) Object.assign(TD.cfg, o.cfg, { auto: false }); tdSave();        // events from another device are not ours
}
if (typeof module !== 'undefined' && module.exports) module.exports = { tdParse, TD, tdBlank, tdFromParsed };
