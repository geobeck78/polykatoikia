'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => (Number(n) || 0).toLocaleString('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur = n => fmt(n) + ' €';
const r2 = x => Math.round((x + 1e-9) * 100) / 100;
const round10 = x => Math.round(x * 10 + 1e-9) / 10;
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dmy = iso => { if (!iso) return '—'; const [y, m, d] = String(iso).slice(0, 10).split('-'); return d + '/' + m + '/' + y; };
const tm = ts => new Date(ts).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hour12: false });
const dayLabel = ts => { const d = new Date(ts), t = new Date(); const k = x => x.toDateString(); const y = new Date(t); y.setDate(t.getDate() - 1); return k(d) === k(t) ? 'Σήμερα' : k(d) === k(y) ? 'Χθες' : d.toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long' }); };
const ago = ts => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'τώρα'; if (m < 60) return m + ' λ'; const h = Math.round(m / 60); if (h < 24) return h + ' ω'; const d = Math.round(h / 24); return d + ' ημ'; };
const clean = o => JSON.parse(JSON.stringify(o));
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const mills = n => (Number(n) || 0).toLocaleString('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- state ---------- */
const S = {
  db: null, user: null, uid: null, isAdmin: false, name: '',
  view: 'home', sel: { period: null }, online: false,
  building: null, heat: null,
  apts: [], periods: [], drafts: [], payments: [], ledger: [], chat: [], faults: [], fstatus: {}, fcomments: [],
  proposals: [], offers: [], polls: [], ballots: [], ann: [], notices: [], minutes: [], docs: [], contacts: [], tasks: [], fuel: [], reqs: [],
  ready: {}
};

/* ---------- expense categories (as on the printed statement) ---------- */
const CATS = [
  { k: 'common', t: 'Κοινόχρηστα', m: 'common', hint: 'ΔΕΗ, καθαριότητα, είδη καθαρισμού, νερό' },
  { k: 'lift', t: 'Ανελκυστήρας', m: 'lift', hint: 'συντήρηση, ασφάλιση, επισκευές' },
  { k: 'heat', t: 'Θέρμανση', m: 'heat', hint: 'πετρέλαιο ή αέριο' },
  { k: 'reserve', t: 'Αποθεματικό', m: 'common', hint: 'δόση αποθεματικού, με βάση τα χιλιοστά κοινοχρήστων' },
  { k: 'special', t: 'Ειδικές δαπάνες', m: 'special', hint: 'συντήρηση καυστήρα, έκτακτα' },
  { k: 'owner', t: 'Δαπάνες ιδιοκτητών', m: 'owner', hint: 'επιβαρύνουν τον ιδιοκτήτη' },
  { k: 'equal', t: 'Ισόποσα ενοίκων', m: null, hint: 'ίσο ποσό σε κάθε διαμέρισμα' },
  { k: 'equalO', t: 'Ισόποσα ιδιοκτητών', m: null, hint: 'ίσο ποσό στον ιδιοκτήτη' }
];
const catName = k => (CATS.find(c => c.k === k) || {}).t || k;

/* ---------- allocation (largest remainder, to the cent) ---------- */
function allocEq(total, n, ids, extraIds) { // ισόποσα: τα περισσεύματα λεπτά πάνε πρώτα στα διαμερίσματα που ορίζει ο διαχειριστής
  const cents = Math.round(total * 100), base = Math.floor(cents / (n || 1)), out = ids.map(() => base);
  let rem = n ? cents - base * n : 0; const pref = (extraIds || []).map(id => ids.indexOf(id)).filter(i => i >= 0);
  [...pref, ...ids.map((_, i) => i).filter(i => !pref.includes(i))].slice(0, rem).forEach(i => out[i]++);
  return out.map(c => c / 100);
}
function alloc(total, w) {
  const sum = w.reduce((a, b) => a + b, 0);
  if (!sum || !total) return w.map(() => 0);
  const cents = Math.round(total * 100);
  const raw = w.map(x => cents * x / sum), fl = raw.map(Math.floor);
  let rem = cents - fl.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; k < rem; k++) fl[order[k][1]]++;
  return fl.map(c => c / 100);
}

function calc(p, apts) {
  const ex = (p && p.excl) || []; if (ex.length) apts = apts.filter(a => !ex.includes(a.id)); // διαμερίσματα που δεν συμμετέχουν στην περίοδο
  const items = (p && p.items) || [];
  const sums = { common: 0, reserve: 0, lift: 0, heat: 0, special: 0, owner: 0, equal: 0, equalO: 0 };
  items.forEach(i => { if (i.cat in sums) sums[i.cat] += Number(i.amount) || 0; });
  const M = k => apts.map(a => +((a.mills || {})[k]) || 0);
  const hours = (p && p.hours) || {};
  const fixedPct = (p && p.fixedPct != null) ? +p.fixedPct : 0;
  const common0 = alloc(sums.common, M('common')), reserve = alloc(sums.reserve, M('common')), common = common0.map((x, i) => r2(x + reserve[i])), // το αποθεματικό μπαίνει στη στήλη «Κοινόχρηστα», με βάση τα χιλιοστά
     lift = alloc(sums.lift, M('lift'));
  const special = alloc(sums.special, M('special')), owner = alloc(sums.owner, M('owner'));
  const hw = apts.map((a, i) => (+hours[a.id] || 0) * M('heat')[i]);
  let heat;
  if (hw.some(x => x > 0)) {
    const f = alloc(sums.heat * fixedPct / 100, M('heat')), v = alloc(sums.heat * (100 - fixedPct) / 100, hw);
    heat = f.map((x, i) => r2(x + v[i]));
  } else heat = alloc(sums.heat, M('heat'));
  const ids = apts.map(a => a.id), eq = allocEq(sums.equal, apts.length, ids, p && p.eqExtra), eqO = allocEq(sums.equalO, apts.length, ids, p && p.eqExtra);
  const rows = apts.map((a, i) => {
    const parts = { reserve: reserve[i], common: common[i], lift: lift[i], heat: heat[i], special: special[i], owner: owner[i], equal: eq[i], equalO: eqO[i] };
    const t = r2(parts.common + parts.lift + parts.heat + parts.special + parts.equal);
    const o = r2(parts.owner + parts.equalO);
    const tR = round10(t), oR = round10(o);
    return { apt: a, parts, hours: +hours[a.id] || 0, tenant: t, ownerAmt: o, tenantR: tR, ownerR: oR, due: r2(tR + oR) };
  });
  const sum = f => r2(rows.reduce((s, r) => s + f(r), 0));
  const tot = {
    sums, parts: {}, tenantR: sum(r => r.tenantR), ownerR: sum(r => r.ownerR), due: sum(r => r.due),
    total: r2(Object.values(sums).reduce((a, b) => a + b, 0)),
    hours: sum(r => r.hours)
  };
  Object.keys(sums).forEach(k => tot.parts[k] = sum(r => r.parts[k]));
  return { rows, tot };
}

/* ---------- money state ---------- */
const allPeriods = () => [...S.periods, ...(S.drafts || [])];
const seasonOf = d => { const y = +String(d || todayISO()).slice(0, 4), m = +String(d || todayISO()).slice(5, 7); return m >= 7 ? y + '–' + (y + 1) : (y - 1) + '–' + y; };
const advSeason = x => x.season || seasonOf(x.date);
const periodSeason = p => p.season || seasonOf(p.date);
function advApplied(aptId, p) { // προκαταβολές της ίδιας χειμερινής περιόδου, για περίοδο με εκκαθάριση θέρμανσης
  if (!p || !p.settle) return 0;
  const ss = periodSeason(p);
  return r2(S.payments.filter(x => x.aptId === aptId && x.periodId === 'adv' && advSeason(x) === ss).reduce((s, x) => s + (+x.amount || 0), 0));
}
const advTotalFor = p => r2(S.apts.reduce((s, x) => s + advApplied(x.id, p), 0));
const collectedFor = p => r2(S.payments.filter(x => x.periodId === p.id).reduce((s, x) => s + (+x.amount || 0), 0) + advTotalFor(p));
const finalAmt = (r, p) => r2(r.due - advApplied(r.apt.id, p)); // θετικό: πληρωμή, αρνητικό: επιστροφή
const finTxt = d => d < -0.004 ? 'Επιστροφή ' + fmt(-d) : fmt(d);
const paidFor = (aptId, periodId) => r2(S.payments.filter(x => x.aptId === aptId && x.periodId === periodId).reduce((s, x) => s + (+x.amount || 0), 0) + advApplied(aptId, allPeriods().find(x => x.id === periodId)));
const paidAll = aptId => r2(S.payments.filter(x => x.aptId === aptId).reduce((s, x) => s + (+x.amount || 0), 0));
function aptBalance(a) { // positive = owes
  let due = +a.opening || 0;
  S.periods.forEach(p => { const r = calc(p, S.apts).rows.find(r => r.apt.id === a.id); if (r) due += r.due; });
  return r2(due - paidAll(a.id));
}
const sortedPeriods = () => [...S.periods].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const mineApts = () => S.isAdmin ? [] : S.apts.filter(a => a.id === S.myApt);
const aptById = id => S.apts.find(a => a.id === id);
const aptTitle = a => a ? a.label + ' · ' + (a.owner || '') : '—';

/* ---------- heating clock ---------- */
const hm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
function heatOnAt(cfg, d) {
  if (!cfg) return false;
  const iso = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  if (cfg.start && cfg.end && (iso < cfg.start || iso > cfg.end)) return false;
  const mins = d.getHours() * 60 + d.getMinutes(), dow = d.getDay();
  const prev = (dow + 6) % 7;
  return (cfg.slots || []).some(s => {
    const a = hm(s.from), b = hm(s.to), days = s.days || [0, 1, 2, 3, 4, 5, 6];
    if (a <= b) return days.includes(dow) && mins >= a && mins < b;
    return (days.includes(dow) && mins >= a) || (days.includes(prev) && mins < b);
  });
}
function heatStatus(cfg, now = new Date()) {
  const on = heatOnAt(cfg, now);
  let next = null;
  for (let i = 1; i <= 7 * 24 * 60; i++) {
    const t = new Date(now.getTime() + i * 60000);
    if (heatOnAt(cfg, t) !== on) { next = { at: t, min: i }; break; }
  }
  const iso = todayISO();
  const inSeason = !(cfg && cfg.start && cfg.end) || (iso >= cfg.start && iso <= cfg.end);
  return { on, next, inSeason };
}
const durLabel = m => { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60; return (d ? d + ' ημ ' : '') + (h ? h + ' ω ' : '') + (mm || (!d && !h) ? mm + ' λ' : ''); };

/* ---------- exports ---------- */
const csvNum = n => (Number(n) || 0).toFixed(2).replace('.', ',');
const csvTxt = s => { s = String(s ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function csvStatement(p, res) {
  const H = ['Α/Α', 'Διαμέρισμα', 'Ονοματεπώνυμο', 'Κοινόχρηστα χιλ.', 'Κοινόχρηστα €', 'Ανελκυστήρας χιλ.', 'Ανελκυστήρας €', 'Θέρμανση χιλ.', 'Ώρες', 'Θέρμανση €', 'Ειδικές χιλ.', 'Ειδικές €', 'Δαπ. ιδιοκτ. χιλ.', 'Δαπ. ιδιοκτ. €', 'Ισόποσα ενοίκου', 'Ισόποσα ιδιοκτ.', 'Σύνολο ενοίκου', 'Σύνολο ιδιοκτήτη', 'Πληρωτέο'].concat(p.settle ? ['Προκαταβολή θέρμανσης', 'Τελικό ποσό (αρνητικό = επιστροφή)'] : []);
  const L = [H.join(';')];
  res.rows.forEach((r, i) => { const m = r.apt.mills || {}, q = r.parts; L.push([i + 1, r.apt.label, r.apt.owner, csvNum(m.common), csvNum(q.common), csvNum(m.lift), csvNum(q.lift), csvNum(m.heat), r.hours, csvNum(q.heat), csvNum(m.special), csvNum(q.special), csvNum(m.owner), csvNum(q.owner), csvNum(q.equal), csvNum(q.equalO), csvNum(r.tenantR), csvNum(r.ownerR), csvNum(r.due)].concat(p.settle ? [csvNum(advApplied(r.apt.id, p)), csvNum(finalAmt(r, p))] : []).map(csvTxt).join(';')); });
  const t = res.tot;
  L.push(['', '', 'ΓΕΝΙΚΑ ΣΥΝΟΛΑ', '', csvNum(t.parts.common), '', csvNum(t.parts.lift), '', t.hours, csvNum(t.parts.heat), '', csvNum(t.parts.special), '', csvNum(t.parts.owner), csvNum(t.parts.equal), csvNum(t.parts.equalO), csvNum(t.tenantR), csvNum(t.ownerR), csvNum(t.due)].concat(p.settle ? [csvNum(r2(res.rows.reduce((s, r) => s + advApplied(r.apt.id, p), 0))), csvNum(r2(res.rows.reduce((s, r) => s + finalAmt(r, p), 0)))] : []).join(';'));
  return '﻿' + L.join('\r\n');
}
function csvLedger(rows) {
  const L = ['Ημερομηνία;Είδος;Κατηγορία;Περιγραφή;Ποσό'];
  rows.forEach(r => L.push([dmy(r.date), r.type === 'in' ? 'Έσοδο' : 'Έξοδο', r.cat, r.desc, csvNum(r.type === 'in' ? r.amount : -r.amount)].map(csvTxt).join(';')));
  return '﻿' + L.join('\r\n');
}
function printableHTML(p, res, B, withSlips) {
  const items = (p.items || []);
  const itemRows = CATS.map(c => { const it = items.filter(i => i.cat === c.k); if (!it.length) return ''; return `<tr class="h"><td colspan="2">${esc(c.t)}</td></tr>` + it.map(i => `<tr><td>${esc(i.desc)}</td><td class="n">${fmt(i.amount)}</td></tr>`).join(''); }).join('');
  const rows = res.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.apt.label)}</td><td class="l">${esc(r.apt.owner)}</td><td class="n">${mills(r.apt.mills.common)}</td><td class="n">${fmt(r.parts.common)}</td><td class="n">${fmt(r.parts.lift)}</td><td class="n">${fmt(r.parts.heat)}</td><td class="n">${fmt(r.parts.special)}</td><td class="n">${fmt(r.parts.owner)}</td><td class="n">${fmt(r.parts.equal + r.parts.equalO)}</td><td class="n">${fmt(r.tenantR)}</td><td class="n">${fmt(r.ownerR)}</td><td class="n b">${fmt(r.due)}</td>${p.settle ? `<td class="n">${fmt(advApplied(r.apt.id, p))}</td><td class="n b">${finTxt(finalAmt(r, p))}</td>` : ''}</tr>`).join('');
  const t = res.tot;
  const slips = withSlips ? `<div class="pb"></div><h2>Ειδοποιητήρια πληρωμής</h2><div class="slips">` + res.rows.map(r => `<div class="slip"><b>${esc(r.apt.label)} · ${esc(r.apt.owner)}</b><div class="s">${esc(p.label)}</div><table>${CATS.filter(c => r.parts[c.k]).map(c => `<tr><td>${esc(c.t)}</td><td class="n">${fmt(r.parts[c.k])}</td></tr>`).join('')}<tr><td>Στρογγυλοποίηση</td><td class="n">${fmt(r.due - r2(Object.values(r.parts).reduce((a, b) => a + b, 0)))}</td></tr>${p.settle ? `<tr><td>Πληρωτέο περιόδου</td><td class="n">${fmt(r.due)}</td></tr><tr><td>Προκαταβολή θέρμανσης</td><td class="n">− ${fmt(advApplied(r.apt.id, p))}</td></tr><tr class="tt"><td>${finalAmt(r, p) < -0.004 ? 'Επιστροφή' : 'Τελικό πληρωτέο'}</td><td class="n">${fmt(Math.abs(finalAmt(r, p)))} €</td></tr>` : `<tr class="tt"><td>Πληρωτέο</td><td class="n">${fmt(r.due)} €</td></tr>`}</table><div class="s">Ένοικος ${fmt(r.tenantR)} € · Ιδιοκτήτης ${fmt(r.ownerR)} €${p.dueDate ? ' · Έως ' + dmy(p.dueDate) : ''}</div></div>`).join('') + `</div>` : '';
  return `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><title>Κοινόχρηστα ${esc(p.label)}</title><style>
@page{size:A4 landscape;margin:12mm}body{font:12px/1.35 Arial,sans-serif;color:#111;margin:0}h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px}.hd{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px}.s{color:#555;font-size:11px}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:3px 5px;text-align:center}th{background:#eee;font-size:10px}.n{text-align:right;font-variant-numeric:tabular-nums}.l{text-align:left}.b{font-weight:700}.h td{background:#f2f2f2;font-weight:700;text-align:left}.two{display:grid;grid-template-columns:1fr 2fr;gap:14px;align-items:start}tfoot td{font-weight:700;background:#eee}.sig{margin-top:26px;text-align:right}
.slips{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.slip{border:1px solid #777;padding:8px;break-inside:avoid}.slip table td{border:0;border-bottom:1px dotted #aaa}.tt td{font-weight:700;border-top:2px solid #111}.pb{break-after:page}
</style></head><body><div class="hd"><div><h1>Συγκεντρωτική κατάσταση δαπανών</h1><div class="s">${esc(p.label)} · Ημερομηνία ${dmy(p.date)}${p.dueDate ? ' · Είσπραξη έως ' + dmy(p.dueDate) : ''}</div></div><div style="text-align:right"><b>${esc(B.name || '')}</b><div class="s">${esc(B.address || '')} · Κωδικός ${esc(B.code || '')}<br>Διαχειριστής: ${esc(B.manager || '')}</div></div></div>
<div class="two"><table><tr><th colspan="2">Δαπάνες περιόδου</th></tr>${itemRows}<tfoot><tr><td>Γενικό σύνολο</td><td class="n">${fmt(t.total)}</td></tr></tfoot></table>
<table><thead><tr><th>Α/Α</th><th>Διαμ.</th><th>Ονοματεπώνυμο</th><th>Χιλ.</th><th>Κοινόχρ.</th><th>Ανελκ.</th><th>Θέρμ.</th><th>Ειδικές</th><th>Δαπ. ιδ.</th><th>Ισόποσα</th><th>Σύνολο ενοίκου</th><th>Σύνολο ιδιοκτ.</th><th>Πληρωτέο</th>${p.settle ? '<th>Προκαταβολή θέρμανσης</th><th>Τελικό ποσό</th>' : ''}</tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="3">Γενικά σύνολα</td><td class="n">1000,00</td><td class="n">${fmt(t.parts.common)}</td><td class="n">${fmt(t.parts.lift)}</td><td class="n">${fmt(t.parts.heat)}</td><td class="n">${fmt(t.parts.special)}</td><td class="n">${fmt(t.parts.owner)}</td><td class="n">${fmt(t.parts.equal + t.parts.equalO)}</td><td class="n">${fmt(t.tenantR)}</td><td class="n">${fmt(t.ownerR)}</td><td class="n">${fmt(t.due)}</td>${p.settle ? `<td class="n">${fmt(res.rows.reduce((s, r) => s + advApplied(r.apt.id, p), 0))}</td><td class="n">${finTxt(res.rows.reduce((s, r) => s + finalAmt(r, p), 0))}</td>` : ''}</tr></tfoot></table></div>
${B.payInfo ? `<p class="s"><b>Τρόπος πληρωμής:</b> ${esc(B.payInfo)}</p>` : ''}<div class="sig">Ο Διαχειριστής<br><br>${esc(B.manager || '')}</div><p class="s" style="margin-top:14px;border-top:1px solid #aaa;padding-top:4px">Βοηθητικό εργαλείο ενημέρωσης και οργάνωσης. Δεν αντικαθιστά την εταιρεία ή το πρόσωπο που είναι υπεύθυνο για την έκδοση των κοινοχρήστων· τα ποσά πρέπει να ελέγχονται πριν την ισχύ τους.</p>${slips}</body></html>`;
}

/* ---------- seed (the statement in the photo) ---------- */
const SEED = {
  building: { name: 'Πολυκατοικία Σπ. Καραμπίνα 13', address: 'ΣΠ. ΚΑΡΑΜΠΙΝΑ 13', area: 'ΑΡΤΑ', code: '469', manager: 'ΜΠΕΚΡΗΣ ΓΙΩΡΓΟΣ', openingBalance: 0, payInfo: '' },
  apts: [
    ['is1', 'ΙΣ1', 'ΚΑΡΑΝΙΚΑΣ', 'Ισόγειο', 35, 0, 0], ['is2', 'ΙΣ2', 'ΚΑΡΑΝΙΚΑΣ', 'Ισόγειο', 35, 0, 0],
    ['i3', 'Ι3', 'ΜΠΕΛΛΟΣ', 'Ισόγειο', 90, 0, 95], ['is4', 'ΙΣ4', 'ΝΑΣΗΣ', 'Ισόγειο', 90, 0, 95],
    ['a1', 'Α1', 'ΒΛΑΡΑΣ', 'Α΄ όροφος', 90, 118, 96], ['a2', 'Α2', 'ΜΠΕΚΡΗΣ', 'Α΄ όροφος', 70, 96, 78], ['a3', 'Α3', 'ΓΙΑΝΝΟΥΛΗΣ', 'Α΄ όροφος', 90, 118, 96],
    ['b1', 'Β1', 'ΚΛΩΝΑΡΗΣ', 'Β΄ όροφος', 90, 119, 96], ['b2', 'Β2', 'ΠΑΠΑΝΙΚΟΛΑΟΥ', 'Β΄ όροφος', 70, 96, 78], ['b3', 'Β3', 'ΓΚΟΡΟΣ', 'Β΄ όροφος', 90, 119, 96],
    ['g1', 'Γ1', 'ΑΓΓΕΛΗΣ ΙΩΑΝΝ.', 'Γ΄ όροφος', 90, 119, 96], ['g2', 'Γ2', 'ENGELKE', 'Γ΄ όροφος', 70, 96, 78], ['g3', 'Γ3', 'ΚΑΡΑΝΙΚΑΣ', 'Γ΄ όροφος', 90, 119, 96]
  ].map(([id, label, owner, floor, c, l, h], i) => ({ id, label, owner, tenant: '', floor, order: i + 1, opening: 0, uids: [], mills: { common: c, lift: l, heat: h, special: h, owner: h } })),
  period: {
    id: 'p_2026_09', label: 'Σεπτέμβριος–Οκτώβριος 2026', date: '2026-10-27', dueDate: '', fixedPct: 0,
    items: [
      { cat: 'common', desc: 'ΔΕΗ', amount: 118.63 }, { cat: 'common', desc: 'Καθαρίστρια', amount: 60 }, { cat: 'common', desc: 'Είδη καθαρισμού', amount: 3.27 },
      { cat: 'lift', desc: 'Συντήρηση', amount: 80 }, { cat: 'special', desc: 'Συντήρηση καυστήρα', amount: 100 },
      { cat: 'equal', desc: 'Έκδοση λογαριασμών', amount: 12 }, { cat: 'owner', desc: 'Πόρτα (τζάμι)', amount: 95 }
    ]
  },
  heat: { start: '2026-11-01', end: '2027-04-15', fixedPct: 0, tank: { capacity: 3000, level: 0, at: 0 },
    slots: [{ label: 'Πρωί', from: '06:30', to: '09:30', days: [0, 1, 2, 3, 4, 5, 6] }, { label: 'Απόγευμα', from: '17:00', to: '23:00', days: [0, 1, 2, 3, 4, 5, 6] }] },
  tasks: [
    { title: 'Ετήσια συντήρηση καυστήρα', every: 12, last: '', note: 'Πριν την έναρξη της θέρμανσης' },
    { title: 'Συντήρηση ανελκυστήρα', every: 1, last: '', note: 'Μηνιαία επίσκεψη τεχνικού' },
    { title: 'Έλεγχος πυροσβεστήρων', every: 12, last: '', note: '' },
    { title: 'Καθαρισμός ταράτσας και υδρορροών', every: 6, last: '', note: 'Πριν τον χειμώνα' },
    { title: 'Καθαρισμός δεξαμενής πετρελαίου', every: 24, last: '', note: '' }
  ]
};

/* ---------- αποθεματικό ---------- */
const resCfg = () => (S.building && S.building.reserve) || {};
function reserveState() {
  const cfg = resCfg(), target = +cfg.target || 0, rows = [];
  let charged = 0, collected = 0; const byApt = {};
  [...S.periods].sort((a, b) => (a.date || '').localeCompare(b.date || '')).forEach(p => {
    const res = calc(p, S.apts), amt = res.tot.sums.reserve || 0; if (!amt) return;
    let col = 0;
    res.rows.forEach(r => { const rv = r.parts.reserve || 0; if (!rv) return; byApt[r.apt.id] = r2((byApt[r.apt.id] || 0) + rv); const fa = finalAmt(r, p), pd = paidFor(r.apt.id, p.id), ratio = r.due > 0 ? Math.max(0, Math.min(1, pd / r.due)) : 1; col += rv * ratio; });
    charged = r2(charged + amt); collected = r2(collected + col); rows.push({ p, amt, cum: charged, col: r2(col) });
  });
  const used = r2(S.ledger.filter(x => x.res && x.type === 'out').reduce((s, x) => s + (+x.amount || 0), 0));
  const bal = r2(charged - used), left = Math.max(0, r2(target - bal)), inst = +cfg.installment || 0;
  return { cfg, target, rows, charged, collected, used, bal, left, inst, byApt, periodsLeft: inst > 0 && left > 0 ? Math.ceil(left / inst) : 0, nextAmt: left > 0 ? (inst > 0 ? Math.min(inst, left) : left) : 0 };
}
