'use strict';
/* ---------- icons ---------- */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  bills: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  fault: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  vote: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  ann: '<path d="M3 11v3l11 5V6z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  heat: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  ledger: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><circle cx="16" cy="15" r="1.2"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  send: '<path d="m3 11 18-8-7 18-3-8z"/>',
  bid: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3"/><path d="M3 13h18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', check: '<path d="m5 12 5 5 9-10"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  pin: '<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const ic = (n, s) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${s ? ` style="width:${s}px;height:${s}px"` : ''}>${IC[n] || ''}</svg>`;

const NAV = [
  { id: 'home', t: 'Επισκόπηση', i: 'home', g: '' },
  { id: 'bills', t: 'Κοινόχρηστα', i: 'bills' },
  { id: 'chat', t: 'Chat πολυκατοικίας', i: 'chat', short: 'Chat' },
  { id: 'faults', t: 'Βλάβες', i: 'fault' },
  { id: 'polls', t: 'Ψηφοφορίες', i: 'vote' },
  { id: 'offers', t: 'Προσφορές & έργα', i: 'bid', short: 'Προσφορές' },
  { id: 'ann', t: 'Ανακοινώσεις', i: 'ann', short: 'Νέα' },
  { id: 'heat', t: 'Θέρμανση', i: 'heat', g: 'Πολυκατοικία' },
  { id: 'reserve', t: 'Αποθεματικό', i: 'pin' },
  { id: 'ledger', t: 'Ταμείο', i: 'ledger' },
  { id: 'minutes', t: 'Πρακτικά', i: 'book' },
  { id: 'docs', t: 'Κανονισμός & νόμοι', i: 'file', short: 'Έγγραφα' },
  { id: 'apts', t: 'Διαμερίσματα', i: 'building' },
  { id: 'maint', t: 'Συντήρηση & επαφές', i: 'cal', short: 'Συντήρηση' },
  { id: 'admin', t: 'Διαχείριση', i: 'cog', admin: true, g: 'Διαχειριστής' }
];

/* ---------- small components ---------- */
const head = (t, sub, act) => `<div class="top"><div class="grow"><h1>${esc(t)}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${act || ''}</div>`;
const kpi = (l, v, s, cls) => `<div class="card kpi"><span class="l">${esc(l)}</span><span class="v ${cls || ''}">${v}</span>${s ? `<span class="s">${s}</span>` : ''}</div>`;
const btn = (act, label, o = {}) => `<button class="btn ${o.cls || ''}" data-act="${act}"${o.id != null ? ` data-id="${esc(o.id)}"` : ''}${o.x ? ' ' + o.x : ''}>${o.i ? ic(o.i) : ''}${esc(label)}</button>`;
const empty = t => `<div class="empty">${t}</div>`;
const noBuilding = () => S.isAdmin ? onboard() : empty('Ο διαχειριστής δεν έχει ακόμη στήσει την πολυκατοικία.');
const onboard = () => `<div class="card stack" style="max-width:640px"><h2>Ξεκίνα με τα στοιχεία της πολυκατοικίας σου</h2><p class="muted" style="margin:0">Η εφαρμογή είναι άδεια. Με ένα πάτημα φορτώνονται τα 13 διαμερίσματα με ιδιοκτήτες και χιλιοστά, η κατάσταση Σεπτεμβρίου–Οκτωβρίου 2026 όπως ήταν στη φωτογραφία, ένα ωράριο θέρμανσης και μερικές προτεινόμενες εργασίες συντήρησης. Όλα αλλάζουν μετά.</p>${btn('seed', 'Φόρτωση στοιχείων Καραμπίνα 13', { cls: 'primary', i: 'building' })}</div>`;
const statusPill = (paid, due, dueDate) => {
  if (due <= 0.004) return '<span class="pill">—</span>';
  if (paid >= due - 0.004) return '<span class="pill ok">Εξοφλημένο</span>';
  if (paid > 0) return '<span class="pill warn">Μερική</span>';
  if (dueDate && dueDate < todayISO()) return '<span class="pill bad">Εκπρόθεσμο</span>';
  return '<span class="pill warn">Εκκρεμεί</span>';
};
const cash = () => r2((+(S.building || {}).openingBalance || 0) + S.ledger.reduce((s, x) => s + (x.type === 'in' ? 1 : -1) * (+x.amount || 0), 0));
const openFaults = () => S.faults.filter(f => (S.fstatus[f.id] || {}).status !== 'done').length;
const faultSt = f => (S.fstatus[f.id] || {}).status || 'new';
const ST = { new: ['Νέα', 'bad'], seen: ['Παρελήφθη', 'warn'], prog: ['Σε εξέλιξη', 'info'], done: ['Ολοκληρώθηκε', 'ok'] };
const myNotices = () => S.notices.filter(n => n.aptId === 'all' || mineApts().some(a => a.id === n.aptId) || S.isAdmin);

/* ---------- charts ---------- */
function barChart(list) {
  if (!list.length) return empty('Δεν υπάρχουν περίοδοι ακόμη.');
  const W = 560, H = 210, L = 46, Bt = 30, T = 10, mx0 = Math.max(...list.map(x => Math.max(x.due, x.paid)), 1);
  const step = Math.pow(10, Math.floor(Math.log10(mx0))), mx = Math.ceil(mx0 / step) * step;
  const bw = (W - L) / list.length, h = H - Bt - T;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Κοινόχρηστα και εισπράξεις ανά περίοδο">`;
  for (let i = 0; i <= 4; i++) { const y = T + h - h * i / 4; s += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${Math.round(mx * i / 4)}</text>`; }
  list.forEach((x, i) => {
    const cx = L + bw * i + bw / 2, w = Math.min(34, bw / 3), a = h * x.due / mx, b = h * x.paid / mx;
    s += `<rect x="${cx - w - 2}" y="${T + h - a}" width="${w}" height="${a}" rx="3" fill="var(--c1)"><title>${esc(x.label)}: ${fmt(x.due)} €</title></rect><rect x="${cx + 2}" y="${T + h - b}" width="${w}" height="${b}" rx="3" fill="var(--c2)"><title>Εισπράχθηκαν ${fmt(x.paid)} €</title></rect>`;
    const lb = x.label.length > 13 ? x.label.slice(0, 12) + '…' : x.label;
    s += `<text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(lb)}</text>`;
  });
  return s + '</svg><div class="legend"><span><i style="background:var(--c1)"></i>Πληρωτέο</span><span><i style="background:var(--c2)"></i>Εισπράχθηκε</span></div>';
}
function donut(tot) {
  const parts = CATS.map((c, i) => ({ t: c.t, v: tot.parts[c.k] || 0, c: 'var(--c' + (i + 1) + ')' })).filter(x => x.v > 0);
  const sum = parts.reduce((a, b) => a + b.v, 0);
  if (!sum) return empty('Δεν υπάρχουν δαπάνες.');
  const R = 52, C = 2 * Math.PI * R; let off = 0;
  const arcs = parts.map(p => { const len = C * p.v / sum; const e = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${p.c}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(p.t)} ${fmt(p.v)} €</title></circle>`; off += len; return e; }).join('');
  return `<div class="row" style="gap:18px;align-items:center"><svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Κατανομή δαπανών">${arcs}<text x="70" y="68" text-anchor="middle" font-size="11" fill="var(--muted)">Σύνολο</text><text x="70" y="84" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${fmt(sum)}</text></svg><div class="stack" style="gap:6px">${parts.map(p => `<div class="sm row" style="gap:8px;flex-wrap:nowrap"><i style="width:10px;height:10px;border-radius:3px;background:${p.c};flex:none"></i><span style="flex:1">${esc(p.t)}</span><b class="num">${fmt(p.v)} €</b></div>`).join('')}</div></div>`;
}

/* ---------- heating clock ---------- */
function polar(cx, cy, r, min) { const a = (min / 1440) * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
function arcPath(cx, cy, r, m0, m1) { const [x0, y0] = polar(cx, cy, r, m0), [x1, y1] = polar(cx, cy, r, m1); const large = (m1 - m0) > 720 ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
function clockSVG(cfg, now = new Date()) {
  const dow = now.getDay(), prev = (dow + 6) % 7, segs = [];
  ((cfg && cfg.slots) || []).forEach(s => {
    const a = hm(s.from), b = hm(s.to), days = s.days || [0, 1, 2, 3, 4, 5, 6];
    if (a <= b) { if (days.includes(dow) && b > a) segs.push([a, b]); }
    else { if (days.includes(dow)) segs.push([a, 1440]); if (days.includes(prev)) segs.push([0, b]); }
  });
  const m = now.getHours() * 60 + now.getMinutes(), [hx, hy] = polar(100, 100, 66, m);
  let s = `<svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Ρολόι θέρμανσης 24 ωρών"><circle cx="100" cy="100" r="78" fill="none" stroke="var(--hover)" stroke-width="16"/>`;
  segs.forEach(([a, b]) => { s += `<path d="${arcPath(100, 100, 78, a, Math.min(b, 1439.9))}" fill="none" stroke="var(--brass)" stroke-width="16" stroke-linecap="butt"/>`; });
  [0, 6, 12, 18].forEach(h => { const [x, y] = polar(100, 100, 94, h * 60); s += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--muted)">${pad(h)}</text>`; });
  for (let h = 0; h < 24; h++) { const [x0, y0] = polar(100, 100, 67, h * 60), [x1, y1] = polar(100, 100, 70, h * 60); s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--line)"/>`; }
  s += `<line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="100" r="4" fill="var(--ink)"/>`;
  return s + '</svg>';
}
function heatInner() {
  const cfg = S.heat, now = new Date(), st = heatStatus(cfg, now);
  const nxt = st.next ? `${st.on ? 'Σταματά' : 'Ξεκινά'} ${st.next.at.toLocaleDateString('el-GR', { weekday: 'long' })} στις ${tm(st.next.at)} (σε ${durLabel(st.next.min)})` : 'Δεν υπάρχει επόμενη αλλαγή στο ωράριο';
  const msg = !cfg ? 'Δεν έχει οριστεί ωράριο.' : !st.inSeason ? 'Εκτός περιόδου θέρμανσης' : st.on ? 'Η θέρμανση λειτουργεί τώρα' : 'Η θέρμανση είναι κλειστή τώρα';
  return `<div class="row" style="gap:16px;align-items:center;flex-wrap:nowrap">${clockSVG(cfg, now)}<div class="stack" style="gap:6px"><span class="pill ${st.on ? 'warn' : ''}" style="align-self:flex-start">${ic('heat', 14)} ${esc(msg)}</span><div class="sm muted">${esc(nxt)}</div><div class="num" style="font-family:var(--display);font-size:30px;font-weight:700">${tm(now)}</div></div></div>`;
}

/* ---------- HOME ---------- */
function viewHome() {
  const B = S.building; if (!B) return noBuilding();
  const ps = sortedPeriods(), cur = ps[0], mine = mineApts();
  let resCur = cur ? calc(cur, S.apts) : null;
  const collected = cur ? collectedFor(cur) : 0;
  const owed = r2(S.apts.reduce((s, a) => s + Math.max(0, aptBalance(a)), 0));
  const pend = '', link = '';
  const mineCards = mine.map(a => {
    const r = cur && resCur.rows.find(r => r.apt.id === a.id), paid = cur ? paidFor(a.id, cur.id) : 0, bal = aptBalance(a);
    return `<div class="card"><div class="row sp"><h3>Το διαμέρισμά μου · ${esc(a.label)}</h3>${statusPill(paid, r ? r.due : 0, cur && cur.dueDate)}</div><div class="grid g3" style="margin-top:10px"><div class="kpi"><span class="l">Πληρωτέο ${cur ? esc(cur.label) : ''}</span><span class="v">${eur(r ? r.due : 0)}</span></div><div class="kpi"><span class="l">Πληρώθηκε</span><span class="v">${eur(paid)}</span></div><div class="kpi"><span class="l">Συνολικό υπόλοιπο</span><span class="v" style="color:${bal > 0.004 ? 'var(--bad)' : 'var(--ok)'}">${eur(bal)}</span></div></div>${cur && cur.dueDate ? `<div class="sm muted" style="margin-top:6px">Προθεσμία είσπραξης: ${dmy(cur.dueDate)}</div>` : ''}${B.payInfo ? `<div class="sm" style="margin-top:6px"><b>Τρόπος πληρωμής:</b> ${esc(B.payInfo)}</div>` : ''}</div>`;
  }).join('');
  const pins = [...S.ann].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.ts - a.ts).slice(0, 3);
  const debtors = S.isAdmin ? S.apts.map(a => ({ a, b: aptBalance(a) })).filter(x => x.b > 0.004).sort((x, y) => y.b - x.b) : [];
  const chartData = [...ps].reverse().slice(-6).map(p => ({ label: p.label, due: calc(p, S.apts).tot.due, paid: collectedFor(p) }));
  return head(B.name, `${esc(B.address)}, ${esc(B.area || '')} · Κωδικός ${esc(B.code || '')} · Διαχειριστής ${esc(B.manager || '')}`) + `<div class="stack">${pend}${link}
  <div class="grid g4">${kpi('Ταμείο πολυκατοικίας', eur(cash()), 'Έσοδα μείον έξοδα')}${kpi('Τελευταία κατάσταση', eur(resCur ? resCur.tot.due : 0), cur ? esc(cur.label) : 'Καμία ακόμη')}${kpi('Εισπράχθηκε', cur && resCur.tot.due ? Math.round(100 * collected / resCur.tot.due) + '%' : '—', `${eur(collected)} από ${eur(resCur ? resCur.tot.due : 0)}`)}${kpi('Ανοιχτές βλάβες', openFaults(), openFaults() ? 'Δες την ενότητα Βλάβες' : 'Όλα εντάξει', openFaults() ? '' : '')}</div>
  ${mineCards ? `<div class="grid g2">${mineCards}</div>` : ''}
  <div class="grid g2"><div class="card"><h2>Θέρμανση τώρα</h2><div data-heat style="margin-top:8px">${heatInner()}</div></div>
  <div class="card"><div class="row sp"><h2>Ανακοινώσεις</h2>${btn('nav', 'Όλες', { id: 'ann', cls: 's ghost' })}</div>${pins.length ? pins.map(annItem).join('') : empty('Καμία ανακοίνωση.')}</div></div>
  <div class="grid g2"><div class="card"><h2>Κοινόχρηστα ανά περίοδο</h2><div style="margin-top:8px">${barChart(chartData)}</div></div><div class="card"><h2>Πού πήγαν τα χρήματα${cur ? ' · ' + esc(cur.label) : ''}</h2><div style="margin-top:12px">${resCur ? donut(resCur.tot) : empty('—')}</div></div></div>
  ${S.isAdmin ? `<div class="card"><div class="row sp"><h2>Οφειλές</h2><span class="pill ${owed > 0 ? 'bad' : 'ok'}">Σύνολο ${eur(owed)}</span></div>${debtors.length ? debtors.map(x => `<div class="item"><div class="grow"><div class="ttl">${esc(x.a.label)} · ${esc(x.a.owner)}</div></div><b class="num">${eur(x.b)}</b>${btn('remind', 'Υπενθύμιση', { id: x.a.id, cls: 's' })}</div>`).join('') : empty('Δεν υπάρχουν οφειλές.')}</div>` : ''}
  </div>`;
}
function annItem(a) {
  const lv = { info: ['Ενημέρωση', 'info'], warn: ['Σημαντικό', 'warn'], urgent: ['Επείγον', 'bad'] }[a.level || 'info'];
  return `<div class="item ann ${a.pin ? 'pin' : ''}" style="${a.pin ? 'padding-left:12px' : ''}"><div class="grow"><div class="row" style="gap:8px"><span class="ttl">${esc(a.title)}</span><span class="pill ${lv[1]}">${lv[0]}</span>${a.pin ? `<span class="pill">${ic('pin', 12)} Καρφιτσωμένη</span>` : ''}</div><div class="sm" style="white-space:pre-wrap;margin-top:3px;overflow-wrap:anywhere">${esc(a.text)}</div><div class="xs muted" style="margin-top:3px">${dmy(new Date(a.ts).toISOString())}</div></div>${S.isAdmin ? `<div class="row" style="gap:4px;flex-wrap:nowrap">${btn('share', 'Viber', { id: 'ann|' + a.id, cls: 's', i: 'send', x: 'title="Κοινοποίηση στην ομάδα Viber"' })}${btn('ann-edit', '', { id: a.id, cls: 's ghost', i: 'edit', x: 'aria-label="Επεξεργασία"' })}${btn('del', '', { id: 'announcements/' + a.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' })}</div>` : ''}</div>`;
}

function advCard() {
  const all = S.payments.filter(x => x.periodId === 'adv');
  if (!all.length && !S.isAdmin) return '';
  const seasons = [...new Set(all.map(advSeason))].sort().reverse(), sel = seasons.includes(S.sel.advSeason) ? S.sel.advSeason : seasons[0];
  const advs = all.filter(x => advSeason(x) === sel).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const rows = S.apts.filter(a => +a.mills.heat > 0).map(a => ({ a, t: r2(advs.filter(x => x.aptId === a.id).reduce((s, x) => s + (+x.amount || 0), 0)) }));
  const tot = r2(rows.reduce((s, x) => s + x.t, 0));
  const tabs = seasons.length > 3 ? `<div class="ympick"><select class="ymsel" data-selact="adv-sel" aria-label="Χειμερινή περίοδος">${seasons.map(x => `<option value="${esc(x)}"${x === sel ? ' selected' : ''}>Πετρέλαιο ${esc(x)}</option>`).join('')}</select></div>` : seasons.length > 1 ? `<div class="tabs" role="group" aria-label="Χειμερινή περίοδος">${seasons.map(x => `<button data-act="adv-sel" data-id="${esc(x)}" aria-pressed="${x === sel}">${esc(x)}</button>`).join('')}</div>` : '';
  const table = `<div class="tw" style="margin-top:10px"><table class="t"><thead><tr><th class="l sticky">Διαμ.</th><th class="l">Ονοματεπώνυμο</th><th>Προκαταβολή ${esc(sel || '')}</th></tr></thead><tbody>${rows.map(x => `<tr class="${x.a.id === S.myApt ? 'me' : ''}"><td class="l sticky">${esc(x.a.label)}</td><td class="l">${esc(x.a.owner)}</td><td>${x.t > 0 ? '<b>' + fmt(x.t) + '</b>' : '<span class="z">—</span>'}</td></tr>`).join('')}</tbody><tfoot><tr><td class="l sticky" colspan="2" style="background:var(--bg2)">Σύνολο</td><td>${fmt(tot)}</td></tr></tfoot></table></div>`;
  const list = S.isAdmin && advs.length ? `<h3 style="margin:14px 0 4px">Καταχωρήσεις ${esc(sel)}</h3>` + advs.map(x => `<div class="item"><div class="grow"><div class="ttl">${esc((aptById(x.aptId) || {}).label || '?')} · ${esc((aptById(x.aptId) || {}).owner || '')}</div><div class="xs muted">${dmy(x.date)} · ${esc(x.method || '')}${x.note ? ' · ' + esc(x.note) : ''}</div></div><b class="num">${eur(x.amount)}</b>${btn('pay-del', '', { id: x.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή προκαταβολής"' })}</div>`).join('') : '';
  return `<div class="card"><div class="row sp"><h2>Προκαταβολές θέρμανσης (πετρέλαιο)</h2>${S.isAdmin ? btn('adv-new', 'Νέα προκαταβολή', { cls: 'primary', i: 'plus' }) : ''}</div><p class="sm muted" style="margin:4px 0 0">Κάθε χειμερινή περίοδος ξεχωριστά. Συμψηφίζεται μόνο στην εκκαθάριση της ίδιας περιόδου.</p>${tabs}${advs.length ? table : empty('Δεν έχει καταχωρηθεί προκαταβολή ακόμη.')}${list}</div>`;
}

/* ---------- BILLS ---------- */
function statementTable(p, res) {
  const mineIds = mineApts().map(a => a.id);
  const heatCol = res.tot.parts.heat > 0 || res.tot.hours > 0;
  const rows = res.rows.map((r, i) => {
    const m = r.apt.mills || {}, q = r.parts, z = v => v ? fmt(v) : `<span class="z">0,00</span>`;
    return `<tr class="${mineIds.includes(r.apt.id) ? 'me' : ''}"><td class="sticky l">${esc(r.apt.label)}</td><td class="l">${esc(r.apt.owner)}</td><td>${mills(m.common)}</td><td>${z(q.common)}</td><td>${mills(m.lift)}</td><td>${z(q.lift)}</td>${heatCol ? `<td>${mills(m.heat)}</td><td>${r.hours || '<span class="z">0</span>'}</td><td>${z(q.heat)}</td>` : ''}<td>${mills(m.special)}</td><td>${z(q.special)}</td><td>${mills(m.owner)}</td><td>${z(q.owner)}</td><td>${z(q.equal)}</td><td>${z(q.equalO)}</td><td><b>${fmt(r.tenantR)}</b></td><td><b>${fmt(r.ownerR)}</b></td><td><b>${fmt(r.due)}</b></td>${p.settle ? `<td>${fmt(advApplied(r.apt.id, p))}</td><td><b>${finTxt(finalAmt(r, p))}</b></td>` : ''}</tr>`;
  }).join('');
  const t = res.tot;
  return `<div class="tw"><table class="t"><thead><tr class="group"><th class="sticky l" rowspan="2">Διαμ.</th><th class="l" rowspan="2">Ονοματεπώνυμο</th><th colspan="2">Κοινόχρηστα</th><th colspan="2">Ανελκυστήρας</th>${heatCol ? '<th colspan="3">Θέρμανση</th>' : ''}<th colspan="2">Ειδ. δαπάνες</th><th colspan="2">Δαπ. ιδιοκτητών</th><th colspan="2">Ισόποσα</th><th rowspan="2">Σύνολο ενοίκου</th><th rowspan="2">Σύνολο ιδιοκτ.</th><th rowspan="2">Πληρωτέο</th>${p.settle ? '<th rowspan="2">Προκαταβολή θέρμανσης</th><th rowspan="2">Τελικό ποσό</th>' : ''}</tr><tr><th>Χιλ.</th><th>Ποσό</th><th>Χιλ.</th><th>Ποσό</th>${heatCol ? '<th>Χιλ.</th><th>Ώρες</th><th>Ποσό</th>' : ''}<th>Χιλ.</th><th>Ποσό</th><th>Χιλ.</th><th>Ποσό</th><th>Ένοικος</th><th>Ιδιοκτ.</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td class="sticky l" colspan="2" style="background:var(--bg2)">Γενικά σύνολα</td><td>1.000,00</td><td>${fmt(t.parts.common)}</td><td>1.000,00</td><td>${fmt(t.parts.lift)}</td>${heatCol ? `<td>1.000,00</td><td>${t.hours}</td><td>${fmt(t.parts.heat)}</td>` : ''}<td>1.000,00</td><td>${fmt(t.parts.special)}</td><td>1.000,00</td><td>${fmt(t.parts.owner)}</td><td>${fmt(t.parts.equal)}</td><td>${fmt(t.parts.equalO)}</td><td>${fmt(t.tenantR)}</td><td>${fmt(t.ownerR)}</td><td>${fmt(t.due)}</td>${p.settle ? `<td>${fmt(res.rows.reduce((s, r) => s + advApplied(r.apt.id, p), 0))}</td><td>${finTxt(res.rows.reduce((s, r) => s + finalAmt(r, p), 0))}</td>` : ''}</tr></tfoot></table></div><p class="xs muted" style="margin:6px 0 0">Τα ποσά ανά διαμέρισμα στρογγυλοποιούνται στα 10 λεπτά, όπως στην έντυπη κατάσταση. Γενικό σύνολο δαπανών ${eur(t.total)}, πληρωτέο ${eur(t.due)}, διαφορά στρογγυλοποίησης ${fmt(r2(t.due - t.total))} €.</p>`;
}
/* ---------- picker έτους + λίστας περιόδων ---------- */
function ymPicker(list, sel, act, label) {
  const yr = x => (x.date || '').slice(0, 4) || '—', years = [...new Set(list.map(yr))], cur = list.find(x => x.id === sel) || list[0], cy = yr(cur), dr = x => x.draft || S.drafts.some(d => d.id === x.id);
  const chips = years.map(y => { const f = list.find(x => yr(x) === y); return `<button data-act="${act}" data-id="${esc(f.id)}" aria-pressed="${y === cy}">${y}</button>`; }).join('');
  const opts = list.filter(x => yr(x) === cy).map(x => `<option value="${esc(x.id)}"${x.id === cur.id ? ' selected' : ''}>${esc(x.label)}${dr(x) ? ' · πρόχειρο' : ''}</option>`).join('');
  return `<div class="ympick" role="group" aria-label="${esc(label)}"><div class="tabs">${chips}</div><select class="ymsel" data-selact="${act}" aria-label="${esc(label)}">${opts}</select></div>`;
}

function viewBills() {
  if (!S.building) return noBuilding();
  const all = [...S.periods.map(p => ({ ...p, draft: false })), ...(S.isAdmin ? S.drafts.map(p => ({ ...p, draft: true })) : [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const p = all.find(x => x.id === S.sel.period) || all[0];
  const acts = S.isAdmin ? btn('period-new', 'Νέα περίοδος', { cls: 'primary', i: 'plus' }) : '';
  if (!p) return head('Κοινόχρηστα', 'Οι καταστάσεις αναρτώνται από τον διαχειριστή.', acts) + empty('Δεν υπάρχει ακόμη κατάσταση κοινοχρήστων.');
  const res = calc(p, S.apts), mine = mineApts();
  const tabs = ymPicker(all, p.id, 'period-sel', 'Περίοδος κοινοχρήστων');
  const collected = collectedFor(p);
  const ctrl = `<div class="row">${S.isAdmin ? acts + (p.draft ? btn('period-post', 'Ανάρτηση στους ένοικους', { id: p.id, cls: 'primary', i: 'send' }) : btn('share', 'Viber', { id: 'bill|' + p.id, cls: 's', i: 'send', x: 'title="Κοινοποίηση στην ομάδα Viber"' }) + btn('period-unpost', 'Απόσυρση', { id: p.id, cls: 's' })) + btn('period-edit', 'Επεξεργασία', { id: p.id, i: 'edit' }) + btn('period-del', '', { id: p.id, cls: 'danger', i: 'trash', x: 'aria-label="Διαγραφή περιόδου"' }) : ''}${btn('exp-csv', 'Excel (CSV)', { id: p.id, i: 'dl' })}${btn('exp-print', 'Εκτυπώσιμη κατάσταση', { id: p.id, i: 'file' })}${S.isAdmin ? btn('exp-slips', 'Ειδοποιητήρια', { id: p.id, i: 'file' }) : ''}</div>`;
  const itemsHtml = CATS.map((c, i) => { const it = (p.items || []).map((x, ix) => ({ ...x, ix })).filter(x => x.cat === c.k); if (!it.length) return ''; return `<div class="item" style="display:block"><div class="row sp"><span class="ttl"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--c${i + 1});margin-right:7px"></i>${esc(c.t)}</span><b class="num">${eur(it.reduce((s, x) => s + (+x.amount || 0), 0))}</b></div>${it.map(x => `<div class="row sp sm muted" style="padding-left:17px"><span>${esc(x.desc)}${x.att ? ` <button class="btn s ghost" data-act="att-view" data-id="${esc(x.att)}" aria-label="Δες τον λογαριασμό">${ic('link', 13)} λογαριασμός</button>` : ''}${/^https:\/\//.test(x.url || '') ? ` <a class="btn s ghost" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('link', 13)} σύνδεσμος</a>` : ''}${p.draft ? '' : S.isAdmin ? ' ' + btn('item-pay', x.paid ? '✓ Πληρώθηκε ' + dmy(x.paidDate) : 'Σημείωση ως πληρωμένο', { id: p.id + '|' + x.ix, cls: 's ghost' }) : x.paid ? ` <span class="pill ok">✓ πληρώθηκε ${dmy(x.paidDate)}</span>${attBtn(S.ledger.find(l => l.id === 'E_' + p.id + '_' + x.ix) || {})}` : ` <span class="pill">εκκρεμεί</span>`}</span><span class="num">${fmt(x.amount)}</span></div>`).join('')}</div>`; }).join('');
  const mineBox = mine.map(a => { const r = res.rows.find(r => r.apt.id === a.id); if (!r) return ''; const paid = paidFor(a.id, p.id); return `<div class="card" style="border-color:var(--accent)"><div class="row sp"><h3>${esc(a.label)} · ${esc(a.owner)}</h3>${statusPill(paid, r.due, p.dueDate)}</div><div class="grid g3" style="margin-top:8px"><div class="kpi"><span class="l">Ένοικος</span><span class="v">${eur(r.tenantR)}</span></div><div class="kpi"><span class="l">Ιδιοκτήτης</span><span class="v">${eur(r.ownerR)}</span></div><div class="kpi"><span class="l">${p.settle ? 'Τελικό ποσό (με προκαταβολή)' : 'Υπόλοιπο περιόδου'}</span><span class="v">${p.settle && r2(r.due - paid) < -0.004 ? 'Επιστροφή ' + eur(-r2(r.due - paid)) : eur(Math.max(0, r2(r.due - paid)))}</span></div></div>${paidFor(a.id, 'adv') > 0 ? `<div class="sm muted" style="margin-top:8px">Προκαταβολή θέρμανσης που έχεις δώσει: <b>${eur(paidFor(a.id, 'adv'))}</b>. Αφαιρείται από το συνολικό σου υπόλοιπο (Επισκόπηση).</div>` : ''}</div>`; }).join('');
  const payRows = S.isAdmin && !p.draft ? res.rows.map(r => { const paid = paidFor(r.apt.id, p.id), left = r2(r.due - paid); return `<tr><td class="l sticky">${esc(r.apt.label)}</td><td class="l">${esc(r.apt.owner)}</td><td>${fmt(r.due)}</td><td>${fmt(paid)}</td><td><b>${left < -0.004 ? 'Επιστροφή ' + fmt(-left) : fmt(Math.max(0, left))}</b></td><td class="l">${statusPill(paid, r.due, p.dueDate)}</td><td class="l"><div class="row" style="gap:6px;flex-wrap:nowrap">${btn('pay-new', 'Πληρωμή', { id: p.id + '|' + r.apt.id, cls: 's' })}${left > 0.004 ? btn('remind', 'Υπενθύμιση', { id: r.apt.id + '|' + p.id, cls: 's ghost' }) : ''}${left < -0.004 ? btn('refund', 'Επιστροφή', { id: r.apt.id + '|' + p.id, cls: 's' }) : ''}</div></td></tr>`; }).join('') : '';
  const pays = S.payments.filter(x => x.periodId === p.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return head('Κοινόχρηστα', `${esc(p.label)} · ημερομηνία κατάστασης ${dmy(p.date)}${p.dueDate ? ' · είσπραξη έως ' + dmy(p.dueDate) : ''}`, ctrl) + `<div class="stack">${tabs}
  ${p.draft ? '<div class="notice warn">Πρόχειρο: το βλέπεις μόνο εσύ. Οι ένοικοι θα το δουν μόλις το αναρτήσεις.</div>' : ''}
  <div class="grid g3">${kpi('Γενικό σύνολο δαπανών', eur(res.tot.total))}${kpi('Πληρωτέο (με στρογγυλοποίηση)', eur(res.tot.due), `Ένοικοι ${eur(res.tot.tenantR)} · Ιδιοκτήτες ${eur(res.tot.ownerR)}`)}${p.draft ? '' : kpi('Εισπράχθηκε', eur(collected), (advTotalFor(p) > 0 ? `<div class="xs">Μετρητά/καταθέσεις ${eur(r2(collected - advTotalFor(p)))} + προκαταβολές θέρμανσης ${eur(advTotalFor(p))}</div>` : '') + `<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, res.tot.due ? 100 * collected / res.tot.due : 0)}%"></i></div>`)}</div>
  ${mineBox ? `<div class="grid g2">${mineBox}</div>` : ''}
  ${advCard()}
  <div class="grid g2" style="align-items:start"><div class="card"><h2>Δαπάνες περιόδου</h2>${itemsHtml || empty('Δεν έχουν καταχωρηθεί δαπάνες.')}</div><div class="card"><h2>Κατανομή</h2><div style="margin-top:10px">${donut(res.tot)}</div></div></div>
  <div><h2 style="margin-bottom:8px">Συγκεντρωτική κατάσταση δαπανών ανά διαμέρισμα</h2>${statementTable(p, res)}</div>
  ${(p.excl || []).length ? `<p class="sm muted" style="margin:-4px 0 8px">Στην περίοδο αυτή δεν συμμετέχουν: <b>${(p.excl || []).map(id => esc((aptById(id) || {}).label || id)).join(', ')}</b>. Τα χιλιοστά μοιράστηκαν στα υπόλοιπα διαμερίσματα.</p>` : ''}
  ${p.settle ? settleTable(p, res) : ''}
  ${S.isAdmin && !p.draft ? `<div><h2 style="margin-bottom:8px">Είσπραξη ανά διαμέρισμα</h2><div class="tw"><table class="t"><thead><tr><th class="l sticky">Διαμ.</th><th class="l">Ονοματεπώνυμο</th><th>Πληρωτέο</th><th>Πληρώθηκε</th><th>Υπόλοιπο</th><th class="l">Κατάσταση</th><th class="l">Ενέργειες</th></tr></thead><tbody>${payRows}</tbody></table></div>
  <h3 style="margin:16px 0 4px">Καταχωρημένες πληρωμές</h3><div class="card">${pays.length ? pays.map(x => `<div class="item"><div class="grow"><div class="ttl">${esc((aptById(x.aptId) || {}).label || '?')} · ${esc((aptById(x.aptId) || {}).owner || '')}</div><div class="xs muted">${dmy(x.date)} · ${esc(x.method || '')}${x.note ? ' · ' + esc(x.note) : ''}</div></div><b class="num">${eur(x.amount)}</b>${btn('pay-del', '', { id: x.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή πληρωμής"' })}</div>`).join('') : empty('Καμία πληρωμή ακόμη.')}</div></div>` : ''}
  </div>`;
}

function settleTable(p, res) {
  const rows = res.rows.filter(r => +r.apt.mills.heat > 0 && (S.isAdmin || r.apt.id === S.myApt)).map(r => {
    const adv = advApplied(r.apt.id, p), heat = r.parts.heat, d = r2(heat - adv);
    return `<tr class="${r.apt.id === S.myApt ? 'me' : ''}"><td class="l sticky">${esc(r.apt.label)}</td><td class="l">${esc(r.apt.owner)}</td><td>${mills(r.apt.mills.heat)}</td><td>${r.hours}</td><td>${fmt(heat)}</td><td>${fmt(adv)}</td><td><b>${fmt(Math.abs(d))}</b></td><td class="l"><span class="pill ${d > 0.004 ? 'warn' : d < -0.004 ? 'ok' : ''}">${d > 0.004 ? 'Πληρωμή' : d < -0.004 ? 'Επιστροφή' : 'Εξοφλημένο'}</span></td></tr>`;
  }).join('');
  const tAdv = r2(res.rows.reduce((s, r) => s + advApplied(r.apt.id, p), 0));
  return `<div><h2 style="margin-bottom:8px">Εκκαθάριση θέρμανσης: προκαταβολές και ώρες</h2><div class="tw"><table class="t"><thead><tr><th class="l sticky">Διαμ.</th><th class="l">Ονοματεπώνυμο</th><th>Χιλ. θέρμανσης</th><th>Ώρες</th><th>Δαπάνη θέρμανσης</th><th>Προκαταβολές</th><th>Ποσό</th><th class="l">Αποτέλεσμα</th></tr></thead><tbody>${rows}</tbody>${S.isAdmin ? `<tfoot><tr><td class="l sticky" colspan="3" style="background:var(--bg2)">Σύνολα</td><td>${res.tot.hours}</td><td>${fmt(res.tot.parts.heat)}</td><td>${fmt(tAdv)}</td><td></td><td></td></tr></tfoot>` : ''}</table></div><p class="xs muted" style="margin:6px 0 0">Διαφορά = δαπάνη θέρμανσης (ώρες × χιλιοστά) μείον προκαταβολές. Θετική: πληρωμή, αρνητική: επιστροφή ή πίστωση στην επόμενη περίοδο.</p></div>`;
}

/* ---------- CHAT ---------- */
function viewChat() {
  const mine = mineApts();
  return head('Chat πολυκατοικίας', 'Ένα κοινό κανάλι για όλους. Τα μηνύματα εμφανίζονται αμέσως σε όλες τις συσκευές.', `<span class="live ${S.online ? 'on' : ''}" id="live"><i></i><span>${S.online ? 'Ζωντανή σύνδεση' : 'Σύνδεση…'}</span></span>`) +
    `<div class="chatbox"><div class="msgs" id="msgs" aria-live="polite"></div><form class="composer" id="chatform"><textarea id="chatin" rows="1" maxlength="1000" placeholder="Γράψε ένα μήνυμα στην πολυκατοικία…" aria-label="Μήνυμα"></textarea><button class="btn primary" type="submit" aria-label="Αποστολή">${ic('send')}</button></form></div>
    <p class="xs muted">Το μήνυμά σου φαίνεται ως ${S.isAdmin ? 'Διαχειριστής' : mine.length ? esc(mine[0].label + ' · ' + mine[0].owner) : 'Ένοικος (σύνδεσε το διαμέρισμά σου για να φαίνεται ο όροφος)'}.</p>`;
}
function patchChat() {
  const box = $('#msgs'); if (!box) return;
  const near = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  const list = [...S.chat].sort((a, b) => a.ts - b.ts);
  let last = '', html = '';
  list.forEach(m => {
    const dl = dayLabel(m.ts); if (dl !== last) { html += `<div class="day">${esc(dl)}</div>`; last = dl; }
    const mine = m.uid === S.uid;
    html += `<div class="msg ${mine ? 'mine' : ''} ${m.adm ? 'adm' : ''}"><div class="by"><span>${esc(m.adm ? 'Διαχειριστής' : m.n || 'Ένοικος')}</span><span>${tm(m.ts)}</span>${mine || S.isAdmin ? `<button class="x" data-act="del" data-id="chat/${esc(m.id)}" aria-label="Διαγραφή μηνύματος">${ic('x', 13)}</button>` : ''}</div><div class="b">${esc(m.text)}</div></div>`;
  });
  box.innerHTML = html || '<div class="empty" style="margin:auto">Γράψε το πρώτο μήνυμα.</div>';
  if (near || !box.dataset.init) { box.scrollTop = box.scrollHeight; box.dataset.init = 1; }
  const lv = $('#live'); if (lv) { lv.className = 'live ' + (S.online ? 'on' : ''); lv.lastChild.textContent = S.online ? 'Ζωντανή σύνδεση' : 'Σύνδεση…'; }
}

/* ---------- FAULTS ---------- */
function viewFaults() {
  const flt = S.sel.fault || 'open';
  const list = [...S.faults].sort((a, b) => b.ts - a.ts).filter(f => flt === 'all' || (flt === 'open') === (faultSt(f) !== 'done'));
  const tabs = [['open', 'Ανοιχτές'], ['done', 'Ολοκληρωμένες'], ['all', 'Όλες']].map(([k, t]) => `<button data-act="fault-flt" data-id="${k}" aria-pressed="${flt === k}">${t}</button>`).join('');
  return head('Βλάβες και αιτήματα', 'Ανέφερε πρόβλημα στην πολυκατοικία και δες σε ποιο στάδιο βρίσκεται.', btn('fault-new', 'Νέα αναφορά', { cls: 'primary', i: 'plus' })) +
    `<div class="stack"><div class="grid g4">${kpi('Νέες', S.faults.filter(f => faultSt(f) === 'new').length)}${kpi('Σε εξέλιξη', S.faults.filter(f => ['seen', 'prog'].includes(faultSt(f))).length)}${kpi('Ολοκληρώθηκαν', S.faults.filter(f => faultSt(f) === 'done').length)}</div><div class="tabs">${tabs}</div>
  <div class="card" style="padding:4px 16px">${list.length ? list.map(f => { const st = ST[faultSt(f)], nc = S.fcomments.filter(c => c.fid === f.id).length; return `<div class="item" style="cursor:pointer" data-act="fault-open" data-id="${esc(f.id)}" tabindex="0" role="button"><span class="sev ${esc(f.urgency || 'normal')}"></span><div class="grow"><div class="ttl">${esc(f.title)}</div><div class="xs muted">${esc(f.place || '')} · ${esc(f.aptLabel || 'Ένοικος')} · πριν ${ago(f.ts)}${nc ? ` · ${nc} σχόλια` : ''}</div></div><span class="pill ${st[1]}">${st[0]}</span></div>`; }).join('') : empty('Καμία αναφορά σε αυτή την κατηγορία.')}</div></div>`;
}

/* ---------- POLLS ---------- */
function pollResult(p) {
  const res = (p.opts || []).map(() => ({ m: 0, n: 0 })); let voted = 0, vm = 0;
  S.apts.forEach(a => {
    const b = S.ballots.find(x => x.id === a.id), best = b && b.a && b.a[p.id];
    if (best && res[best.c]) { const w = +a.mills.common || 0; res[best.c].m += w; res[best.c].n++; voted++; vm += w; }
  });
  return { res, voted, vm };
}
function myVote(p) { const b = S.ballots.find(x => x.id === S.myApt); const v = b && b.a && b.a[p.id]; return v ? v.c : -1; }
function viewPolls() {
  const list = [...S.polls].sort((a, b) => b.ts - a.ts), mine = mineApts();
  return head('Ψηφοφορίες', 'Ψήφος ανά διαμέρισμα, με βάρος τα χιλιοστά κοινοχρήστων.', S.isAdmin ? btn('poll-new', 'Νέα ψηφοφορία', { cls: 'primary', i: 'plus' }) : '') +
    `<div class="stack"><div class="notice">Οι ψηφοφορίες εδώ είναι ενδεικτικές. Δεσμευτικές αποφάσεις παίρνονται στη Γενική Συνέλευση και καταγράφονται στα Πρακτικά.</div>
  ${!mine.length && !S.isAdmin ? '<div class="notice warn">Για να ψηφίσεις πρέπει να έχει συνδεθεί το διαμέρισμά σου (δες Επισκόπηση).</div>' : ''}
  ${list.length ? list.map(p => { const R = pollResult(p), mv = myVote(p), open = p.status !== 'closed' && !(p.closes && p.closes < todayISO()), tm_ = R.vm || 1;
    return `<div class="card"><div class="row sp"><h2>${esc(p.q)}</h2><span class="pill ${open ? 'ok' : ''}">${open ? 'Ανοιχτή' + (p.closes ? ' έως ' + dmy(p.closes) : '') : 'Έκλεισε'}</span></div>${p.desc ? `<p class="sm muted" style="margin:4px 0 0;white-space:pre-wrap">${esc(p.desc)}</p>` : ''}
    ${(p.opts || []).map((o, i) => { const pc = Math.round(100 * R.res[i].m / tm_); return `<button class="opt ${mv === i ? 'mine' : ''}" ${open && mine.length ? `data-act="vote" data-id="${esc(p.id)}|${i}"` : 'disabled style="cursor:default"'}><span class="fill" style="width:${pc}%"></span><span><span>${mv === i ? '✓ ' : ''}${esc(o)}</span><b class="num">${pc}% · ${mills(R.res[i].m)}‰ · ${R.res[i].n} διαμ.</b></span></button>`; }).join('')}
    <div class="xs muted" style="margin-top:8px">Συμμετοχή: ${R.voted} από ${S.apts.length} διαμερίσματα, ${mills(R.vm)}‰ των χιλιοστών.</div>
    ${S.isAdmin ? `<div class="row" style="margin-top:8px">${btn('share', 'Viber', { id: 'poll|' + p.id, cls: 's', i: 'send', x: 'title="Κοινοποίηση στην ομάδα Viber"' })}${btn('poll-toggle', open ? 'Κλείσιμο' : 'Επανάνοιγμα', { id: p.id, cls: 's' })}${btn('del', '', { id: 'polls/' + p.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' })}</div>` : ''}</div>`; }).join('') : empty('Καμία ψηφοφορία.')}</div>`;
}

const billBtn = x => (x.batt ? ` <button class="btn s ghost" data-act="att-view" data-id="${esc(x.batt)}" aria-label="Δες το ειδοποιητήριο">${ic('link', 13)} λογαριασμός</button>` : '') + (/^https:\/\//.test(x.burl || '') ? ` <a class="btn s ghost" href="${esc(x.burl)}" target="_blank" rel="noopener">${ic('link', 13)} λογαριασμός</a>` : '');
const fileBtns = (x, path) => (/^data:image\//.test(x.file || '') ? ` <button class="btn s ghost" data-act="doc-img" data-id="${esc(path)}">${ic('link', 13)} φωτογραφία</button>` : '') + (x.fid ? ` <button class="btn s ghost" data-act="file-open" data-id="${esc(x.fid)}" data-name="${esc(x.fname || 'Έγγραφο.pdf')}">${ic('file', 13)} PDF</button>` : '') + (/^https:\/\//.test(x.url || '') ? ` <a class="btn s ghost" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('link', 13)} σύνδεσμος</a>` : '');

/* ---------- RESERVE ---------- */
function viewReserve() {
  if (!S.building) return noBuilding();
  const R = reserveState(), pct = R.target > 0 ? Math.min(100, Math.round(R.bal / R.target * 100)) : 0;
  const rows = R.rows.slice().reverse().map(x => `<tr><td class="l">${esc(x.p.label)}</td><td>${dmy(x.p.date)}</td><td>${fmt(x.amt)}</td><td>${fmt(x.col)}</td><td><b>${fmt(x.cum)}</b></td></tr>`).join('');
  const uses = S.ledger.filter(x => x.res && x.type === 'out').sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `<tr><td class="l">${dmy(x.date)}</td><td class="l">${esc(x.desc)}${attBtn(x)}</td><td>${fmt(x.amount)}</td>${S.isAdmin ? `<td>${btn('del', '', { id: 'ledger/' + x.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' })}</td>` : ''}</tr>`).join('');
  const apts = S.apts.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map(a => `<tr class="${S.myApt === a.id ? 'me' : ''}"><td class="l">${esc(a.label)}</td><td class="l">${esc(a.owner)}</td><td>${mills((a.mills || {}).common)}</td><td><b>${fmt(R.byApt[a.id] || 0)}</b></td></tr>`).join('');
  return head('Αποθεματικό', 'Κοινό ταμείο για μεγάλες ή έκτακτες δαπάνες. Η δόση μοιράζεται με βάση τα χιλιοστά κοινοχρήστων και εμφανίζεται στα κοινόχρηστα κάθε περιόδου.', S.isAdmin ? `<div class="row">${btn('res-cfg', 'Στόχος & δόση', { i: 'pin' })}${btn('res-use', 'Χρήση αποθεματικού', { i: 'plus' })}</div>` : '') +
    `<div class="stack"><div class="grid g4">${kpi('Υπόλοιπο αποθεματικού', eur(R.bal), 'Χρεώθηκε ' + eur(R.charged) + (R.used ? ' · χρησιμοποιήθηκε ' + eur(R.used) : ''))}${kpi('Στόχος', R.target ? eur(R.target) : '—', R.target ? 'Απομένουν ' + eur(R.left) : 'Δεν έχει οριστεί')}${kpi('Εισπράχθηκε (εκτίμηση)', eur(R.collected), 'από όσα έχουν πληρωθεί στα κοινόχρηστα')}${kpi('Επόμενη δόση', R.nextAmt ? eur(R.nextAmt) : '—', R.periodsLeft ? 'Ακόμη ~' + R.periodsLeft + ' περίοδοι (ανά 2 μήνες)' : (R.target && !R.left ? 'Ο στόχος επιτεύχθηκε' : ''))}</div>
    ${R.target ? `<div class="card"><div class="row sp"><b>Πρόοδος προς τον στόχο</b><span class="num">${pct}%</span></div><div style="height:14px;background:var(--line,#e5e7eb);border-radius:99px;overflow:hidden;margin-top:8px"><div style="height:100%;width:${pct}%;background:var(--ok,#2f855a)"></div></div></div>` : ''}
    <div class="card"><h2>Ιστορικό δόσεων</h2>${rows ? `<div class="tw"><table class="t"><thead><tr><th class="l">Περίοδος</th><th>Ημ/νία</th><th>Δόση (€)</th><th>Εισπράχθηκε (€)</th><th>Σύνολο (€)</th></tr></thead><tbody>${rows}</tbody></table></div>` : empty(S.isAdmin ? 'Καμία δόση ακόμη. Στην επεξεργασία μιας περιόδου πάτα «Δόση αποθεματικού» για να μπει στα κοινόχρηστα.' : 'Δεν έχει χρεωθεί ακόμη αποθεματικό.')}</div>
    <div class="card"><h2>Συμμετοχή ανά διαμέρισμα</h2><div class="tw"><table class="t"><thead><tr><th class="l">Διαμ.</th><th class="l">Ονοματεπώνυμο</th><th>Χιλιοστά</th><th>Σύνολο δόσεων (€)</th></tr></thead><tbody>${apts}</tbody></table></div></div>
    ${uses ? `<div class="card"><h2>Χρήσεις του αποθεματικού</h2><div class="tw"><table class="t"><thead><tr><th class="l">Ημ/νία</th><th class="l">Περιγραφή</th><th>Ποσό (€)</th>${S.isAdmin ? '<th></th>' : ''}</tr></thead><tbody>${uses}</tbody></table></div></div>` : ''}
    <div class="notice">Το αποθεματικό δεν είναι ξεχωριστός λογαριασμός τράπεζας: τα χρήματα είναι μέσα στο Ταμείο. Εδώ φαίνεται το κομμάτι που έχει χρεωθεί για αυτόν τον σκοπό.</div></div>`;
}

/* ---------- OFFERS ---------- */
const PROP_ST = { open: ['Συλλογή προσφορών', 'info'], voting: ['Σε ψηφοφορία', 'warn'], approved: ['Εγκρίθηκε', 'ok'], rejected: ['Απορρίφθηκε', ''], done: ['Ολοκληρώθηκε', 'ok'] };
function propCard(p) {
  const offs = S.offers.filter(o => o.pid === p.id).sort((a, b) => (+a.amount || 0) - (+b.amount || 0)), mn = Math.min(...offs.filter(o => +o.amount > 0).map(o => +o.amount)), st = PROP_ST[p.status] || PROP_ST.open;
  const poll = p.pollId ? S.polls.find(x => x.id === p.pollId) : null, R = poll ? pollResult(poll) : null, canAdd = p.status === 'open' || p.status === 'voting';
  const rows = offs.map(o => `<div class="item" style="${p.winner === o.id ? 'border-left:4px solid var(--ok);padding-left:10px' : ''}"><div class="grow"><div class="ttl">${esc(o.supplier)} ${p.winner === o.id ? '<span class="pill ok">Επιλέχθηκε</span>' : ''}${offs.length > 1 && +o.amount === mn ? ' <span class="pill info">Χαμηλότερη</span>' : ''}</div>${o.text ? `<div class="sm" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(o.text)}</div>` : ''}<div class="xs muted">από ${esc(o.by || '—')} · ${dmy(new Date(o.ts || Date.now()).toISOString().slice(0, 10))}${fileBtns(o, 'offers/' + o.id)}</div></div><b class="num">${+o.amount ? eur(o.amount) : '—'}</b>${S.isAdmin ? btn('prop-win', p.winner === o.id ? 'Αναίρεση' : 'Επιλογή', { id: p.id + '|' + o.id, cls: 's' }) : ''}${(S.isAdmin || o.uid === S.uid) ? btn('offer-del', '', { id: o.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή προσφοράς"' }) : ''}</div>`).join('');
  return `<div class="card"><div class="row sp"><h2>${esc(p.title)}</h2><span class="pill ${st[1]}">${st[0]}</span></div>${p.desc ? `<p class="sm" style="white-space:pre-wrap;margin:6px 0 0;overflow-wrap:anywhere">${esc(p.desc)}</p>` : ''}
    <h3 style="margin:14px 0 4px">Προσφορές (${offs.length})</h3>${rows || empty('Καμία προσφορά ακόμη.')}
    ${R ? `<div class="xs muted" style="margin-top:8px">Ψηφοφορία: ${R.voted} από ${S.apts.length} διαμερίσματα έχουν ψηφίσει. ${btn('nav', 'Δες / ψήφισε', { id: 'polls', cls: 's' })}</div>` : ''}
    <div class="row" style="margin-top:10px;flex-wrap:wrap">${canAdd ? btn('offer-new', 'Πρόσθεσε προσφορά', { id: p.id, cls: 'primary s', i: 'plus' }) : ''}${S.isAdmin ? btn('share', 'Viber', { id: 'prop|' + p.id, cls: 's', i: 'send', x: 'title="Κοινοποίηση στην ομάδα Viber"' }) + btn('prop-edit', 'Επεξεργασία', { id: p.id, cls: 's' }) + (offs.length >= 2 && !p.pollId ? btn('prop-poll', 'Ψηφοφορία από τις προσφορές', { id: p.id, cls: 's' }) : '') + btn('prop-del', '', { id: p.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή έργου"' }) : ''}</div></div>`;
}
function viewOffers() {
  const props = [...S.proposals].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return head('Προσφορές & έργα', 'Προτάσεις για βελτιώσεις ή αγορές (π.χ. πυροσβεστήρες). Όλοι προσθέτουν προσφορές και αποφασίζουμε με ψηφοφορία.', S.isAdmin ? btn('prop-new', 'Νέο έργο', { cls: 'primary', i: 'plus' }) : '') +
    `<div class="stack"><div class="notice">Οι προσφορές και οι ψηφοφορίες εδώ είναι ενδεικτικές. Δεσμευτικές αποφάσεις και δαπάνες εγκρίνονται από τη Γενική Συνέλευση και καταγράφονται στα Πρακτικά.</div>${props.length ? props.map(propCard).join('') : empty(S.isAdmin ? 'Δεν υπάρχει κανένα έργο. Πάτα «Νέο έργο», π.χ. «Τοποθέτηση πυροσβεστήρων», και ζήτα από όλους να προσθέσουν προσφορές.' : 'Δεν έχει ανοίξει ακόμη κανένα έργο για προσφορές.')}</div>`;
}

/* ---------- ANNOUNCEMENTS ---------- */
function autoCards() {
  const cur = [...S.periods].sort((a, b) => (b.date || '').localeCompare(a.date || '')).find(p => (p.items || []).length); if (!cur) return '';
  const res = calc(cur, S.apts), rows = res.rows;
  const paidRows = rows.map(r => ({ r, ok: paidFor(r.apt.id, cur.id) >= r.due - 0.004 })), nOk = paidRows.filter(x => x.ok).length;
  const chips = paidRows.map(x => x.ok ? `<span class="pill ok" style="text-decoration:line-through;opacity:.75">${esc(x.r.apt.label)} ${esc(x.r.apt.owner)}</span>` : `<span class="pill warn"><b>${esc(x.r.apt.label)} ${esc(x.r.apt.owner)}</b></span>`).join(' ');
  const items = (cur.items || []).filter(i => +i.amount), un = items.filter(i => !i.paid), pd = items.filter(i => i.paid);
  const unT = r2(un.reduce((s, i) => s + (+i.amount || 0), 0));
  const bills = `<div class="card"><h2>Λογαριασμοί · ${esc(cur.label)}</h2><p class="sm muted" style="margin:4px 0 8px">Ενημερώνεται αυτόματα όταν ο διαχειριστής πληρώνει κάθε λογαριασμό από τα κοινόχρηστα.</p>
    <div class="sm" style="margin-bottom:6px"><b>Εκκρεμούν (${un.length}${un.length ? ' · ' + eur(unT) : ''})</b></div>${un.length ? un.map(i => `<div class="row sp sm"><span>${esc(i.desc)}${attBtn(i)}</span><b class="num">${fmt(i.amount)}</b></div>`).join('') : '<div class="sm muted">Όλοι οι λογαριασμοί έχουν πληρωθεί.</div>'}
    ${pd.length ? `<div class="sm" style="margin:12px 0 6px"><b>Πληρώθηκαν (${pd.length})</b></div>` + pd.map(i => `<div class="row sp sm muted"><span>✓ ${esc(i.desc)} · ${dmy(i.paidDate)}</span><span class="num">${fmt(i.amount)}</span></div>`).join('') : ''}</div>`;
  const pay = `<div class="card"><h2>Πληρωμή κοινοχρήστων · ${esc(cur.label)}</h2><p class="sm muted" style="margin:4px 0 8px">Έχουν πληρώσει ${nOk} από ${rows.length}. Με διαγραφή όσοι έχουν πληρώσει.</p><div style="display:flex;flex-wrap:wrap;gap:6px">${chips}</div></div>`;
  return `<div class="grid g2" style="align-items:start;margin-bottom:14px">${pay}${bills}</div>`;
}

function viewAnn() {
  const list = [...S.ann].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.ts - a.ts);
  const my = myNotices().sort((a, b) => b.ts - a.ts);
  return head('Πίνακας ανακοινώσεων', 'Μόνο ο διαχειριστής δημοσιεύει εδώ.', S.isAdmin ? btn('ann-new', 'Νέα ανακοίνωση', { cls: 'primary', i: 'plus' }) : '') +
    autoCards() + `<div class="grid g2" style="align-items:start"><div class="card"><h2>Ανακοινώσεις</h2>${list.length ? list.map(annItem).join('') : empty('Καμία ανακοίνωση.')}</div>
  <div class="card"><h2>${S.isAdmin ? 'Ειδοποιήσεις που στάλθηκαν' : 'Ειδοποιήσεις για μένα'}</h2>${my.length ? my.slice(0, 40).map(n => `<div class="item"><div class="grow"><div class="ttl">${esc(n.title)}</div><div class="sm" style="white-space:pre-wrap">${esc(n.text)}</div><div class="xs muted">${S.isAdmin ? esc(n.aptId === 'all' ? 'Προς όλους' : (aptById(n.aptId) || {}).label || '') + ' · ' : ''}πριν ${ago(n.ts)}</div></div>${S.isAdmin ? btn('del', '', { id: 'notices/' + n.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' }) : ''}</div>`).join('') : empty('Καμία ειδοποίηση.')}</div></div>`;
}

/* ---------- HEATING ---------- */
function heatPeriods() { return [...S.periods, ...(S.isAdmin ? S.drafts : [])].filter(p => (p.items || []).some(i => i.cat === 'heat') || (p.hours && Object.keys(p.hours).length) || p.readings).sort((a, b) => (b.date || '').localeCompare(a.date || '')); }
function heatPeriod() { const l = heatPeriods(); return l.find(p => p.id === S.sel.heatPeriod) || l[0] || sortedPeriods()[0]; }
function viewHeat() {
  if (!S.building) return noBuilding();
  const cfg = S.heat || { slots: [], tank: {} }, tank = cfg.tank || {}, pct = tank.capacity ? Math.max(0, Math.min(100, 100 * (tank.level || 0) / tank.capacity)) : 0;
  const DN = ['Κυρ', 'Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ'];
  const slots = (cfg.slots || []).map(s => `<div class="item"><div class="grow"><div class="ttl">${esc(s.label || 'Ωράριο')} · ${esc(s.from)}–${esc(s.to)}</div><div class="xs muted">${(s.days || []).length === 7 ? 'Κάθε μέρα' : (s.days || []).map(d => DN[d]).join(', ')}</div></div></div>`).join('') || empty('Δεν έχει οριστεί ωράριο.');
  const p = heatPeriod(), res = p ? calc(p, S.apts) : null, hasHeat = res && (res.tot.parts.heat > 0 || res.tot.hours > 0);
  const fuel = [...S.fuel].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const meter = hasHeat ? `<div class="tw"><table class="t"><thead><tr><th class="l sticky">Διαμ.</th><th class="l">Ονοματεπώνυμο</th><th>Χιλ. θέρμανσης</th><th>Προηγ. ένδειξη</th><th>Τρέχουσα</th><th>Ώρες</th><th>Δαπάνη θέρμανσης</th><th>Φωτο</th></tr></thead><tbody>${res.rows.map(r => { const rd = ((p.readings || {})[r.apt.id]) || {}; return `<tr><td class="l sticky">${esc(r.apt.label)}</td><td class="l">${esc(r.apt.owner)}</td><td>${mills(r.apt.mills.heat)}</td><td>${rd.p ?? '—'}</td><td>${rd.c ?? '—'}</td><td>${r.hours}</td><td><b>${fmt(r.parts.heat)}</b></td><td>${rd.att && (S.isAdmin || r.apt.id === S.myApt) ? `<button class="btn s ghost" data-act="att-view" data-id="${esc(rd.att)}" aria-label="Φωτογραφία ωρομετρητή">${ic('link', 13)}</button>` : ''}</td></tr>`; }).join('')}</tbody><tfoot><tr><td class="l sticky" colspan="2" style="background:var(--bg2)">Σύνολα</td><td>1.000,00</td><td></td><td></td><td>${res.tot.hours}</td><td>${fmt(res.tot.parts.heat)}</td><td></td></tr></tfoot></table></div>` : empty('Όταν καταχωρηθεί δαπάνη θέρμανσης σε κατάσταση, εμφανίζεται εδώ η κατανομή με βάση τα χιλιοστά και τους ωρομετρητές.');
  return head('Θέρμανση', 'Ρολόι καυστήρα, ωράριο, πετρέλαιο και ωρομετρητές.', S.isAdmin ? `<div class="row">${btn('heat-cfg', 'Ωράριο και περίοδος', { i: 'edit' })}${btn('heat-read', 'Ενδείξεις ωρομετρητών', { i: 'heat' })}</div>` : '') +
    `<div class="stack"><div class="grid g2" style="align-items:start"><div class="card"><h2>Ρολόι θέρμανσης</h2><div data-heat style="margin-top:8px">${heatInner()}</div><div class="sm muted" style="margin-top:8px">Περίοδος θέρμανσης: ${dmy(cfg.start)} – ${dmy(cfg.end)}. Η καμπύλη δείχνει τις ώρες λειτουργίας της σημερινής ημέρας.</div></div>
  <div class="card"><h2>Ωράριο καυστήρα</h2>${slots}</div></div>
  <div class="grid g2" style="align-items:start"><div class="card"><div class="row sp"><h2>Δεξαμενή πετρελαίου</h2>${S.isAdmin ? btn('tank', 'Ενημέρωση στάθμης', { cls: 's' }) : ''}</div><div class="row" style="gap:18px;margin-top:10px;align-items:center"><div class="tank" role="img" aria-label="Στάθμη ${Math.round(pct)}%"><i style="height:${pct}%"></i></div><div class="kpi"><span class="v">${Math.round(tank.level || 0)} L</span><span class="s">από ${Math.round(tank.capacity || 0)} L (${Math.round(pct)}%)</span><span class="s">${tank.at ? 'Ενημερώθηκε ' + dmy(new Date(tank.at).toISOString()) : 'Δεν έχει καταχωρηθεί στάθμη'}</span></div></div></div>
  <div class="card"><div class="row sp"><h2>Αγορές πετρελαίου</h2>${S.isAdmin ? btn('fuel-new', 'Νέα αγορά', { cls: 's primary', i: 'plus' }) : ''}</div>${fuel.length ? fuel.slice(0, 8).map(f => `<div class="item"><div class="grow"><div class="ttl">${dmy(f.date)} · ${fmt(f.liters)} L</div><div class="xs muted">${fmt(f.ppl)} €/L${f.supplier ? ' · ' + esc(f.supplier) : ''}${attBtn(f)}</div></div><b class="num">${eur(f.total)}</b>${S.isAdmin ? btn('del', '', { id: 'fuel/' + f.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' }) : ''}</div>`).join('') : empty('Καμία αγορά καταγεγραμμένη.')}</div></div>
  <div>${heatPeriods().length > 1 ? `<div style="margin-bottom:8px">${ymPicker(heatPeriods(), p && p.id, 'heat-sel', 'Περίοδος θέρμανσης')}</div>` : ''}<h2 style="margin-bottom:6px">Κατανομή θέρμανσης${p ? ' · ' + esc(p.label) : ''}</h2>${meter}<p class="xs muted">Κατανομή: ${(p && p.fixedPct != null ? p.fixedPct : cfg.fixedPct ?? 0)}% πάγιο ανά χιλιοστά θέρμανσης και το υπόλοιπο ανάλογα με τις ώρες επί τα χιλιοστά. Χωρίς ενδείξεις, όλο το ποσό μοιράζεται με τα χιλιοστά.</p></div></div>`;
}

/* ---------- LEDGER ---------- */
const attBtn = x => (x.att ? ` <button class="btn s ghost" data-act="att-view" data-id="${esc(x.att)}" aria-label="Δες την απόδειξη">${ic('link', 13)} απόδειξη</button>` : '') + (/^https:\/\//.test(x.url || '') ? ` <a class="btn s ghost" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('link', 13)} σύνδεσμος</a>` : '');
function viewLedger() {
  if (!S.building) return noBuilding();
  const months = [...new Set(S.ledger.map(x => (x.date || '').slice(0, 7)).filter(Boolean))].sort().reverse();
  const lm = S.sel.lm || 'all', lt = S.sel.lt || 'all', years = [...new Set(months.map(m => m.slice(0, 4)))], ly = lm === 'all' ? '' : lm.slice(0, 4);
  const rnd = r2(S.periods.reduce((s, p) => { const t = calc(p, S.apts).tot; return s + (t.due - t.total); }, 0)), roundNote = Math.abs(rnd) >= 0.005 ? `<div class="notice">Τα κοινόχρηστα χρεώνονται στρογγυλοποιημένα στα 10 λεπτά. Από τις στρογγυλοποιήσεις όλων των περιόδων προκύπτει ${rnd > 0 ? 'πλεόνασμα' : 'έλλειμμα'} <b>${eur(Math.abs(rnd))}</b>, που εξηγεί τη μικρή διαφορά εσόδων και εξόδων στο υπόλοιπο του ταμείου.</div>` : '';
  const MON = ['Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος', 'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος'];
  const list = S.ledger.filter(x => (lm === 'all' || (x.date || '').startsWith(lm)) && (lt === 'all' || x.type === lt)).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.ts - a.ts);
  const inn = r2(list.filter(x => x.type === 'in').reduce((s, x) => s + +x.amount, 0)), out = r2(list.filter(x => x.type === 'out').reduce((s, x) => s + +x.amount, 0));
  const byM = months.map(m => { const l = S.ledger.filter(x => (x.date || '').startsWith(m)); const i = r2(l.filter(x => x.type === 'in').reduce((s, x) => s + +x.amount, 0)), o = r2(l.filter(x => x.type === 'out').reduce((s, x) => s + +x.amount, 0)); return `<tr><td class="l">${m.slice(5)}/${m.slice(0, 4)}</td><td>${fmt(i)}</td><td>${fmt(o)}</td><td><b>${fmt(i - o)}</b></td></tr>`; }).join('');
  return head('Ταμείο · βιβλίο εσόδων εξόδων', 'Διαφάνεια για όλους: κάθε είσπραξη και κάθε πληρωμή καταγράφεται εδώ.', `<div class="row">${S.isAdmin ? btn('led-new', 'Νέα κίνηση', { cls: 'primary', i: 'plus' }) : ''}${btn('exp-ledger', 'Excel (CSV)', { i: 'dl' })}</div>`) +
    `<div class="stack"><div class="grid g4">${kpi('Υπόλοιπο ταμείου', eur(cash()), 'Με το αρχικό υπόλοιπο ' + eur((S.building || {}).openingBalance || 0))}${kpi('Έσοδα (επιλογής)', eur(inn))}${kpi('Έξοδα (επιλογής)', eur(out))}${kpi('Καθαρό (επιλογής)', eur(inn - out), '', inn - out < 0 ? 'neg' : '')}</div>
  <div class="row"><div class="ympick"><div class="tabs"><button data-act="led-m" data-id="all" aria-pressed="${lm === 'all'}">Όλα</button>${years.map(y => `<button data-act="led-m" data-id="${y}" aria-pressed="${ly === y}">${y}</button>`).join('')}</div>${ly ? `<select class="ymsel" data-selact="led-m" aria-label="Μήνας"><option value="${ly}"${lm === ly ? ' selected' : ''}>Όλο το ${ly}</option>${months.filter(m => m.startsWith(ly)).map(m => `<option value="${m}"${lm === m ? ' selected' : ''}>${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select>` : ''}</div><div class="tabs">${[['all', 'Όλα'], ['in', 'Έσοδα'], ['out', 'Έξοδα']].map(([k, t]) => `<button data-act="led-t" data-id="${k}" aria-pressed="${lt === k}">${t}</button>`).join('')}</div></div>
  <div class="tw"><table class="t"><thead><tr><th class="l">Ημερομηνία</th><th class="l">Κατηγορία</th><th class="l">Περιγραφή</th>${S.isAdmin ? '<th class="l">Διαμ.</th>' : ''}<th>Έσοδο</th><th>Έξοδο</th><th></th></tr></thead><tbody>${list.map(x => { const pay = x.payId ? S.payments.find(p => p.id === x.payId) : null; return `<tr><td class="l">${dmy(x.date)}</td><td class="l">${esc(x.cat)}</td><td class="l" style="white-space:normal;min-width:180px">${esc(x.desc)}${attBtn(x)}${billBtn(x)}${S.isAdmin && x.type === 'out' && !x.att && !/^https:\/\//.test(x.url || '') ? ' ' + btn('led-rcpt', '+ απόδειξη', { id: x.id, cls: 's ghost' }) : ''}</td>${S.isAdmin ? `<td class="l">${pay ? esc((aptById(pay.aptId) || {}).label || '') : ''}</td>` : ''}<td>${x.type === 'in' ? fmt(x.amount) : ''}</td><td>${x.type === 'out' ? fmt(x.amount) : ''}</td><td>${S.isAdmin && !x.payId ? btn('del', '', { id: 'ledger/' + x.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' }) : ''}</td></tr>`; }).join('') || `<tr><td class="l" colspan="7">Καμία κίνηση.</td></tr>`}</tbody></table></div>
  ${byM ? `<div class="card"><h2>Σύνοψη ανά μήνα</h2><div class="tw" style="margin-top:8px"><table class="t"><thead><tr><th class="l">Μήνας</th><th>Έσοδα</th><th>Έξοδα</th><th>Καθαρό</th></tr></thead><tbody>${byM}</tbody></table></div></div>` : ''}${roundNote}</div>`;
}

/* ---------- MINUTES ---------- */
function viewMinutes() {
  if (!S.building) return noBuilding();
  const list = [...S.minutes].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return head('Πρακτικά Γενικών Συνελεύσεων', 'Το βιβλίο πρακτικών της πολυκατοικίας, με παρόντες και χιλιοστά.', S.isAdmin ? btn('min-new', 'Νέο πρακτικό', { cls: 'primary', i: 'plus' }) : '') +
    `<div class="card" style="padding:4px 16px">${list.length ? list.map(m => { const q = (m.present || []).reduce((s, id) => s + (+((aptById(id) || { mills: {} }).mills.common) || 0), 0); return `<div class="item" style="cursor:pointer" data-act="min-open" data-id="${esc(m.id)}" tabindex="0" role="button"><div class="grow"><div class="ttl">${esc(m.title)}</div><div class="xs muted">${dmy(m.date)} · ${esc(m.kind || 'Γενική Συνέλευση')} · ${(m.present || []).length} παρόντες · ${mills(q)}‰</div></div><span class="pill info">Άνοιγμα</span></div>`; }).join('') : empty('Δεν έχει καταχωρηθεί πρακτικό.')}</div>`;
}

/* ---------- DOCS ---------- */
const DOCCATS = ['Κανονισμός', 'Νόμοι', 'Συμβόλαια και συντήρηση', 'Λοιπά'];
function viewDocs() {
  if (!S.building) return noBuilding();
  const list = [...S.docs].sort((a, b) => b.ts - a.ts), cat = S.sel.dc || 'all';
  const f = list.filter(d => cat === 'all' || d.cat === cat);
  return head('Κανονισμός πολυκατοικίας και νόμοι', 'Ο κανονισμός, η συστατική πράξη και χρήσιμη νομοθεσία, σε ένα μέρος.', S.isAdmin ? btn('doc-new', 'Νέο έγγραφο', { cls: 'primary', i: 'plus' }) : '') +
    `<div class="stack"><div class="row"><div class="tabs"><button data-act="doc-c" data-id="all" aria-pressed="${cat === 'all'}">Όλα</button>${DOCCATS.map(c => `<button data-act="doc-c" data-id="${esc(c)}" aria-pressed="${cat === c}">${esc(c)}</button>`).join('')}</div><input class="btn" style="cursor:text;min-width:180px" type="search" placeholder="Αναζήτηση…" data-filter="doc" aria-label="Αναζήτηση εγγράφων"></div>
  ${f.length ? f.map(d => `<div class="card" data-fi="doc" data-text="${esc((d.title + ' ' + d.text).toLowerCase())}"><div class="row sp"><h2>${esc(d.title)}</h2><span class="pill">${esc(d.cat)}</span></div>${d.text ? `<div class="sm" style="white-space:pre-wrap;margin-top:8px;overflow-wrap:anywhere;max-height:260px;overflow:auto">${esc(d.text)}</div>` : ''}<div class="row" style="margin-top:10px">${/^data:image\//.test(d.file || '') ? `<img src="${esc(d.file)}" alt="${esc(d.fname || d.title)}" style="max-width:100%;max-height:420px;border-radius:10px;border:1px solid var(--line)">` : ''}${d.fid ? `<button class="btn" data-act="file-open" data-id="${esc(d.fid)}" data-name="${esc(d.fname || d.title)}">${ic('file')} Άνοιγμα PDF${d.fname ? ' · ' + esc(d.fname) : ''}</button>` : ''}${/^https:\/\//.test(d.url || '') ? `<a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">${ic('link')}Σύνδεσμος</a>` : ''}${S.isAdmin ? btn('doc-edit', '', { id: d.id, i: 'edit', x: 'aria-label="Επεξεργασία"' }) + btn('del', '', { id: 'docs/' + d.id, cls: 'danger', i: 'trash', x: 'aria-label="Διαγραφή"' }) : ''}</div></div>`).join('') : empty(S.isAdmin ? 'Ανέβασε τον Κανονισμό (PDF ή φωτογραφίες), τη συστατική πράξη ή επικόλλησε το κείμενο νόμων.' : 'Ο διαχειριστής δεν έχει αναρτήσει ακόμη έγγραφα.')}</div>`;
}

/* ---------- APARTMENTS ---------- */
function viewApts() {
  if (!S.building) return noBuilding();
  const ks = ['common', 'lift', 'heat', 'special', 'owner'], sum = k => S.apts.reduce((s, a) => s + (+a.mills[k] || 0), 0);
  const chk = k => { const s = sum(k); return `<td><b>${mills(s)}</b> ${Math.abs(s - 1000) < 0.005 ? '' : '<span class="pill warn">≠1000</span>'}</td>`; };
  return head('Διαμερίσματα και χιλιοστά', 'Ο πίνακας χιλιοστών που χρησιμοποιείται σε κάθε κατάσταση.', S.isAdmin ? btn('apt-new', 'Νέο διαμέρισμα', { cls: 'primary', i: 'plus' }) : '') +
    `<div class="tw"><table class="t"><thead><tr><th class="l sticky">Διαμ.</th><th class="l">Ιδιοκτήτης</th><th class="l">Ένοικος</th><th class="l">Όροφος</th><th>Κοινόχρ.</th><th>Ανελκ.</th><th>Θέρμ.</th><th>Ειδικά</th><th>Ιδιοκτ.</th>${S.isAdmin ? '<th>Αρχικό υπόλοιπο</th><th>Υπόλοιπο</th><th>Λογαριασμός</th><th></th>' : ''}</tr></thead><tbody>${S.apts.sort((a, b) => (a.order || 0) - (b.order || 0)).map(a => `<tr class="${mineApts().some(m => m.id === a.id) ? 'me' : ''}"><td class="l sticky"><b>${esc(a.label)}</b></td><td class="l">${esc(a.owner)}</td><td class="l">${esc(a.tenant || '')}</td><td class="l">${esc(a.floor || '')}</td>${ks.map(k => `<td>${(+a.mills[k] || 0) ? mills(a.mills[k]) : '<span class="z">0,00</span>'}</td>`).join('')}${S.isAdmin ? `<td>${fmt(a.opening || 0)}</td><td><b style="color:${aptBalance(a) > 0.004 ? 'var(--bad)' : 'var(--ok)'}">${fmt(aptBalance(a))}</b></td><td>${a.acct ? '<span class="pill ok">Ενεργός</span>' : '<span class="pill">—</span>'}</td><td>${btn('apt-edit', '', { id: a.id, cls: 's ghost', i: 'edit', x: 'aria-label="Επεξεργασία"' })}</td>` : ''}</tr>`).join('')}</tbody><tfoot><tr><td class="l sticky" colspan="4" style="background:var(--bg2)">Σύνολο</td>${ks.map(chk).join('')}${S.isAdmin ? '<td colspan="4"></td>' : ''}</tr></tfoot></table></div>`;
}

/* ---------- MAINTENANCE & CONTACTS ---------- */
function addMonths(iso, n) { const d = new Date(iso + 'T12:00:00'); d.setMonth(d.getMonth() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function viewMaint() {
  if (!S.building) return noBuilding();
  const T = S.tasks.map(t => { const next = t.last ? addMonths(t.last, +t.every || 12) : null; const days = next ? Math.round((new Date(next + 'T12:00:00') - new Date()) / 864e5) : null; return { t, next, days }; }).sort((a, b) => (a.days ?? -9999) - (b.days ?? -9999));
  const CC = [...new Set(S.contacts.map(c => c.cat))];
  return head('Συντήρηση και επαφές', 'Επαναλαμβανόμενες εργασίες και χρήσιμα τηλέφωνα.', S.isAdmin ? `<div class="row">${btn('task-new', 'Νέα εργασία', { i: 'plus' })}${btn('contact-new', 'Νέα επαφή', { cls: 'primary', i: 'plus' })}</div>` : '') +
    `<div class="grid g2" style="align-items:start"><div class="card"><h2>Πρόγραμμα συντήρησης</h2>${T.length ? T.map(({ t, next, days }) => `<div class="item"><div class="grow"><div class="ttl">${esc(t.title)}</div><div class="xs muted">Κάθε ${t.every} ${+t.every === 1 ? 'μήνα' : 'μήνες'}${t.last ? ' · τελευταία ' + dmy(t.last) : ''}${t.note ? ' · ' + esc(t.note) : ''}</div></div><span class="pill ${days == null ? '' : days < 0 ? 'bad' : days < 30 ? 'warn' : 'ok'}">${days == null ? 'Χωρίς καταγραφή' : days < 0 ? 'Εκπρόθεσμη ' + (-days) + ' ημ' : 'Σε ' + days + ' ημ'}</span>${S.isAdmin ? `<div class="row" style="gap:4px;flex-wrap:nowrap">${btn('task-done', 'Έγινε', { id: t.id, cls: 's', i: 'check' })}${btn('task-edit', '', { id: t.id, cls: 's ghost', i: 'edit', x: 'aria-label="Επεξεργασία"' })}${btn('del', '', { id: 'tasks/' + t.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' })}</div>` : ''}</div>`).join('') : empty('Καμία εργασία.')}</div>
  <div class="card"><h2>Επαφές</h2>${S.contacts.length ? CC.map(c => `<div class="xs muted" style="margin:10px 0 2px;text-transform:uppercase;letter-spacing:.05em">${esc(c)}</div>` + S.contacts.filter(x => x.cat === c).map(x => `<div class="item"><div class="grow"><div class="ttl">${esc(x.name)}</div><div class="sm muted">${esc(x.note || '')}</div></div><b class="num">${esc(x.phone)}</b>${S.isAdmin ? btn('del', '', { id: 'contacts/' + x.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή"' }) : ''}</div>`).join('')).join('') : empty('Πρόσθεσε ηλεκτρολόγο, υδραυλικό, συντηρητή ανελκυστήρα, ΔΕΗ βλαβών.')}</div></div>`;
}

/* ---------- ADMIN ---------- */
function viewAdmin() {
  if (!S.isAdmin) return empty('Η ενότητα είναι μόνο για τον διαχειριστή.');
  const B = S.building || {};
  return head('Διαχείριση', 'Ρυθμίσεις, πρόσβαση ενοίκων και αντίγραφα ασφαλείας.') + `<div class="stack">
  <div class="card"><div class="row sp"><h2>Κωδικοί ενοίκων</h2><span class="pill info">${S.apts.filter(a => a.acct).length} από ${S.apts.length} ενεργοί</span></div><p class="sm muted" style="margin:4px 0 8px">Κάθε διαμέρισμα μπαίνει με τον δικό του κωδικό (6 ψηφία). Ο κωδικός φαίνεται μόνο μία φορά, τη στιγμή της δημιουργίας.</p>${[...S.apts].sort((a, b) => (a.order || 0) - (b.order || 0)).map(a => `<div class="item"><div class="grow"><div class="ttl">${esc(a.label)} · ${esc(a.owner)}</div></div>${a.acct ? '<span class="pill ok">Ενεργός</span>' : '<span class="pill">Χωρίς κωδικό</span>'}${btn('acct-new', a.acct ? 'Νέος λογαριασμός' : 'Δημιουργία κωδικού', { id: a.id, cls: 's' + (a.acct ? '' : ' primary') })}</div>`).join('') || '<p class="muted sm">Φόρτωσε πρώτα τα διαμερίσματα.</p>'}<p class="xs muted" style="margin:8px 0 0">Αν ένας ένοικος ξεχάσει τον κωδικό: Firebase Console → Authentication → Users → διαγραφή του χρήστη «apt-ΣΗΜΑΝΣΗ», και μετά «Νέος λογαριασμός» εδώ.</p></div>
  <div class="grid g2" style="align-items:start"><div class="card stack"><h2>Στοιχεία πολυκατοικίας</h2><div class="sm"><b>${esc(B.name || '')}</b><br>${esc(B.address || '')}, ${esc(B.area || '')} · κωδικός ${esc(B.code || '')}<br>Διαχειριστής: ${esc(B.manager || '')}<br>Αρχικό υπόλοιπο ταμείου: ${eur(B.openingBalance || 0)}<br>Πληρωμή: ${esc(B.payInfo || '—')}</div>${btn('bld-edit', 'Επεξεργασία στοιχείων', { i: 'edit' })}</div>
  <div class="card stack"><h2>Αντίγραφο και καθαρισμός</h2><p class="sm muted" style="margin:0">Λήψη όλων των δεδομένων σε αρχείο JSON. Το chat γεμίζει με τον καιρό, γι' αυτό μπορείς να σβήσεις παλιά μηνύματα.</p><div class="row">${btn('backup', 'Λήψη αντιγράφου (JSON)', { i: 'dl' })}${btn('chat-clean', 'Διαγραφή μηνυμάτων άνω των 90 ημερών', { cls: 'danger' })}</div></div></div>
</div>`;
}

const VIEWS = { home: viewHome, bills: viewBills, chat: viewChat, faults: viewFaults, polls: viewPolls, offers: viewOffers, reserve: viewReserve, ann: viewAnn, heat: viewHeat, ledger: viewLedger, minutes: viewMinutes, docs: viewDocs, apts: viewApts, maint: viewMaint, admin: viewAdmin };
