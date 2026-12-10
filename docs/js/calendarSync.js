/* ==========================================================================
   calendarSync.js: puts To-Do tasks on the phone's real calendar.

     Native app (Capacitor)  →  @ebarooni/capacitor-calendar: create / modify / delete real events
     Browser / PWA           →  RFC-5545 .ics file (opens Apple / Google Calendar) + Google Calendar link

   No dependency on the To-Do UI: everything takes plain task objects:
     { id, title, notes, due:'YYYY-MM-DD', time:'HH:MM'|null, dur:minutes, pri:1-4, tags:[], subs:[{t,d}],
       rec:{type:'daily'|'weekdays'|'weekly'|'monthly', every:1, days:[0-6], until:'YYYY-MM-DD'}|null,
       remind:minutes-before|null, done:boolean, updated:ms, cal:{ids:[], hash, at}|null }
   Loaded before todo.js and app.js (script order: config → workarea → calendarSync → todo → app).
   ========================================================================== */

const CalSync = (() => {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const PRI = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Urgent' };
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function parseLocal(date, time) {                                   // 'YYYY-MM-DD' + 'HH:MM' → local Date
    const [y, m, d] = date.split('-').map(Number), [h, mi] = (time || '00:00').split(':').map(Number);
    return new Date(y, m - 1, d, h || 0, mi || 0, 0, 0);
  }
  const addDays = (date, n) => { const d = parseLocal(date); d.setDate(d.getDate() + n); return ymd(d) };

  /* ---------- what a task occupies on the calendar ---------- */
  function span(t) {
    if (!t || !t.due) return null;
    if (t.time) { const s = parseLocal(t.due, t.time); return { start: s, end: new Date(s.getTime() + (t.dur || 60) * 60000), allDay: false } }
    const s = parseLocal(t.due), e = new Date(s); e.setDate(e.getDate() + 1);
    return { start: s, end: e, allDay: true };
  }
  /* a task can be projected when it is open, has a date, and either a time or the "all-day" option is on */
  const canSchedule = (t, cfg) => !!(t && !t.done && t.due && (t.time || (cfg && cfg.allDay)));

  function description(t) {
    const out = [];
    if (t.notes) out.push(t.notes);
    if (t.subs && t.subs.length) { out.push(''); out.push('Checklist:'); t.subs.forEach(s => out.push((s.d ? '☑ ' : '☐ ') + s.t)) }
    const meta = [];
    if (t.pri) meta.push('Priority: ' + PRI[t.pri]);
    if (t.tags && t.tags.length) meta.push(t.tags.map(x => '#' + x).join(' '));
    if (meta.length) { out.push(''); out.push(meta.join(' · ')) }
    out.push(''); out.push('Created in Reviewer Quiz');
    return out.join('\n').trim();
  }

  /* ---------- recurrence ---------- */
  function rrule(t) {
    const r = t.rec; if (!r) return '';
    const n = Math.max(1, r.every || 1); let s;
    if (r.type === 'daily') s = 'FREQ=DAILY' + (n > 1 ? ';INTERVAL=' + n : '');
    else if (r.type === 'weekdays') s = 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
    else if (r.type === 'weekly') {
      const days = (r.days && r.days.length ? r.days : [t.due ? parseLocal(t.due).getDay() : 1]).slice().sort((a, b) => a - b);
      s = 'FREQ=WEEKLY' + (n > 1 ? ';INTERVAL=' + n : '') + ';BYDAY=' + days.map(d => DAYS[d]).join(',');
    } else if (r.type === 'monthly') s = 'FREQ=MONTHLY' + (n > 1 ? ';INTERVAL=' + n : '');
    else return '';
    if (r.until) { const u = parseLocal(r.until, '23:59'); s += t.time ? ';UNTIL=' + icsUTC(u) : ';UNTIL=' + icsDate(parseLocal(r.until)) }
    return s;
  }
  function nextAfter(r, date) {                                       // next occurrence date strictly after `date`
    if (!r) return null; const n = Math.max(1, r.every || 1), d = parseLocal(date);
    if (r.type === 'daily') return addDays(date, n);
    if (r.type === 'weekdays') { let x = addDays(date, 1); while ([0, 6].includes(parseLocal(x).getDay())) x = addDays(x, 1); return x }
    if (r.type === 'weekly') {
      const days = (r.days && r.days.length ? r.days : [d.getDay()]).slice().sort((a, b) => a - b), wd = d.getDay();
      const later = days.find(x => x > wd); if (later !== undefined) return addDays(date, later - wd);        // later this week
      return addDays(date, (7 - wd) + 7 * (n - 1) + days[0]);                                                  // first listed day, n weeks on
    }
    if (r.type === 'monthly') { const day = d.getDate(), m = new Date(d.getFullYear(), d.getMonth() + n, 1), last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); m.setDate(Math.min(day, last)); return ymd(m) }
    return null;
  }
  /* the next `limit` occurrences from today onward (native calendars get one event per occurrence) */
  function occurrences(t, limit, horizonDays) {
    if (!t.due) return [];
    if (!t.rec) return [t.due];
    const out = [], today = ymd(new Date()), end = addDays(today, horizonDays || 60); let d = t.due, guard = 0;
    while (d && d <= end && out.length < limit && guard++ < 800) {
      if (t.rec.until && d > t.rec.until) break;
      if (d >= today) out.push(d);
      d = nextAfter(t.rec, d);
    }
    return out;
  }

  /* ---------- RFC-5545 helpers ---------- */
  const icsUTC = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  const icsDate = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const esc = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  /* lines are folded at 75 octets (UTF-8 aware); continuation lines start with one space */
  function fold(line) {
    const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
    const out = []; let cur = '', n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 75) { out.push(cur); cur = ' ' + ch; n = 1 + b } else { cur += ch; n += b } }
    out.push(cur); return out.join('\r\n');
  }
  const icsPriority = p => ({ 4: 1, 3: 3, 2: 5, 1: 9 }[p] || 0);
  function alarm(t, sp) {                                             // minutes-before → VALARM
    if (t.remind == null) return [];
    const m = Math.max(0, t.remind | 0); let trig;
    if (sp.allDay) { const v = 540 - m; trig = v >= 0 ? 'PT' + v + 'M' : '-PT' + (-v) + 'M' }                // all-day: relative to 09:00
    else trig = m === 0 ? 'PT0S' : (m % 1440 === 0 ? '-P' + (m / 1440) + 'D' : '-PT' + m + 'M');
    return ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(t.title), 'TRIGGER:' + trig, 'END:VALARM'];
  }
  function vevent(t, cfg) {
    const sp = span(t); if (!sp) return [];
    const L = ['BEGIN:VEVENT', 'UID:' + t.id + '@reviewer-quiz', 'DTSTAMP:' + icsUTC(new Date(t.updated || Date.now())),
      'LAST-MODIFIED:' + icsUTC(new Date(t.updated || Date.now())), 'SEQUENCE:' + Math.floor((t.updated || Date.now()) / 1000)];
    if (sp.allDay) { L.push('DTSTART;VALUE=DATE:' + icsDate(sp.start)); L.push('DTEND;VALUE=DATE:' + icsDate(sp.end)) }
    else { L.push('DTSTART:' + icsUTC(sp.start)); L.push('DTEND:' + icsUTC(sp.end)) }
    L.push('SUMMARY:' + esc(t.title));
    L.push('DESCRIPTION:' + esc(description(t)));
    const rr = rrule(t); if (rr) L.push('RRULE:' + rr);
    if (t.tags && t.tags.length) L.push('CATEGORIES:' + t.tags.map(esc).join(','));
    if (t.pri) L.push('PRIORITY:' + icsPriority(t.pri));
    L.push('STATUS:CONFIRMED', 'TRANSP:' + (sp.allDay ? 'TRANSPARENT' : 'OPAQUE'));
    alarm(t, sp).forEach(x => L.push(x));
    L.push('END:VEVENT');
    return L;
  }
  function ics(tasks, cfg) {
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Reviewer Quiz//To-Do//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Reviewer Quiz'];
    (tasks || []).forEach(t => { if (t && t.due && !t.done && (t.time || !cfg || cfg.allDay !== false)) vevent(t, cfg).forEach(x => L.push(x)) });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function googleUrl(t) {
    const sp = span(t); if (!sp) return '';
    const dates = sp.allDay ? icsDate(sp.start) + '/' + icsDate(sp.end) : icsUTC(sp.start) + '/' + icsUTC(sp.end);
    const q = ['action=TEMPLATE', 'text=' + encodeURIComponent(t.title), 'dates=' + dates, 'details=' + encodeURIComponent(description(t))];
    const rr = rrule(t); if (rr) q.push('recur=' + encodeURIComponent('RRULE:' + rr));
    try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) q.push('ctz=' + encodeURIComponent(z)) } catch (e) { }
    return 'https://calendar.google.com/calendar/render?' + q.join('&');
  }
  const isIOSWeb = () => !isNative() && (/iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  /* iOS Safari opens "Add to Calendar" for a data: .ics link; elsewhere the file goes through the app's share / download helper */
  async function download(tasks, name, cfg) {
    const text = ics(tasks, cfg), file = (name || 'tasks') + '.ics';
    if (isIOSWeb()) { const a = document.createElement('a'); a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); return }
    const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    if (typeof giveFile === 'function') return giveFile(blob, file, 'text/calendar', 'Add to calendar');
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- native device calendar (Capacitor) ---------- */
  const isNative = () => { const c = window.Capacitor; return !!(c && ((c.isNativePlatform && c.isNativePlatform()) || (c.getPlatform && ['android', 'ios'].includes(c.getPlatform())))) };
  let _plug, _granted = false;
  function plugin() {                                                 // works with or without a bundler
    if (_plug !== undefined) return _plug;
    const c = window.Capacitor; _plug = null;
    try { _plug = (c.Plugins && c.Plugins.CapacitorCalendar) || (c.registerPlugin ? c.registerPlugin('CapacitorCalendar') : null) } catch (e) { _plug = null }
    return _plug;
  }
  const hasPlugin = () => isNative() && !!plugin();
  const failed = r => /denied|restricted/i.test(JSON.stringify(r || {}));
  async function ensurePermission() {
    const P = plugin(); if (!P) throw new Error('The calendar plugin is not part of this build');
    if (_granted) return true;
    let r;
    if (P.requestFullCalendarAccess) r = await P.requestFullCalendarAccess();
    else if (P.requestAllPermissions) r = await P.requestAllPermissions();
    else if (P.requestPermission) r = await P.requestPermission({ scope: 'writeCalendar' });
    if (failed(r)) throw new Error('Calendar permission was denied. Enable it in the phone settings.');
    _granted = true; return true;
  }
  const hashOf = o => { const s = JSON.stringify(o); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h) };
  /* one payload per calendar occurrence (recurring tasks become the next ≤10 events; they are rolled forward on every sync) */
  function nativeEvents(t, cfg) {
    if (!canSchedule(t, cfg)) return [];
    return occurrences(t, 10, 60).map(date => {
      const sp = span({ ...t, due: date }), p = {
        title: t.title, description: description(t), startDate: sp.start.getTime(), endDate: sp.end.getTime(), isAllDay: sp.allDay
      };
      if (t.remind != null) p.alerts = [Math.max(0, t.remind | 0)];
      return p;
    });
  }
  async function createOne(P, p) {
    let r;
    try { r = await P.createEvent(p) }
    catch (e) {                                                       // some versions want an explicit calendar
      if (!P.getDefaultCalendar) throw e;
      const d = await P.getDefaultCalendar(), c = d && (d.id || (d.result && d.result.id) || d.result);
      if (!c) throw e; r = await P.createEvent({ ...p, calendarId: c });
    }
    const id = typeof r === 'string' ? r : r && (r.id || r.eventId || (r.result && (r.result.id || r.result)));
    if (!id) throw new Error('The calendar did not return an event id');
    return String(id);
  }
  async function deleteIds(P, ids) {
    if (!ids || !ids.length) return;
    if (P.deleteEventsById) return P.deleteEventsById({ ids });
    if (P.deleteEvent) for (const id of ids) await P.deleteEvent({ id });
  }
  /* Create / update / remove the task's events. Returns the new {ids,hash,at} (or null when nothing should be on the calendar).
     The stored ids are what prevents duplicates: an unchanged task is skipped, a changed single event is modified in place. */
  async function upsert(t, cfg) {
    const P = plugin(); if (!isNative() || !P) throw new Error('Phone calendar sync is only available in the Android / iOS app');
    const evs = nativeEvents(t, cfg), old = t.cal && t.cal.ids ? t.cal.ids : [];
    if (!evs.length) { if (old.length) { await ensurePermission(); await deleteIds(P, old) } return null }
    const hash = hashOf(evs);
    if (t.cal && t.cal.hash === hash && old.length === evs.length) return t.cal;                       // nothing changed
    await ensurePermission();
    if (old.length === 1 && evs.length === 1 && P.modifyEvent) {
      try { await P.modifyEvent({ id: old[0], ...evs[0] }); return { ids: old, hash, at: Date.now() } } catch (e) { /* fall through: replace it */ }
    }
    if (old.length) { try { await deleteIds(P, old) } catch (e) { } }
    const ids = [];
    try { for (const p of evs) ids.push(await createOne(P, p)) }
    catch (e) { try { await deleteIds(P, ids) } catch (x) { } throw e }                                // roll back a half-created series
    return { ids, hash, at: Date.now() };
  }
  async function remove(t) {
    const old = t.cal && t.cal.ids ? t.cal.ids : []; if (!old.length) return null;
    const P = plugin(); if (!isNative() || !P) return null;
    await ensurePermission(); await deleteIds(P, old); return null;
  }

  const api = { isNative, hasPlugin, ensurePermission, upsert, remove, canSchedule, span, description, rrule, nextAfter, occurrences, ics, download, googleUrl, fold, esc, parseLocal, ymd, addDays, nativeEvents, PRI };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();
