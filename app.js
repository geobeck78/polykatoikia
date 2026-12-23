'use strict';
const col = p => S.db.collection(p), dref = p => S.db.doc(p);
const parseNum = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const put = (p, d) => dref(p).set(clean(d));
const upsert = async (p, d) => { const s = await dref(p).get(); if (s.exists) await dref(p).update(clean(d)); else await dref(p).set(clean(d)); };
const rm = p => dref(p).delete();
const store = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const setStore = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };

function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3800); }
async function W(fn, ok) {
  try { await fn(); if (ok) toast(ok); return true; }
  catch (e) { console.error(e); toast(e && e.preview ? e.message : e && e.code === 'invalid_argument' ? 'Δεν επιτρέπεται αυτή η ενέργεια ή τα δεδομένα δεν είναι έγκυρα.' : e && e.code === 'quota_exceeded' ? 'Γέμισε ο χώρος αποθήκευσης.' : 'Η ενέργεια απέτυχε. Δοκίμασε ξανά.'); return false; }
}

/* ---------- modal ---------- */
let MR = null;
function openDlg(inner, o = {}) {
  const m = $('#modal'); m.innerHTML = `<${o.form ? 'form' : 'div'} class="dlg ${o.wide ? 'wide' : ''}" id="${o.form ? 'mform' : 'mbox'}" novalidate>${inner}</${o.form ? 'form' : 'div'}>`;
  m.classList.add('open'); const f = $('input,select,textarea', m); if (f && !o.nofocus) setTimeout(() => f.focus(), 30);
}
function closeModal(v = null) { $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; S.openFault = null; const r = MR; MR = null; if (r) r(v); if (S.pending) { S.pending = false; schedule(); } }
const dlgHead = t => `<header><h2>${esc(t)}</h2><button type="button" class="btn ghost s" data-act="mclose" aria-label="Κλείσιμο">${ic('x')}</button></header>`;
function fld(f) {
  const id = 'f_' + f.n, v = f.v ?? '', rq = f.req ? ' required' : '';
  let inp;
  if (f.t === 'textarea') inp = `<textarea id="${id}" name="${f.n}" rows="${f.rows || 4}" placeholder="${esc(f.ph || '')}"${rq}>${esc(v)}</textarea>`;
  else if (f.t === 'select') inp = `<select id="${id}" name="${f.n}">${f.o.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  else if (f.t === 'check') return `<div class="f"><label class="chk" for="${id}"><input type="checkbox" id="${id}" name="${f.n}"${v ? ' checked' : ''}> ${esc(f.l)}</label></div>`;
  else if (f.t === 'checks') return `<div class="f"><label>${esc(f.l)}</label><div class="checks">${f.o.map(([a, b]) => `<label class="chk"><input type="checkbox" name="${f.n}" value="${esc(a)}"${(f.v || []).includes(a) ? ' checked' : ''}> ${esc(b)}</label>`).join('')}</div></div>`;
  else if (f.t === 'file') inp = `<input type="file" id="${id}" name="${f.n}" accept="${esc(f.accept || '')}">`;
  else inp = `<input id="${id}" name="${f.n}" type="${f.t === 'num' ? 'text' : f.t || 'text'}"${f.t === 'num' ? ' inputmode="decimal"' : ''} value="${esc(v)}" placeholder="${esc(f.ph || '')}"${rq}>`;
  return `<div class="f ${f.cls || ''}"><label for="${id}">${esc(f.l)}</label>${inp}${f.h ? `<span class="h">${esc(f.h)}</span>` : ''}</div>`;
}
function fieldsHTML(fields) { let out = '', row = []; const flush = () => { if (row.length) out += `<div class="f2">${row.join('')}</div>`; row = []; }; fields.forEach(f => { if (f.half) row.push(fld(f)); else { flush(); out += fld(f); } if (row.length === 2) flush(); }); flush(); return out; }
function askForm({ title, fields, submit = 'Αποθήκευση', wide, intro, extra }) {
  return new Promise(res => {
    MR = res;
    openDlg(dlgHead(title) + `<div class="bd">${intro ? `<p class="muted sm" style="margin-top:0">${intro}</p>` : ''}${fieldsHTML(fields)}</div><footer>${(extra || []).map(e => `<button type="button" class="btn ${e.cls || ''}" data-extra="${e.k}">${esc(e.l)}</button>`).join('')}<span style="flex:1"></span><button type="button" class="btn" data-act="mclose">Άκυρο</button><button type="submit" class="btn primary">${esc(submit)}</button></footer>`, { form: true, wide });
    const form = $('#mform');
    const collect = () => { const o = {}; fields.forEach(f => { if (f.t === 'check') o[f.n] = form.elements[f.n].checked; else if (f.t === 'checks') o[f.n] = [...form.querySelectorAll(`[name="${f.n}"]:checked`)].map(x => x.value); else if (f.t === 'file') { const fl = form.elements[f.n].files[0]; o[f.n] = fl || null; } else if (f.t === 'num') o[f.n] = parseNum(form.elements[f.n].value); else o[f.n] = form.elements[f.n].value.trim(); }); return o; };
    form.addEventListener('submit', e => { e.preventDefault(); const bad = fields.find(f => f.req && !String(form.elements[f.n].value).trim()); if (bad) { form.elements[bad.n].focus(); toast('Συμπλήρωσε: ' + bad.l); return; } const v = collect(); const r = MR; MR = null; $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; r(v); });
    form.querySelectorAll('[data-extra]').forEach(b => b.addEventListener('click', () => { const r = MR; MR = null; $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; r({ __extra: b.dataset.extra }); }));
  });
}
function confirmBox(msg, label = 'Διαγραφή') {
  return new Promise(res => { MR = res; openDlg(dlgHead('Επιβεβαίωση') + `<div class="bd"><p style="margin:0">${esc(msg)}</p></div><footer><button class="btn" data-act="mclose">Άκυρο</button><button class="btn danger" id="cok">${esc(label)}</button></footer>`, { nofocus: true }); $('#cok').addEventListener('click', () => { const r = MR; MR = null; $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; r(true); }); });
}
function showText(title, text, note) {
  openDlg(dlgHead(title) + `<div class="bd">${note ? `<p class="muted sm" style="margin-top:0">${esc(note)}</p>` : ''}<div class="f"><textarea id="stxt" rows="10" readonly>${esc(text)}</textarea></div></div><footer><button class="btn" data-act="mclose">Κλείσιμο</button><button class="btn primary" data-act="copytxt">${ic('copy')}Αντιγραφή</button></footer>`, { nofocus: true });
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Αντιγράφηκε'); return true; } catch (e) { return false; } }
async function exportFile(name, data) { name = name.replace(/[^\p{L}\p{N}. _-]/gu, ' ').replace(/\s+/g, ' ').trim(); PF.save(name, data); }
const safeName = s => String(s).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();

/* ---------- shell, nav, render ---------- */
function shell() {
  $('#root').innerHTML = `<div class="app"><aside class="side" id="side"></aside><div class="mainwrap"><div class="strip" id="strip"></div><main class="main" id="main" tabindex="-1"></main><p class="foot-note">Βοηθητικό εργαλείο ενημέρωσης και οργάνωσης. Δεν αντικαθιστά την εταιρεία ή το πρόσωπο που είναι υπεύθυνο για την έκδοση των κοινοχρήστων· τα ποσά πρέπει να ελέγχονται πριν την ισχύ τους.</p></div></div><nav class="bottom" id="bottom" aria-label="Κύριο μενού"></nav>`;
}
function unread() {
  const sc = +store('seen_chat') || 0, sa = +store('seen_ann') || 0;
  return {
    chat: S.chat.filter(m => m.ts > sc && m.uid !== S.uid).length,
    ann: (S.isAdmin ? 0 : S.ann.filter(a => a.ts > sa).length) + (S.isAdmin ? 0 : S.notices.filter(n => n.ts > sa && (n.aptId === 'all' || mineApts().some(a => a.id === n.aptId))).length),
    faults: S.isAdmin ? S.faults.filter(f => faultSt(f) === 'new').length : 0
  };
}
function renderNav() {
  const u = unread(), items = NAV.filter(n => !n.admin || S.isAdmin);
  let h = `<div class="brand"><b>${esc((S.building || {}).name || 'Πολυκατοικία')}</b><span>${esc((S.building || {}).address || '')}</span></div><nav class="nav" aria-label="Μενού">`;
  items.forEach(n => { if (n.g) h += `<div class="sep">${esc(n.g)}</div>`; const c = u[n.id]; h += `<button data-act="nav" data-id="${n.id}" ${S.view === n.id ? 'aria-current="page"' : ''}>${ic(n.i)}<span>${esc(n.t)}</span>${c ? `<span class="dot">${c}</span>` : ''}</button>`; });
  h += `</nav><div class="who">${S.isAdmin ? '<b>Διαχειριστής</b><br><span class="xs" style="opacity:.7">Πλήρη δικαιώματα</span>' : mineApts().length ? '<b>' + esc(mineApts().map(a => a.label).join(', ')) + '</b><br><span class="xs" style="opacity:.7">Συνδεδεμένος ένοικος</span>' : '<b>Επισκέπτης</b><br><span class="xs" style="opacity:.7">Δεν έχει συνδεθεί διαμέρισμα</span>'}</div>`;
  $('#side').innerHTML = h;
  const main5 = ['home', 'bills', 'chat', 'faults'];
  $('#bottom').innerHTML = main5.map(id => { const n = NAV.find(x => x.id === id); const c = u[id]; return `<button data-act="nav" data-id="${id}" ${S.view === id ? 'aria-current="page"' : ''}>${ic(n.i)}<span>${esc(n.short || n.t)}</span>${c ? `<span class="dot">${c}</span>` : ''}</button>`; }).join('') + `<button data-act="more" ${!main5.includes(S.view) ? 'aria-current="page"' : ''}>${ic('more')}<span>Περισσότερα</span></button>`;
  const nt = notifs(), nn = nt.filter(x => x.fresh).length;
  $('#strip').innerHTML = `<span class="brandm">${esc((S.building || {}).name || 'Πολυκατοικία')}</span><span class="me-chip">${S.preview ? 'Προβολή ως ' + esc(mineApts()[0] ? mineApts()[0].label : '') + ' (μόνο προβολή)' : S.isAdmin ? 'Διαχειριστής' : mineApts().length ? 'Ένοικος ' + esc(mineApts()[0].label) : ''}</span><button class="btn bell" data-act="bell" aria-label="Ειδοποιήσεις">${ic('bell')}${nn ? `<span class="dot">${nn}</span>` : ''}</button>${S.preview ? '<button class="btn primary" data-act="viewas-off">Επιστροφή στη διαχείριση</button>' : S.isAdmin ? '<button class="btn" data-act="viewas-pick">Προβολή ως ένοικος</button>' : '<button class="btn" data-act="chgpw">Κωδικός</button>'}${S.preview ? '' : '<button class="btn" data-act="logout">Έξοδος</button>'}`;
}
function notifs() {
  const out = [], seen = +store('seen_n') || 0, cur = sortedPeriods()[0];
  if (S.isAdmin) {
    S.reqs.forEach(r => out.push({ t: 'Αίτημα σύνδεσης διαμερίσματος', x: `${r.name || 'Ένοικος'} ζητά το ${(aptById(r.aptId) || {}).label || '?'}`, ts: r.ts, fresh: true, go: 'admin' }));
    S.faults.filter(f => faultSt(f) === 'new').forEach(f => out.push({ t: 'Νέα βλάβη: ' + f.title, x: `${f.place || ''} · ${f.aptLabel || ''}`, ts: f.ts, fresh: true, go: 'faults' }));
    S.tasks.forEach(t => { if (t.last) { const d = Math.round((new Date(addMonths(t.last, +t.every || 12) + 'T12:00:00') - new Date()) / 864e5); if (d < 0) out.push({ t: 'Εκπρόθεσμη εργασία: ' + t.title, x: 'Έχει περάσει η προθεσμία συντήρησης', ts: Date.now(), fresh: false, go: 'maint' }); } });
  } else {
    mineApts().forEach(a => { if (!cur) return; const r = calc(cur, S.apts).rows.find(r => r.apt.id === a.id); if (r && r.due - paidFor(a.id, cur.id) > 0.004) out.push({ t: 'Εκκρεμεί πληρωμή κοινοχρήστων', x: `${a.label}: ${eur(r.due - paidFor(a.id, cur.id))} για ${cur.label}${cur.dueDate ? ' έως ' + dmy(cur.dueDate) : ''}`, ts: Date.now(), fresh: false, go: 'bills' }); });
    S.notices.filter(n => n.aptId === 'all' || mineApts().some(a => a.id === n.aptId)).forEach(n => out.push({ t: n.title, x: n.text, ts: n.ts, fresh: n.ts > seen, go: 'ann' }));
    S.ann.forEach(a => out.push({ t: 'Ανακοίνωση: ' + a.title, x: a.text, ts: a.ts, fresh: a.ts > seen, go: 'ann' }));
  }
  return out.sort((a, b) => b.ts - a.ts);
}
let rq = 0;
function schedule() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; render(); }); }
function render() {
  const main = $('#main'); if (!main) return;
  renderNav();
  if (S.openFault && $('#fbody')) $('#fbody').innerHTML = faultBody(S.openFault);
  if (S.view === 'chat') {
    if (main.dataset.v !== 'chat') { main.innerHTML = viewChat(); main.dataset.v = 'chat'; bindChat(); }
    patchChat(); setStore('seen_chat', Date.now()); return;
  }
  const a = document.activeElement;
  if (a && main.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !(a.dataset && a.dataset.selact)) { S.pending = true; return; }
  const y = window.scrollY;
  main.dataset.v = S.view;
  try { main.innerHTML = (VIEWS[S.view] || viewHome)(); } catch (e) { console.error(e); main.innerHTML = empty('Κάτι πήγε στραβά στην εμφάνιση αυτής της ενότητας.'); }
  if (S.view === 'ann') setStore('seen_ann', Date.now());
  window.scrollTo(0, y);
}
function go(id) {
  if (!NAV.some(n => n.id === id)) id = 'home';
  if (id === 'admin' && !S.isAdmin) id = 'home';
  try { document.activeElement && document.activeElement.blur(); } catch (e) { }
  S.view = id; const m = $('#main'); if (m) { m.dataset.v = ''; } if (location.hash.slice(1) !== id) { try { location.hash = id; } catch (e) { } }
  render(); window.scrollTo(0, 0);
}
function bindChat() {
  const f = $('#chatform'), t = $('#chatin');
  f.addEventListener('submit', e => { e.preventDefault(); sendChat(); });
  t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });
  t.addEventListener('input', () => { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; });
}
async function sendChat() {
  const t = $('#chatin'), text = t.value.trim(); if (!text) return;
  if (!S.uid) { toast('Χρειάζεσαι σύνδεση για να γράψεις.'); return; }
  const a = mineApts()[0];
  t.value = ''; t.style.height = 'auto';
  const ok = await W(() => col('chat').doc().set({ uid: S.uid, n: S.isAdmin ? 'Διαχειριστής' : a ? a.label + ' · ' + a.owner : (S.name || 'Ένοικος'), adm: S.isAdmin, text: text.slice(0, 1000), ts: Date.now() }));
  if (!ok) t.value = text;
}

/* ---------- data subscriptions ---------- */
function subscribe() {
  const db = S.db, slow = setTimeout(() => toast('Η σύνδεση με τα δεδομένα αργεί…'), 10000);
  const done = () => clearTimeout(slow);
  const list = (key, path, q) => { let c = col(path); if (q) c = q(c); return c.onSnapshot(s => { done(); S[key] = s.docs.map(d => ({ ...d.data(), id: d.id })); if (!s.metadata.fromCache) { S.online = true; } S.ready[key] = true; if (key === 'apts' && S.isAdmin) PF.syncPublic(); schedule(); }, e => { done(); S.online = false; console.warn(path, e); }); };
  const cols = [['apts', 'apartments'], ['periods', 'periods'], ['payments', 'payments'], ['ledger', 'ledger'], ['faults', 'faults'], ['fcomments', 'faultComments'], ['polls', 'polls'], ['ballots', 'ballots'], ['ann', 'announcements'], ['notices', 'notices'], ['minutes', 'minutes'], ['docs', 'docs'], ['contacts', 'contacts'], ['tasks', 'tasks'], ['fuel', 'fuel'], ['proposals', 'proposals'], ['offers', 'offers']];
  if (S.isAdmin) cols.push(['drafts', 'drafts']);
  cols.forEach(([k, p]) => list(k, p));
  list('chat', 'chat', c => c.orderBy('ts', 'desc').limit(200));
  col('faultStatus').onSnapshot(s => { S.fstatus = {}; s.docs.forEach(d => S.fstatus[d.id] = d.data()); schedule(); }, () => { });
  dref('building/main').onSnapshot(s => { done(); S.building = s.exists ? s.data() : null; S.ready.building = true; schedule(); }, () => { });
  dref('heating/config').onSnapshot(s => { S.heat = s.exists ? s.data() : null; schedule(); }, () => { });
}

/* ---------- seed ---------- */
async function seed() {
  if (!await confirmBox('Θα φορτωθούν τα στοιχεία της πολυκατοικίας. Συνέχεια;', 'Φόρτωση')) return;
  await W(async () => {
    await put('building/main', SEED.building);
    for (const a of SEED.apts) await put('apartments/' + a.id, a);
    await put('periods/' + SEED.period.id, { ...SEED.period, ts: Date.now() });
    await put('heating/config', SEED.heat);
    for (const t of SEED.tasks) await put('tasks/' + rid(), t);
    await put('announcements/' + rid(), { title: 'Καλώς ήρθατε στην ψηφιακή πολυκατοικία', text: 'Εδώ θα βλέπετε τα κοινόχρηστα, θα συζητάτε στο chat, θα αναφέρετε βλάβες και θα ψηφίζετε. Συνδέστε το διαμέρισμά σας από την Επισκόπηση.', level: 'info', pin: true, ts: Date.now() });
  }, 'Τα στοιχεία φορτώθηκαν');
}

/* ---------- period editor ---------- */
let PE = null;
const catOpts = () => CATS.map(c => [c.k, c.t]);
function peHTML() {
  const E = PE, tot = E.items.reduce((s, i) => s + (+i.amount || 0), 0);
  return dlgHead(E.isNew ? 'Νέα περίοδος κοινοχρήστων' : 'Επεξεργασία: ' + E.label) + `<div class="bd">
  <div class="f2"><div class="f"><label for="pe_label">Περίοδος</label><input id="pe_label" value="${esc(E.label)}" placeholder="π.χ. Νοέμβριος–Δεκέμβριος 2026"></div><div class="f"><label for="pe_date">Ημερομηνία κατάστασης</label><input id="pe_date" type="date" value="${esc(E.date)}"></div></div>
  <div class="f2"><div class="f"><label for="pe_dueDate">Είσπραξη έως</label><input id="pe_dueDate" type="date" value="${esc(E.dueDate || '')}"></div><div class="f"><label for="pe_fixedPct">Πάγιο θέρμανσης %</label><input id="pe_fixedPct" inputmode="decimal" value="${esc(E.fixedPct)}"><span class="h">Το υπόλοιπο μοιράζεται με βάση τις ώρες των ωρομετρητών.</span></div></div>
  <div class="f2" style="align-items:end"><label class="chk" style="margin:4px 0 10px"><input type="checkbox" id="pe_settle"${E.settle ? ' checked' : ''}> Εκκαθάριση θέρμανσης: συμψηφισμός προκαταβολών</label><div class="f"><label for="pe_season">Χειμερινή περίοδος προκαταβολών</label><input id="pe_season" value="${esc(E.season || seasonOf(E.date))}" placeholder="π.χ. 2026–2027"><span class="h">Συμψηφίζονται μόνο προκαταβολές με την ίδια περίοδο.</span></div></div>
  <details style="margin:0 0 10px"${(E.excl || []).length ? ' open' : ''}><summary class="sm" style="cursor:pointer"><b>Διαμερίσματα που συμμετέχουν στην περίοδο</b>${(E.excl || []).length ? ' · εκτός: ' + (E.excl || []).map(id => esc((aptById(id) || {}).label || id)).join(', ') : ' · όλα'}</summary><p class="xs muted" style="margin:6px 0">Ξε-τσέκαρε ένα διαμέρισμα αν δεν υπήρχε ιδιοκτήτης ή δεν συμμετείχε εκείνη την περίοδο (π.χ. νέος ιδιοκτήτης που ήρθε αργότερα). Τα χιλιοστά μοιράζονται μόνο στα διαμερίσματα που μένουν τσεκαρισμένα.</p><div style="display:flex;flex-wrap:wrap;gap:6px 14px">${S.apts.map(x => `<label class="chk"><input type="checkbox" data-pe-ex="${esc(x.id)}"${(E.excl || []).includes(x.id) ? '' : ' checked'}> ${esc(x.label)} ${esc(x.owner)}</label>`).join('')}</div></details>
  <details style="margin:0 0 10px"${(E.eqExtra || []).length ? ' open' : ''}><summary class="sm" style="cursor:pointer"><b>Ισόποσα: σε ποια διαμερίσματα πάνε τα περισσεύματα λεπτά</b>${(E.eqExtra || []).length ? ' · ' + (E.eqExtra || []).map(id => esc((aptById(id) || {}).label || id)).join(', ') : ' · αυτόματα'}</summary><p class="xs muted" style="margin:6px 0">Όταν ένα ισόποσο ποσό δεν διαιρείται ακριβώς (π.χ. 12,00 € ÷ 13), τα λεπτά που περισσεύουν δίνονται σε μερικά διαμερίσματα. Τσέκαρε εδώ όσα τα παίρνουν στο φύλλο του λογιστηρίου, για να βγαίνουν τα ίδια ποσά. Αν δεν τσεκάρεις τίποτα, μπαίνουν με τη σειρά των διαμερισμάτων.</p><div style="display:flex;flex-wrap:wrap;gap:6px 14px">${S.apts.map(x => `<label class="chk"><input type="checkbox" data-pe-eq="${esc(x.id)}"${(E.eqExtra || []).includes(x.id) ? ' checked' : ''}> ${esc(x.label)}</label>`).join('')}</div></details>
  <h3 style="margin:6px 0">Δαπάνες</h3><div id="pe_items">${E.items.map((it, i) => `<div class="pe-row"><select data-pe="cat" data-i="${i}" aria-label="Κατηγορία">${catOpts().map(([k, t]) => `<option value="${k}"${k === it.cat ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><input data-pe="desc" data-i="${i}" value="${esc(it.desc)}" placeholder="Περιγραφή (π.χ. ΔΕΗ)" aria-label="Περιγραφή"><input data-pe="amount" data-i="${i}" inputmode="decimal" value="${it.amount === '' ? '' : esc(it.amount)}" placeholder="0,00" aria-label="Ποσό"><button type="button" class="btn s ghost danger" data-act="pe-rm" data-id="${i}" aria-label="Αφαίρεση">${ic('x', 15)}</button></div><div class="pe-att xs muted" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:-2px 0 8px 4px"><span>${ic('link', 14)} Λογαριασμός:</span><input type="file" accept="image/*,application/pdf" data-pe-file data-i="${i}" aria-label="Φωτογραφία λογαριασμού" style="max-width:210px"><input data-pe="url" data-i="${i}" value="${esc(it.url || '')}" placeholder="ή σύνδεσμος https://… (PDF στο Drive)" aria-label="Σύνδεσμος λογαριασμού" style="flex:1;min-width:170px">${it.att ? `<b style="color:var(--ok)">✓ έχει φωτογραφία</b> <button type="button" class="btn s ghost danger" data-act="pe-attrm" data-id="${i}">Αφαίρεση</button>` : ''}</div>`).join('')}</div>
  <div class="row sp" style="margin-top:8px"><span class="row"><button type="button" class="btn s" data-act="pe-add">${ic('plus')}Νέα δαπάνη</button><button type="button" class="btn s" data-act="pe-res">${ic('plus')}Δόση αποθεματικού</button></span><b>Σύνολο: <span id="pe_tot" class="num">${fmt(tot)}</span> €</b></div>
  <p class="xs muted">Κοινόχρηστα, ανελκυστήρας, θέρμανση, ειδικές και δαπάνες ιδιοκτητών μοιράζονται με τα αντίστοιχα χιλιοστά. Τα ισόποσα μοιράζονται ίσα σε όλα τα διαμερίσματα.</p></div>
  <footer>${E.isNew || E.draft ? `<button type="button" class="btn" data-act="pe-save" data-id="draft">Αποθήκευση ως πρόχειρο</button><button type="button" class="btn primary" data-act="pe-save" data-id="post">Αποθήκευση και ανάρτηση</button>` : `<button type="button" class="btn primary" data-act="pe-save" data-id="post">Αποθήκευση</button>`}</footer>`;
}
function peRead() {
  $$('[data-pe]').forEach(el => { const i = +el.dataset.i, k = el.dataset.pe; if (PE.items[i]) PE.items[i][k] = k === 'amount' ? el.value : el.value; });
  ['label', 'date', 'dueDate', 'fixedPct'].forEach(k => { const el = $('#pe_' + k); if (el) PE[k] = el.value; });
  if ($('[data-pe-eq]') || $('[data-pe-ex]')) PE.eqExtra = $$('[data-pe-eq]').filter(el => el.checked).map(el => el.dataset.peEq);
  if ($('[data-pe-ex]')) PE.excl = $$('[data-pe-ex]').filter(el => !el.checked).map(el => el.dataset.peEx);
  const sc = $('#pe_settle'); if (sc) PE.settle = sc.checked; const se = $('#pe_season'); if (se) PE.season = se.value.trim();
}
function periodEdit(p, draft) {
  PE = p ? { id: p.id, isNew: false, draft, label: p.label, date: p.date, dueDate: p.dueDate || '', fixedPct: p.fixedPct ?? 0, settle: !!p.settle, season: p.season || '', excl: p.excl || [], eqExtra: p.eqExtra || [], items: (p.items || []).map(i => ({ ...i })), hours: p.hours, readings: p.readings }
    : { id: 'p_' + rid(), isNew: true, draft: true, label: '', date: todayISO(), dueDate: '', fixedPct: S.heat?.fixedPct ?? 0, items: [{ cat: 'common', desc: 'ΔΕΗ', amount: '' }, { cat: 'common', desc: 'Καθαρίστρια', amount: '' }] };
  openDlg(peHTML(), { wide: true, nofocus: true });
}
async function peSave(mode) {
  peRead(); const E = PE;
  if (!E.label.trim()) { toast('Γράψε την περίοδο.'); return; }
  const items = E.items.map(i => ({ cat: i.cat, desc: String(i.desc || '').trim() || catName(i.cat), amount: parseNum(i.amount), paid: !!i.paid, paidDate: i.paidDate || '', att: i.att || '', url: /^https:\/\//.test(String(i.url || '').trim()) ? String(i.url).trim() : '' })).filter(i => i.amount);
  if (!items.length) { toast('Πρόσθεσε τουλάχιστον μία δαπάνη.'); return; }
  const doc = clean({ label: E.label.trim(), date: E.date || todayISO(), dueDate: E.dueDate || '', fixedPct: (String(E.fixedPct ?? '').trim() === '' || isNaN(parseNum(E.fixedPct))) ? 0 : Math.min(100, Math.max(0, parseNum(E.fixedPct))), items, excl: E.excl || [], eqExtra: E.eqExtra || [], settle: !!E.settle, season: E.settle ? (E.season || seasonOf(E.date)) : '', hours: E.hours || {}, readings: E.readings || {}, ts: Date.now() });
  const ok = await W(async () => { if (mode === 'draft') { await put('drafts/' + E.id, doc); } else { await put('periods/' + E.id, doc); if (S.drafts.some(d => d.id === E.id)) await rm('drafts/' + E.id); } }, mode === 'draft' ? 'Αποθηκεύτηκε ως πρόχειρο' : 'Η κατάσταση αναρτήθηκε');
  if (ok) { S.sel.period = E.id; closeModal(); }
}
const findPeriod = id => S.periods.find(p => p.id === id) || S.drafts.find(p => p.id === id);

/* ---------- fault modal ---------- */
function faultBody(id) {
  const f = S.faults.find(x => x.id === id); if (!f) return '<p class="muted">Η αναφορά δεν υπάρχει πια.</p>';
  const st = S.fstatus[id] || {}, S1 = ST[st.status || 'new'], cm = S.fcomments.filter(c => c.fid === id).sort((a, b) => a.ts - b.ts);
  return `<div class="row" style="gap:8px"><span class="pill ${S1[1]}">${S1[0]}</span><span class="pill">${esc(f.place || '')}</span><span class="pill ${{ high: 'bad', normal: 'warn', low: 'ok' }[f.urgency || 'normal']}">${{ high: 'Επείγον', normal: 'Κανονική', low: 'Χαμηλή' }[f.urgency || 'normal']}</span></div>
  <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(f.desc || '')}</p> ${/^data:image\//.test(f.img || '') ? `<img src="${esc(f.img)}" alt="Φωτογραφία βλάβης" style="max-width:100%;max-height:300px;border-radius:10px;border:1px solid var(--line)">` : ''}
  <div class="xs muted">${esc(f.aptLabel || 'Ένοικος')} · ${dmy(new Date(f.ts).toISOString())} ${tm(f.ts)}</div>
  ${st.hist && st.hist.length ? `<h3 style="margin:14px 0 6px">Πορεία</h3><div class="timeline">${st.hist.map(h => `<div><span class="pill ${ST[h.s][1]}">${ST[h.s][0]}</span> <span class="xs muted">${dmy(new Date(h.ts).toISOString())}</span>${h.note ? `<div class="sm">${esc(h.note)}</div>` : ''}</div>`).join('')}</div>` : ''}
  <h3 style="margin:14px 0 6px">Σχόλια</h3>${cm.length ? cm.map(c => `<div class="item"><div class="grow"><div class="xs muted"><b>${esc(c.adm ? 'Διαχειριστής' : c.n || 'Ένοικος')}</b> · πριν ${ago(c.ts)}</div><div class="sm" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(c.text)}</div></div>${(c.uid === S.uid || S.isAdmin) ? btn('del', '', { id: 'faultComments/' + c.id, cls: 's ghost danger', i: 'trash', x: 'aria-label="Διαγραφή σχολίου"' }) : ''}</div>`).join('') : '<p class="muted sm">Κανένα σχόλιο ακόμη.</p>'}`;
}
function faultOpen(id) {
  S.openFault = id;
  const f = S.faults.find(x => x.id === id); if (!f) return;
  openDlg(dlgHead(f.title) + `<div class="bd"><div id="fbody">${faultBody(id)}</div>
  <form id="cform" class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="ctext" placeholder="Γράψε σχόλιο…" style="flex:1;border:1px solid var(--line);background:var(--bg);border-radius:9px;padding:8px 10px" aria-label="Σχόλιο"><button class="btn primary" type="submit">${ic('send')}</button></form>
  ${S.isAdmin ? `<div class="card" style="margin-top:14px"><h3>Ενημέρωση κατάστασης</h3><div class="row" style="margin-top:8px"><select id="fst" class="btn" aria-label="Κατάσταση">${Object.entries(ST).map(([k, v]) => `<option value="${k}"${(S.fstatus[id] || {}).status === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select><input id="fnote" placeholder="Σημείωση (π.χ. ήρθε ο τεχνικός)" style="flex:1;min-width:160px;border:1px solid var(--line);background:var(--bg);border-radius:9px;padding:8px 10px"><button class="btn primary" data-act="fault-st" data-id="${esc(id)}">Ενημέρωση</button></div></div>` : ''}</div>
  <footer>${S.isAdmin ? `<button class="btn danger" data-act="fault-del" data-id="${esc(id)}">Διαγραφή αναφοράς</button>` : ''}<span style="flex:1"></span><button class="btn" data-act="mclose">Κλείσιμο</button></footer>`, { nofocus: true, wide: false });
  S.openFault = id;
  $('#cform').addEventListener('submit', async e => {
    e.preventDefault(); const t = $('#ctext').value.trim(); if (!t) return; if (!S.uid) { toast('Χρειάζεσαι σύνδεση.'); return; }
    const a = mineApts()[0]; $('#ctext').value = '';
    await W(() => col('faultComments').doc().set({ fid: id, uid: S.uid, n: a ? a.label + ' · ' + a.owner : (S.name || 'Ένοικος'), adm: S.isAdmin, text: t.slice(0, 600), ts: Date.now() }));
  });
}

/* ---------- actions ---------- */
const PLACES = ['Είσοδος', 'Σκάλα', 'Ανελκυστήρας', 'Ταράτσα', 'Λεβητοστάσιο', 'Πάρκινγκ', 'Αυλή', 'Φωτισμός κοινόχρηστων', 'Άλλο'];
const remText = (a, bal, p) => `Αγαπητέ/ή ${a.owner}, το υπόλοιπο κοινοχρήστων για το διαμέρισμα ${a.label} είναι ${eur(bal)}${p && p.dueDate ? ' (προθεσμία ' + dmy(p.dueDate) + ')' : ''}. Παρακαλούμε για την εξόφλησή του.${(S.building || {}).payInfo ? ' Τρόπος πληρωμής: ' + S.building.payInfo + '.' : ''} Ευχαριστούμε, ο διαχειριστής.`;
const ACT = {
  nav: el => { closeModal(); go(el.dataset.id); },
  mclose: () => closeModal(),
  more: () => { openDlg(dlgHead('Μενού') + `<div class="bd">${NAV.filter(n => !n.admin || S.isAdmin).map(n => `<button class="btn" style="width:100%;margin-bottom:6px;justify-content:flex-start" data-act="nav" data-id="${n.id}">${ic(n.i)}${esc(n.t)}</button>`).join('')}</div>`, { nofocus: true }); },
  copytxt: async () => { const t = $('#stxt'); if (!await copyText(t.value)) { t.select(); toast('Επέλεξε και αντίγραψε (Ctrl+C)'); } },
  bell: () => {
    const n = notifs(); setStore('seen_n', Date.now());
    openDlg(dlgHead('Ειδοποιήσεις') + `<div class="bd">${n.length ? n.slice(0, 40).map(x => `<div class="item" style="cursor:pointer" data-act="goclose" data-id="${x.go}" tabindex="0" role="button"><div class="grow"><div class="ttl">${esc(x.t)}</div><div class="sm muted" style="white-space:pre-wrap">${esc(x.x)}</div></div>${x.fresh ? '<span class="pill warn">νέο</span>' : ''}</div>`).join('') : empty('Δεν υπάρχουν ειδοποιήσεις.')}</div>`, { nofocus: true });
    schedule();
  },
  goclose: el => { closeModal(); go(el.dataset.id); },
  seed,
  del: async el => { const path = el.dataset.id; if (!path.startsWith('chat/') && !await confirmBox('Να διαγραφεί οριστικά;')) return; await W(() => rm(path)); },

  /* periods */
  'period-sel': el => { S.sel.period = el.dataset.id; schedule(); },
  'period-new': () => periodEdit(null),
  'period-edit': el => { const p = findPeriod(el.dataset.id); periodEdit(p, S.drafts.some(d => d.id === p.id)); },
  'res-cfg': async () => { const B = S.building || {}, c = B.reserve || {}; const v = await askForm({ title: 'Αποθεματικό', fields: [{ n: 'target', l: 'Στόχος (€) που θέλουμε να συγκεντρώσουμε', t: 'num', v: c.target ? String(c.target).replace('.', ',') : '' }, { n: 'installment', l: 'Δόση ανά περίοδο κοινοχρήστων (€)', t: 'num', v: c.installment ? String(c.installment).replace('.', ',') : '', h: 'Μοιράζεται με βάση τα χιλιοστά κοινοχρήστων. Όταν φτάσουμε τον στόχο, η προτεινόμενη δόση γίνεται 0.' }, { n: 'note', l: 'Σημείωση (σκοπός)', v: c.note }] }); if (v) await W(() => put('building/main', { ...B, reserve: { target: v.target || 0, installment: v.installment || 0, note: v.note || '' } }), 'Αποθηκεύτηκε'); },
  'res-use': async () => { const R = reserveState(), v = await askForm({ title: 'Χρήση αποθεματικού', intro: 'Καταγράφεται ως έξοδο στο Ταμείο και μειώνει το αποθεματικό. Υπόλοιπο τώρα: ' + fmt(R.bal) + ' €.', fields: [{ n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'amount', l: 'Ποσό (€)', t: 'num', req: true, half: true }, { n: 'desc', l: 'Σκοπός', req: true, ph: 'π.χ. Πυροσβεστήρες' }, { n: 'receipt', l: 'Απόδειξη (φωτογραφία ή PDF)', t: 'file', accept: attAccept }] }); if (!v || !(v.amount > 0)) return; await W(async () => { let att = ''; if (v.receipt) att = await saveAttachment(v.receipt); await put('ledger/R_' + rid(), { date: v.date, type: 'out', cat: 'Αποθεματικό', desc: 'Από αποθεματικό: ' + v.desc, amount: v.amount, att, res: true, ts: Date.now() }); }, 'Καταγράφηκε'); },
  'pe-res': () => { peRead(); const R = reserveState(); const amt = R.nextAmt || R.inst; if (!amt) { toast('Όρισε πρώτα στόχο και δόση από την καρτέλα Αποθεματικό.'); return; } PE.items.push({ cat: 'reserve', desc: 'Δόση αποθεματικού', amount: String(amt).replace('.', ',') }); $('.dlg').innerHTML = peHTML(); },
  'pe-add': () => { peRead(); PE.items.push({ cat: 'common', desc: '', amount: '' }); $('.dlg').innerHTML = peHTML(); },
  'pe-rm': el => { peRead(); PE.items.splice(+el.dataset.id, 1); $('.dlg').innerHTML = peHTML(); },
  'pe-save': el => peSave(el.dataset.id),
  'pe-attrm': el => { peRead(); PE.items[+el.dataset.id].att = ''; $('.dlg').innerHTML = peHTML(); },
  'att-view': async el => { if (String(el.dataset.id).startsWith('F:')) return ACT['file-open']({ dataset: { id: el.dataset.id.slice(2), name: 'Συνημμένο.pdf' } }); openDlg(dlgHead('Λογαριασμός') + '<div class="bd"><p class="muted">Φόρτωση…</p></div>', { nofocus: true }); try { const s = await dref('attachments/' + el.dataset.id).get(), d = s.exists ? s.data() : null; $('.dlg .bd').innerHTML = d && /^data:image\//.test(d.data || '') ? `<img src="${esc(d.data)}" alt="Λογαριασμός" style="max-width:100%;border-radius:10px;border:1px solid var(--line)">` : '<p>Δεν βρέθηκε το συνημμένο.</p>'; } catch (e) { $('.dlg .bd').innerHTML = '<p>Δεν ήταν δυνατή η φόρτωση.</p>'; } },
  'period-post': async el => { const p = S.drafts.find(d => d.id === el.dataset.id); if (!p) return; const { id, ...d } = p; await W(async () => { await put('periods/' + id, d); await rm('drafts/' + id); }, 'Η κατάσταση αναρτήθηκε στους ενοίκους'); },
  'period-unpost': async el => { const p = S.periods.find(d => d.id === el.dataset.id); if (!p) return; if (!await confirmBox('Η κατάσταση θα γίνει πρόχειρο και δεν θα την βλέπουν οι ένοικοι.', 'Απόσυρση')) return; const { id, ...d } = p; await W(async () => { await put('drafts/' + id, d); await rm('periods/' + id); }, 'Αποσύρθηκε'); },
  'period-del': async el => { const id = el.dataset.id; if (!await confirmBox('Θα διαγραφεί η περίοδος μαζί με τις πληρωμές της. Συνέχεια;')) return; await W(async () => { for (const x of S.payments.filter(p => p.periodId === id)) { await rm('payments/' + x.id); await rm('ledger/L_' + x.id); } await rm('periods/' + id); await rm('drafts/' + id); S.sel.period = null; }, 'Διαγράφηκε'); },

  /* payments */
  'pay-new': async el => {
    const [pid, aid] = el.dataset.id.split('|'), p = findPeriod(pid), a = aptById(aid); const r = calc(p, S.apts).rows.find(r => r.apt.id === aid), left = Math.max(0, r2(r.due - paidFor(aid, pid)));
    const v = await askForm({ title: `Πληρωμή · ${a.label} ${a.owner}`, intro: esc(p.label), fields: [{ n: 'amount', l: 'Ποσό (€)', t: 'num', v: left ? String(left).replace('.', ',') : '', req: true, half: true }, { n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'method', l: 'Τρόπος', t: 'select', o: [['Μετρητά', 'Μετρητά'], ['Κατάθεση', 'Τραπεζική κατάθεση'], ['Άλλο', 'Άλλο']] }, { n: 'note', l: 'Σημείωση', t: 'text' }], submit: 'Καταχώρηση' });
    if (!v || !(v.amount > 0)) return; const id = rid();
    await W(async () => { await put('payments/' + id, { aptId: aid, periodId: pid, amount: v.amount, date: v.date, method: v.method, note: v.note, ts: Date.now() }); await put('ledger/L_' + id, { date: v.date, type: 'in', cat: 'Είσπραξη κοινοχρήστων', desc: 'Είσπραξη κοινοχρήστων ' + p.label, amount: v.amount, payId: id, ts: Date.now() }); }, 'Η πληρωμή καταχωρήθηκε');
  },
  'refund': async el => {
    const [aid, pid] = el.dataset.id.split('|'), p = findPeriod(pid), a = aptById(aid); const r = calc(p, S.apts).rows.find(r => r.apt.id === aid), over = Math.max(0, r2(paidFor(aid, pid) - r.due));
    if (!over) { toast('Δεν υπάρχει ποσό προς επιστροφή.'); return; }
    const v = await askForm({ title: `Επιστροφή χρημάτων · ${a.label} ${a.owner}`, intro: 'Καταγράφει ότι επέστρεψες χρήματα στον ένοικο. Μπαίνει ως έξοδο στο Ταμείο και μηδενίζει το υπόλοιπο της περιόδου.', fields: [{ n: 'amount', l: 'Ποσό επιστροφής (€)', t: 'num', v: String(over).replace('.', ','), req: true, half: true }, { n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'method', l: 'Τρόπος', t: 'select', o: [['Μετρητά', 'Μετρητά'], ['Κατάθεση', 'Τραπεζική κατάθεση'], ['Άλλο', 'Άλλο']] }, { n: 'note', l: 'Σημείωση', ph: 'π.χ. επιστροφή προκαταβολής θέρμανσης' }], submit: 'Καταχώρηση επιστροφής' });
    if (!v || !(v.amount > 0)) return; const id = rid();
    await W(async () => { await put('payments/' + id, { aptId: aid, periodId: pid, amount: -v.amount, date: v.date, method: v.method, note: v.note || 'Επιστροφή', refund: true, ts: Date.now() }); await put('ledger/L_' + id, { date: v.date, type: 'out', cat: 'Επιστροφή χρημάτων', desc: 'Επιστροφή χρημάτων ' + a.label + ' · ' + p.label, amount: v.amount, payId: id, ts: Date.now() }); }, 'Η επιστροφή καταχωρήθηκε');
  },
  'item-pay': async el => {
    const [pid, idx] = el.dataset.id.split('|'), p = S.periods.find(x => x.id === pid); if (!p) return;
    const items = (p.items || []).map(x => ({ ...x })), it = items[+idx]; if (!it) return; const lid = 'E_' + pid + '_' + idx, wasPaid = !!it.paid;
    let rc = null; if (!wasPaid) { rc = await askForm({ title: 'Πληρώθηκε: ' + it.desc, intro: 'Πρόσθεσε, αν θέλεις, την <b>απόδειξη πληρωμής</b> (π.χ. της τράπεζας ή του ταμείου). Το ειδοποιητήριο του λογαριασμού μένει στα Κοινόχρηστα. Μπορείς να προσθέσεις την απόδειξη και αργότερα από το Ταμείο.', fields: [{ n: 'date', l: 'Ημερομηνία πληρωμής', t: 'date', v: todayISO() }, { n: 'receipt', l: 'Απόδειξη πληρωμής (φωτογραφία ή PDF)', t: 'file', accept: attAccept }, { n: 'rurl', l: 'ή σύνδεσμος απόδειξης (https://…)' }], submit: 'Σημείωση ως πληρωμένο' }); if (!rc) return; }
    await W(async () => {
      if (!it.paid) {
        it.paid = true; it.paidDate = rc.date || todayISO(); let ratt = ''; if (rc.receipt) ratt = await saveAttachment(rc.receipt);
        await put('ledger/' + lid, { date: it.paidDate, type: 'out', cat: catName(it.cat), desc: 'Πληρωμή: ' + it.desc + ' (' + p.label + ')', amount: it.amount, att: ratt, url: /^https:\/\//.test(rc.rurl || '') ? rc.rurl : '', batt: it.att || '', burl: it.url || '', ts: Date.now() });
        await put('announcements/AUTO_' + lid, { title: 'Πληρώθηκε: ' + it.desc, text: `Πληρώθηκε από τα κοινόχρηστα ο λογαριασμός «${it.desc}» ποσού ${fmt(it.amount)} € στις ${dmy(it.paidDate)}.`, level: 'info', pin: false, auto: true, ts: Date.now() });
      } else { it.paid = false; it.paidDate = ''; await rm('ledger/' + lid); await rm('announcements/AUTO_' + lid); }
      await dref('periods/' + pid).update({ items });
    }, wasPaid ? 'Αναιρέθηκε' : 'Σημειώθηκε ως πληρωμένο');
  },
  'viewas-pick': async () => { const v = await askForm({ title: 'Προβολή ως ένοικος', intro: 'Βλέπεις την εφαρμογή όπως τη βλέπει ο ένοικος του διαμερίσματος. Είναι μόνο προβολή: δεν γίνεται καμία αλλαγή.', fields: [{ n: 'apt', l: 'Διαμέρισμα', t: 'select', o: S.apts.map(x => [x.id, x.label + ' · ' + x.owner]) }], submit: 'Προβολή' }); if (!v || !v.apt) return; S.preview = true; S.isAdmin = false; S.myApt = v.apt; shell(); go('home'); },
  'viewas-off': () => { S.preview = false; S.isAdmin = true; S.myApt = null; shell(); go('home'); },
  'led-rcpt': async el => { const v = await askForm({ title: 'Απόδειξη πληρωμής', fields: [{ n: 'receipt', l: 'Φωτογραφία ή PDF', t: 'file', accept: attAccept }, { n: 'rurl', l: 'ή σύνδεσμος (https://…)' }] }); if (!v || (!v.receipt && !/^https:\/\//.test(v.rurl || ''))) return; await W(async () => { const ex = {}; if (v.receipt) ex.att = await saveAttachment(v.receipt); if (/^https:\/\//.test(v.rurl || '')) ex.url = v.rurl; await dref('ledger/' + el.dataset.id).update(ex); }, 'Η απόδειξη προστέθηκε'); },
  'doc-img': async el => { openDlg(dlgHead('Φωτογραφία') + '<div class="bd"><p class="muted">Φόρτωση…</p></div><footer><span style="flex:1"></span><button class="btn" data-act="mclose">Κλείσιμο</button></footer>', { nofocus: true }); try { const s = await dref(el.dataset.id).get(), d = s.exists ? s.data() : null; $('.dlg .bd').innerHTML = d && /^data:image\//.test(d.file || '') ? `<img src="${esc(d.file)}" alt="" style="max-width:100%;border-radius:10px;border:1px solid var(--line)">` : '<p>Δεν βρέθηκε η φωτογραφία.</p>'; } catch (e) { $('.dlg .bd').innerHTML = '<p>Δεν ήταν δυνατή η φόρτωση.</p>'; } },
  'file-open': async el => { const nm = el.dataset.name || 'Αρχείο.pdf'; openDlg(dlgHead(nm) + '<div class="bd"><p class="muted">Φόρτωση αρχείου…</p></div><footer><span style="flex:1"></span><button class="btn" data-act="mclose">Κλείσιμο</button></footer>', { nofocus: true }); try { const u = await PF.files.blobUrl(el.dataset.id); $('.dlg .bd').innerHTML = `<p style="margin-top:0">Το αρχείο είναι έτοιμο.</p><div class="row"><a class="btn primary" href="${u}" target="_blank" rel="noopener">Άνοιγμα</a><a class="btn" href="${u}" download="${esc(nm)}">Λήψη</a></div>`; } catch (e) { $('.dlg .bd').innerHTML = `<p>${esc(e.message || 'Δεν ήταν δυνατή η φόρτωση.')}</p>`; } },
  'prop-new': () => propForm(null), 'prop-edit': el => propForm(S.proposals.find(x => x.id === el.dataset.id)),
  'prop-del': async el => { if (!await confirmBox('Να διαγραφεί το έργο και όλες οι προσφορές του;')) return; const id = el.dataset.id; await W(async () => { for (const o of S.offers.filter(x => x.pid === id)) await rm('offers/' + o.id); await rm('proposals/' + id); }); },
  'prop-win': async el => { const [pid, oid] = el.dataset.id.split('|'), p = S.proposals.find(x => x.id === pid); await W(() => dref('proposals/' + pid).update(p.winner === oid ? { winner: '', status: p.pollId ? 'voting' : 'open' } : { winner: oid, status: 'approved' })); },
  'prop-poll': async el => { const p = S.proposals.find(x => x.id === el.dataset.id), offs = S.offers.filter(o => o.pid === p.id).sort((x, y) => (+x.amount || 0) - (+y.amount || 0)); if (offs.length < 2) { toast('Χρειάζονται τουλάχιστον δύο προσφορές.'); return; } const opts = offs.map(o => `${o.supplier} · ${fmt(o.amount)} €`).concat('Να μη γίνει το έργο'), id = rid(); await W(async () => { await put('polls/' + id, { q: 'Έργο «' + p.title + '»: ποια προσφορά επιλέγουμε;', desc: 'Δες τις προσφορές στην καρτέλα «Προσφορές & έργα». Η ψηφοφορία είναι ενδεικτική.', opts, status: 'open', ts: Date.now(), propId: p.id }); await dref('proposals/' + p.id).update({ pollId: id, status: 'voting' }); await put('announcements/AUTO_POLL_' + id, { title: 'Νέα ψηφοφορία: ' + p.title, text: 'Άνοιξε ψηφοφορία για το έργο «' + p.title + '». Δες τις προσφορές στην καρτέλα «Προσφορές & έργα» και ψήφισε από την καρτέλα «Ψηφοφορίες».', level: 'info', pin: false, auto: true, ts: Date.now() }); }, 'Η ψηφοφορία δημιουργήθηκε'); },
  'offer-new': async el => {
    const p = S.proposals.find(x => x.id === el.dataset.id), a = mineApts()[0];
    const v = await askForm({ title: 'Νέα προσφορά · ' + p.title, wide: true, fields: [{ n: 'supplier', l: 'Προμηθευτής / συνεργείο', req: true }, { n: 'amount', l: 'Συνολικό ποσό (€)', t: 'num', half: true }, { n: 'text', l: 'Περιγραφή (τι περιλαμβάνει, εγγύηση, χρόνος)', t: 'textarea', rows: 4 }, { n: 'url', l: 'Σύνδεσμος προσφοράς (https://…)', ph: 'π.χ. PDF στο Drive' }, { n: 'file', l: 'Αρχείο προσφοράς: φωτογραφία ή PDF (έως 5 MB)', t: 'file', accept: attAccept }] }); if (!v) return;
    await W(async () => { let ex = {}; if (v.file) ex = await PF.files.save(v.file); await put('offers/' + rid(), { pid: p.id, supplier: v.supplier, amount: v.amount || 0, text: v.text || '', url: /^https:\/\//.test(v.url || '') ? v.url : '', ...ex, by: S.isAdmin ? 'Διαχειριστής' : a ? a.label + ' · ' + a.owner : 'Ένοικος', aptId: S.myApt || '', uid: S.uid, ts: Date.now() }); }, 'Η προσφορά προστέθηκε');
  },
  'offer-del': async el => { if (await confirmBox('Να διαγραφεί η προσφορά;')) await W(() => rm('offers/' + el.dataset.id)); },
  'share': async el => {
    const [k, id] = String(el.dataset.id).split('|'), url = location.origin + location.pathname.replace(/index\.html$/, ''), B = S.building || {}, nm = B.name || 'Πολυκατοικία';
    let t = '';
    if (k === 'ann') { const x = S.ann.find(y => y.id === id); if (x) t = '📢 ' + x.title + '\n' + (x.text || ''); }
    else if (k === 'poll') { const x = S.polls.find(y => y.id === id); if (x) t = '🗳️ Ψηφοφορία: ' + x.q + (x.closes ? '\nΛήγει: ' + dmy(x.closes) : '') + '\nΨηφίστε στην εφαρμογή.'; }
    else if (k === 'prop') { const x = S.proposals.find(y => y.id === id); if (x) t = '🧾 Προσφορές για: ' + x.title + (x.desc ? '\n' + x.desc : '') + '\nΔείτε και προσθέστε προσφορές στην εφαρμογή.'; }
    else if (k === 'bill') { const p = S.periods.find(y => y.id === id); if (p) t = '🧾 Κοινόχρηστα ' + p.label + ' αναρτήθηκαν' + (p.dueDate ? '\nΕίσπραξη έως ' + dmy(p.dueDate) : '') + '\nΔείτε το ποσό του διαμερίσματός σας στην εφαρμογή.'; }
    if (!t) return;
    t = nm + '\n' + t + '\n' + url;
    try { await navigator.clipboard.writeText(t); toast('Το μήνυμα αντιγράφηκε. Ανοίγει το Viber…'); } catch (e) { toast('Ανοίγει το Viber…'); }
    setTimeout(() => { location.href = 'viber://forward?text=' + encodeURIComponent(t); }, 400);
  },
  'adv-sel': el => { S.sel.advSeason = el.dataset.id; schedule(); },
  'adv-new': async () => {
    const hs = S.apts.filter(x => +x.mills.heat > 0), opts = [['all', 'Όλα τα διαμερίσματα (ίδιο ποσό)'], ...S.apts.map(x => [x.id, x.label + ' · ' + x.owner])];
    const v = await askForm({ title: 'Προκαταβολή θέρμανσης', intro: 'Η προκαταβολή μπαίνει στο ταμείο ως έσοδο και αφαιρείται αυτόματα από το υπόλοιπο του διαμερίσματος όταν αναρτάς την κατάσταση με τη θέρμανση.', fields: [{ n: 'apt', l: 'Διαμέρισμα', t: 'select', o: opts }, { n: 'amount', l: 'Ποσό ανά διαμέρισμα (€)', t: 'num', req: true, half: true }, { n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'method', l: 'Τρόπος', t: 'select', o: [['Μετρητά', 'Μετρητά'], ['Κατάθεση', 'Τραπεζική κατάθεση'], ['Άλλο', 'Άλλο']] }, { n: 'season', l: 'Χειμερινή περίοδος', t: 'text', v: seasonOf(todayISO()), h: 'Π.χ. 2026–2027. Οι προκαταβολές κάθε περιόδου μένουν ξεχωριστά και συμψηφίζονται μόνο στην αντίστοιχη εκκαθάριση.' }, { n: 'note', l: 'Σημείωση', t: 'text', ph: 'προαιρετικά' }], submit: 'Καταχώρηση' });
    if (!v || !(v.amount > 0)) return; const list = v.apt === 'all' ? hs : S.apts.filter(x => x.id === v.apt);
    await W(async () => { for (const x of list) { const id = rid(); await put('payments/' + id, { aptId: x.id, periodId: 'adv', amount: v.amount, date: v.date, method: v.method, season: (v.season || '').trim() || seasonOf(v.date), note: v.note || 'Προκαταβολή θέρμανσης', ts: Date.now() }); await put('ledger/L_' + id, { date: v.date, type: 'in', cat: 'Προκαταβολή θέρμανσης', desc: 'Προκαταβολή θέρμανσης ' + x.label, amount: v.amount, payId: id, ts: Date.now() }); } }, 'Καταχωρήθηκαν ' + list.length + ' προκαταβολές');
  },
  'pay-del': async el => { if (!await confirmBox('Να διαγραφεί η πληρωμή και η αντίστοιχη κίνηση ταμείου;')) return; const id = el.dataset.id; await W(async () => { await rm('payments/' + id); await rm('ledger/L_' + id); }); },
  remind: async el => {
    const [aid, pid] = el.dataset.id.split('|'), a = aptById(aid), p = pid ? findPeriod(pid) : sortedPeriods()[0], bal = aptBalance(a);
    openDlg(dlgHead('Υπενθύμιση πληρωμής · ' + a.label) + `<div class="bd"><div class="f"><label for="rtxt">Κείμενο</label><textarea id="rtxt" rows="6">${esc(remText(a, bal, p))}</textarea><span class="h">Στέλνεται ως ειδοποίηση στην εφαρμογή. Μπορείς να το αντιγράψεις και για SMS ή Viber.</span></div></div><footer><button class="btn" data-act="mclose">Άκυρο</button><button class="btn" data-act="rem-copy">${ic('copy')}Αντιγραφή</button><button class="btn primary" data-act="rem-send" data-id="${aid}">${ic('send')}Αποστολή στην εφαρμογή</button></footer>`, { nofocus: true });
  },
  'rem-copy': async () => { const t = $('#rtxt'); if (!await copyText(t.value)) { t.select(); toast('Επέλεξε και αντίγραψε (Ctrl+C)'); } },
  'rem-send': async el => { const text = $('#rtxt').value.trim(); await W(() => col('notices').doc().set({ aptId: el.dataset.id, title: 'Υπενθύμιση πληρωμής κοινοχρήστων', text, kind: 'payment', ts: Date.now() }), 'Η ειδοποίηση στάλθηκε'); closeModal(); },

  /* exports */
  'exp-csv': el => { const p = findPeriod(el.dataset.id); exportFile('Κοινόχρηστα ' + safeName(p.label) + '.csv', csvStatement(p, calc(p, S.apts))); },
  'exp-print': el => { const p = findPeriod(el.dataset.id); PF.print(printableHTML(p, calc(p, S.apts), S.building, false)); },
  'exp-slips': el => { const p = findPeriod(el.dataset.id); PF.print(printableHTML(p, calc(p, S.apts), S.building, true)); },
  'exp-ledger': () => exportFile('Ταμείο.csv', csvLedger([...S.ledger].sort((a, b) => (a.date || '').localeCompare(b.date || '')))),
  backup: () => { const d = {}; ['building', 'heat', 'apts', 'periods', 'drafts', 'payments', 'ledger', 'faults', 'fstatus', 'fcomments', 'polls', 'ann', 'notices', 'minutes', 'docs', 'contacts', 'tasks', 'fuel'].forEach(k => d[k] = S[k]); exportFile('Αντίγραφο πολυκατοικίας ' + todayISO() + '.json', JSON.stringify(d, null, 1)); },
  'chat-clean': async () => { if (!await confirmBox('Θα διαγραφούν τα μηνύματα chat που είναι παλαιότερα των 90 ημερών.')) return; await W(async () => { const s = await col('chat').where('ts', '<', Date.now() - 90 * 864e5).limit(300).get(); for (const d of s.docs) await rm('chat/' + d.id); }, 'Έγινε καθαρισμός'); },

  /* link apartments */

  /* accounts */
  'acct-new': async el => {
    const apt = aptById(el.dataset.id), pin = String(Math.floor(100000 + Math.random() * 900000));
    const v = await askForm({ title: 'Κωδικός για ' + apt.label + ' ' + apt.owner, intro: 'Πρότεινα έναν τυχαίο 6ψήφιο κωδικό. Μπορείς να βάλεις δικό σου (τουλάχιστον 6 χαρακτήρες).', fields: [{ n: 'pin', l: 'Κωδικός', v: pin, req: true }], submit: 'Δημιουργία' });
    if (!v) return; if (v.pin.length < 6) { toast('Τουλάχιστον 6 χαρακτήρες.'); return; }
    try { await PF.createResident(apt.id, v.pin); await put('apartments/' + apt.id, { ...apt, acct: true }); }
    catch (e) { toast(e && e.code === 'auth/email-already-in-use' ? 'Υπάρχει ήδη λογαριασμός. Δες τις οδηγίες κάτω από τη λίστα.' : 'Αποτυχία: ' + ((e && e.message) || e)); return; }
    showText('Κωδικός ' + apt.label, `Διαμέρισμα ${apt.label}\nΚωδικός: ${v.pin}\nΣελίδα: ${location.href.split('#')[0]}`, 'Αντίγραψέ τον τώρα και δώσ’ τον στον ένοικο. Δεν θα ξαναφανεί.');
  },
  chgpw: async () => { const v = await askForm({ title: 'Αλλαγή κωδικού', fields: [{ n: 'pw', l: 'Νέος κωδικός (τουλάχιστον 6 χαρακτήρες)', t: 'password', req: true }] }); if (!v) return; if (v.pw.length < 6) { toast('Τουλάχιστον 6 χαρακτήρες.'); return; } try { await PF.changePassword(v.pw); toast('Ο κωδικός άλλαξε'); } catch (e) { toast(e && e.code === 'auth/requires-recent-login' ? 'Βγες και μπες ξανά και δοκίμασε πάλι.' : 'Η αλλαγή απέτυχε.'); } },
  logout: () => PF.logout(),

  /* apartments & building */
  'apt-new': () => aptForm(null), 'apt-edit': el => aptForm(aptById(el.dataset.id)),
  'bld-edit': async () => { const B = S.building || {}; const v = await askForm({ title: 'Στοιχεία πολυκατοικίας', fields: [{ n: 'name', l: 'Όνομα', v: B.name, req: true }, { n: 'address', l: 'Διεύθυνση', v: B.address, half: true }, { n: 'area', l: 'Περιοχή', v: B.area, half: true }, { n: 'code', l: 'Κωδικός', v: B.code, half: true }, { n: 'manager', l: 'Διαχειριστής', v: B.manager, half: true }, { n: 'openingBalance', l: 'Αρχικό υπόλοιπο ταμείου (€)', t: 'num', v: B.openingBalance ? String(B.openingBalance).replace('.', ',') : '' }, { n: 'payInfo', l: 'Τρόπος πληρωμής (εμφανίζεται στους ενοίκους)', t: 'textarea', rows: 2, v: B.payInfo, h: 'Π.χ. IBAN, ώρες παραλαβής μετρητών.' }] }); if (v) await W(() => put('building/main', { ...B, ...v }), 'Αποθηκεύτηκε'); },

  /* faults */
  'fault-flt': el => { S.sel.fault = el.dataset.id; schedule(); },
  'fault-new': async () => {
    const f = [{ n: 'title', l: 'Τι συμβαίνει;', req: true, ph: 'π.χ. Καμένη λάμπα στον 2ο όροφο' }, { n: 'place', l: 'Πού;', t: 'select', o: PLACES.map(x => [x, x]), half: true }, { n: 'urgency', l: 'Προτεραιότητα', t: 'select', o: [['low', 'Χαμηλή'], ['normal', 'Κανονική'], ['high', 'Επείγον']], v: 'normal', half: true }, { n: 'desc', l: 'Περιγραφή', t: 'textarea' }];
    if (S.assets) f.push({ n: 'photo', l: 'Φωτογραφία (προαιρετικά)', t: 'file', accept: 'image/*' });
    const v = await askForm({ title: 'Νέα αναφορά βλάβης', fields: f, submit: 'Υποβολή' }); if (!v) return;
    const a = mineApts()[0];
    await W(async () => { let img = ''; if (v.photo && S.assets) { const r = await S.assets.upload(v.photo); img = r.id; } await col('faults').doc().set({ title: v.title, place: v.place, urgency: v.urgency, desc: v.desc, img, uid: S.uid || '', aptLabel: S.isAdmin ? 'Διαχειριστής' : a ? a.label + ' · ' + a.owner : '', ts: Date.now() }); }, 'Η αναφορά καταχωρήθηκε');
  },
  'fault-open': el => faultOpen(el.dataset.id),
  'fault-st': async el => { const id = el.dataset.id, s = $('#fst').value, note = $('#fnote').value.trim(), old = S.fstatus[id] || {}; await W(() => put('faultStatus/' + id, { status: s, hist: [...(old.hist || []), { s, ts: Date.now(), note }], ts: Date.now() }), 'Η κατάσταση ενημερώθηκε'); $('#fnote').value = ''; },
  'fault-del': async el => { if (!await confirmBox('Να διαγραφεί η αναφορά με τα σχόλιά της;')) return; const id = el.dataset.id; await W(async () => { for (const c of S.fcomments.filter(c => c.fid === id)) await rm('faultComments/' + c.id); await rm('faultStatus/' + id); await rm('faults/' + id); }); closeModal(); },

  /* polls */
  'poll-new': async () => { const v = await askForm({ title: 'Νέα ψηφοφορία', fields: [{ n: 'q', l: 'Ερώτηση', req: true }, { n: 'desc', l: 'Περιγραφή', t: 'textarea', rows: 3 }, { n: 'opts', l: 'Επιλογές (μία ανά γραμμή)', t: 'textarea', rows: 4, v: 'Ναι\nΌχι\nΛευκό', req: true }, { n: 'closes', l: 'Λήξη (προαιρετικά)', t: 'date' }] }); if (!v) return; const opts = v.opts.split('\n').map(x => x.trim()).filter(Boolean); if (opts.length < 2) { toast('Χρειάζονται τουλάχιστον δύο επιλογές.'); return; } await W(() => col('polls').doc().set({ q: v.q, desc: v.desc, opts, closes: v.closes, status: 'open', ts: Date.now() }), 'Η ψηφοφορία δημιουργήθηκε'); },
  vote: async el => { const [pid, i] = el.dataset.id.split('|'); if (!S.myApt) { toast('Η ψήφος γίνεται από λογαριασμό διαμερίσματος.'); return; } await W(async () => { const d = dref('ballots/' + S.myApt), s = await d.get(), val = { c: +i, t: Date.now() }; if (s.exists) await d.update({ a: { [pid]: val } }); else await d.set({ a: { [pid]: val } }); }, 'Η ψήφος σου καταγράφηκε'); },
  'poll-toggle': async el => { const p = S.polls.find(x => x.id === el.dataset.id), open = p.status !== 'closed'; await W(() => put('polls/' + p.id, { ...p, status: open ? 'closed' : 'open', closes: open ? p.closes : '' })); },

  /* announcements */
  'ann-new': () => annForm(null), 'ann-edit': el => annForm(S.ann.find(a => a.id === el.dataset.id)),

  /* heating */
  'heat-cfg': async () => {
    const c = S.heat || { slots: [] }, s = c.slots || [], D = [[JSON.stringify([0, 1, 2, 3, 4, 5, 6]), 'Κάθε μέρα'], [JSON.stringify([1, 2, 3, 4, 5]), 'Δευτέρα–Παρασκευή'], [JSON.stringify([6, 0]), 'Σαββατοκύριακο']];
    const f = [{ n: 'start', l: 'Έναρξη περιόδου', t: 'date', v: c.start, half: true }, { n: 'end', l: 'Λήξη περιόδου', t: 'date', v: c.end, half: true }, { n: 'fixedPct', l: 'Πάγιο θέρμανσης % (προεπιλογή)', t: 'num', v: String(c.fixedPct ?? 0), half: true }, { n: 'capacity', l: 'Χωρητικότητα δεξαμενής (L)', t: 'num', v: String((c.tank || {}).capacity || ''), half: true }];
    for (let i = 0; i < 3; i++) { const x = s[i] || {}; f.push({ n: `l${i}`, l: `Ωράριο ${i + 1} · όνομα`, v: x.label || '', half: true }, { n: `d${i}`, l: 'Ημέρες', t: 'select', o: D, v: JSON.stringify(x.days || [0, 1, 2, 3, 4, 5, 6]), half: true }, { n: `f${i}`, l: 'Από', t: 'time', v: x.from || '', half: true }, { n: `t${i}`, l: 'Έως', t: 'time', v: x.to || '', half: true }); }
    const v = await askForm({ title: 'Ωράριο και περίοδος θέρμανσης', fields: f, wide: true, intro: 'Άφησε κενό το «Από/Έως» για ωράριο που δεν χρειάζεσαι. Ωράριο που περνά τα μεσάνυχτα (π.χ. 22:00–02:00) υποστηρίζεται.' });
    if (!v) return; const slots = []; for (let i = 0; i < 3; i++) if (v['f' + i] && v['t' + i]) slots.push({ label: v['l' + i] || 'Ωράριο ' + (i + 1), from: v['f' + i], to: v['t' + i], days: JSON.parse(v['d' + i]) });
    await W(() => upsert('heating/config', { start: v.start, end: v.end, fixedPct: Math.min(100, Math.max(0, +v.fixedPct || 0)), slots, tank: { ...(c.tank || {}), capacity: v.capacity } }), 'Αποθηκεύτηκε');
  },
  tank: async () => { const t = (S.heat || {}).tank || {}; const v = await askForm({ title: 'Στάθμη δεξαμενής', fields: [{ n: 'level', l: 'Τρέχουσα ποσότητα (L)', t: 'num', v: String(t.level || ''), req: true, half: true }, { n: 'capacity', l: 'Χωρητικότητα (L)', t: 'num', v: String(t.capacity || 3000), half: true }] }); if (v) await W(() => upsert('heating/config', { tank: { level: v.level, capacity: v.capacity, at: Date.now() } }), 'Ενημερώθηκε'); },
  'fuel-new': async () => { const v = await askForm({ title: 'Αγορά πετρελαίου', fields: [{ n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'liters', l: 'Λίτρα', t: 'num', req: true, half: true }, { n: 'ppl', l: 'Τιμή ανά λίτρο (€)', t: 'num', half: true }, { n: 'total', l: 'Σύνολο (€)', t: 'num', half: true, h: 'Αν το αφήσεις κενό, υπολογίζεται από λίτρα × τιμή.' }, { n: 'supplier', l: 'Προμηθευτής' }, { n: 'receipt', l: 'Απόδειξη ή τιμολόγιο (φωτογραφία ή PDF)', t: 'file', accept: attAccept }, { n: 'rurl', l: 'ή σύνδεσμος απόδειξης (https://…)', ph: 'π.χ. PDF στο Drive' }, { n: 'ledger', l: 'Καταχώρηση και ως έξοδο στο ταμείο', t: 'check', v: true }] }); if (!v || !v.liters) return; const total = v.total || r2(v.liters * v.ppl), id = rid(); await W(async () => { let att = ''; if (v.receipt) att = await saveAttachment(v.receipt); const url = /^https:\/\//.test(v.rurl || '') ? v.rurl : ''; await put('fuel/' + id, { date: v.date, liters: v.liters, ppl: v.ppl || (total / v.liters), total, supplier: v.supplier, att, url, ts: Date.now() }); if (v.ledger) await put('ledger/F_' + id, { date: v.date, type: 'out', cat: 'Πετρέλαιο', desc: `Πετρέλαιο ${fmt(v.liters)} L${v.supplier ? ' · ' + v.supplier : ''}`, amount: total, att, url, ts: Date.now() }); }, 'Καταχωρήθηκε'); },
  'heat-sel': el => { S.sel.heatPeriod = el.dataset.id; schedule(); },
  'heat-read': async () => {
    const p = heatPeriod(); if (!p) { toast('Δημιούργησε πρώτα μια περίοδο.'); return; }
    const prevP = [...S.periods, ...S.drafts].filter(x => x.id !== p.id && x.readings && Object.keys(x.readings).length && (x.date || '') < (p.date || '')).sort((a, b) => b.date.localeCompare(a.date))[0], f = [];
    S.apts.filter(a => +a.mills.heat > 0).forEach(a => { const cur = (p.readings || {})[a.id] || {}, pr = prevP && prevP.readings && prevP.readings[a.id]; f.push({ n: 'p_' + a.id, l: `${a.label} ${a.owner} · προηγούμενη`, t: 'num', v: String(cur.p ?? pr?.c ?? 0), half: true }, { n: 'c_' + a.id, l: 'Τρέχουσα ένδειξη', t: 'num', v: String(cur.c ?? ''), half: true }, { n: 'm_' + a.id, l: 'Φωτογραφία ωρομετρητή' + (cur.att ? ' · υπάρχει ήδη (νέα την αντικαθιστά)' : ''), t: 'file', accept: 'image/*' }); });
    const v = await askForm({ title: 'Ενδείξεις ωρομετρητών · ' + p.label, fields: f, wide: true, intro: 'Οι ενδείξεις αποθηκεύονται στην περίοδο «' + esc(p.label) + '». Οι παλιές περίοδοι μένουν όπως ήταν. Η «προηγούμενη» ένδειξη παίρνεται από την τελευταία προηγούμενη περίοδο με ενδείξεις. Οι ώρες είναι η διαφορά τρέχουσας μείον προηγούμενης.' }); if (!v) return;
    const readings = {}, hours = {}; for (const a of S.apts) { if (!(+a.mills.heat > 0)) continue; const pr = v['p_' + a.id], c = v['c_' + a.id]; let att = ((p.readings || {})[a.id] || {}).att || ''; if (v['m_' + a.id]) { try { att = await saveAttachment(v['m_' + a.id]); } catch (e) { toast('Δεν ανέβηκε η φωτογραφία του ' + a.label); } } readings[a.id] = { p: pr, c, att }; hours[a.id] = Math.max(0, r2(c - pr)); }
    const draft = S.drafts.some(x => x.id === p.id); await W(() => put((draft ? 'drafts/' : 'periods/') + p.id, { ...p, readings, hours, id: undefined }), 'Οι ενδείξεις αποθηκεύτηκαν');
  },

  /* ledger */
  'led-m': el => { S.sel.lm = el.dataset.id; schedule(); }, 'led-t': el => { S.sel.lt = el.dataset.id; schedule(); },
  'led-new': async () => { const v = await askForm({ title: 'Νέα κίνηση ταμείου', fields: [{ n: 'type', l: 'Είδος', t: 'select', o: [['out', 'Έξοδο'], ['in', 'Έσοδο']], half: true }, { n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'cat', l: 'Κατηγορία', t: 'select', o: ['ΔΕΗ', 'Καθαριότητα', 'Ανελκυστήρας', 'Πετρέλαιο', 'Επισκευές και συντήρηση', 'Λογιστικά και διαχείριση', 'Ασφάλιση', 'Έκτακτη εισφορά', 'Άλλο'].map(x => [x, x]) }, { n: 'desc', l: 'Περιγραφή', req: true }, { n: 'amount', l: 'Ποσό (€)', t: 'num', req: true }, { n: 'receipt', l: 'Απόδειξη ή τιμολόγιο (φωτογραφία ή PDF)', t: 'file', accept: attAccept }, { n: 'rurl', l: 'ή σύνδεσμος απόδειξης (https://…)' }] }); if (v && v.amount > 0) await W(async () => { let att = ''; if (v.receipt) att = await saveAttachment(v.receipt); await col('ledger').doc().set({ date: v.date, type: v.type, cat: v.cat, desc: v.desc, amount: v.amount, att, url: /^https:\/\//.test(v.rurl || '') ? v.rurl : '', ts: Date.now() }); }, 'Καταχωρήθηκε'); },

  /* minutes */
  'min-new': async () => { const v = await askForm({ title: 'Νέο πρακτικό', wide: true, fields: [{ n: 'date', l: 'Ημερομηνία', t: 'date', v: todayISO(), half: true }, { n: 'kind', l: 'Είδος', t: 'select', o: [['Τακτική Γενική Συνέλευση', 'Τακτική'], ['Έκτακτη Γενική Συνέλευση', 'Έκτακτη'], ['Επαναληπτική Γενική Συνέλευση', 'Επαναληπτική']], half: true }, { n: 'title', l: 'Τίτλος', req: true, ph: 'π.χ. Ετήσια τακτική συνέλευση 2026' }, { n: 'present', l: 'Παρόντες (ή αντιπροσωπευόμενοι)', t: 'checks', o: S.apts.map(a => [a.id, a.label + ' ' + a.owner]) }, { n: 'text', l: 'Θέματα και αποφάσεις', t: 'textarea', rows: 8 }, { n: 'file', l: 'Αρχείο πρακτικού: PDF ή φωτογραφία (προαιρετικά)', t: 'file', accept: attAccept, h: 'PDF έως 5 MB.' }] }); if (v) await W(async () => { const { file: fl, ...rest } = v; let ex = {}; if (fl) ex = await PF.files.save(fl); await col('minutes').doc().set({ ...rest, ...ex, ts: Date.now() }); }, 'Το πρακτικό καταχωρήθηκε'); },
  'min-file': async el => { const m = S.minutes.find(x => x.id === el.dataset.id); const v = await askForm({ title: 'Αρχείο πρακτικού', fields: [{ n: 'file', l: 'PDF ή φωτογραφία', t: 'file', accept: attAccept, req: true }] }); if (v && v.file) await W(async () => { const ex = await PF.files.save(v.file); await dref('minutes/' + m.id).update(ex); }, 'Το αρχείο προστέθηκε'); },
  'min-open': el => { const m = S.minutes.find(x => x.id === el.dataset.id); const q = (m.present || []).reduce((s, id) => s + (+((aptById(id) || { mills: {} }).mills.common) || 0), 0); openDlg(dlgHead(m.title) + `<div class="bd"><div class="row" style="gap:8px"><span class="pill info">${esc(m.kind || '')}</span><span class="pill">${dmy(m.date)}</span><span class="pill">${(m.present || []).length} από ${S.apts.length} διαμ. · ${mills(q)}‰</span></div><h3 style="margin:12px 0 4px">Παρόντες</h3><div class="sm">${(m.present || []).map(id => esc((aptById(id) || {}).label + ' ' + ((aptById(id) || {}).owner || ''))).join(' · ') || '—'}</div><h3 style="margin:12px 0 4px">Θέματα και αποφάσεις</h3><div class="sm" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(m.text || '')}</div>${m.fid || /^data:image\//.test(m.file || '') ? `<h3 style="margin:12px 0 4px">Αρχείο</h3><div class="row">${fileBtns(m, 'minutes/' + m.id)}</div>` : ''}</div><footer>${S.isAdmin ? `<button class="btn danger" data-act="del" data-id="minutes/${esc(m.id)}">Διαγραφή</button><button class="btn" data-act="min-file" data-id="${esc(m.id)}">${m.fid || m.file ? 'Αλλαγή αρχείου' : 'Προσθήκη αρχείου'}</button>` : ''}<span style="flex:1"></span><button class="btn" data-act="mclose">Κλείσιμο</button></footer>`, { nofocus: true }); },

  /* docs */
  'doc-c': el => { S.sel.dc = el.dataset.id; schedule(); },
  'doc-new': () => docForm(null), 'doc-edit': el => docForm(S.docs.find(d => d.id === el.dataset.id)),

  /* tasks & contacts */
  'task-new': () => taskForm(null), 'task-edit': el => taskForm(S.tasks.find(t => t.id === el.dataset.id)),
  'task-done': async el => { const t = S.tasks.find(x => x.id === el.dataset.id); await W(() => put('tasks/' + t.id, { ...t, id: undefined, last: todayISO() }), 'Καταγράφηκε'); },
  'contact-new': async () => { const v = await askForm({ title: 'Νέα επαφή', fields: [{ n: 'name', l: 'Όνομα', req: true }, { n: 'cat', l: 'Κατηγορία', t: 'select', o: ['Ηλεκτρολόγος', 'Υδραυλικός', 'Ανελκυστήρας', 'Καυστήρας / θέρμανση', 'Καθαρίστρια', 'ΔΕΗ / βλάβες', 'Πυροσβεστική', 'Άλλο'].map(x => [x, x]), half: true }, { n: 'phone', l: 'Τηλέφωνο', req: true, half: true }, { n: 'note', l: 'Σημείωση' }] }); if (v) await W(() => col('contacts').doc().set(v), 'Προστέθηκε'); }
};
async function aptForm(a) {
  const m = a ? a.mills : {}, num = x => x ? String(x).replace('.', ',') : '';
  const v = await askForm({ title: a ? 'Διαμέρισμα ' + a.label : 'Νέο διαμέρισμα', wide: true, extra: a ? [{ k: 'del', l: 'Διαγραφή', cls: 'danger' }] : [], fields: [{ n: 'label', l: 'Σήμανση', v: a?.label, req: true, half: true }, { n: 'floor', l: 'Όροφος', v: a?.floor, half: true }, { n: 'owner', l: 'Ιδιοκτήτης', v: a?.owner, req: true, half: true }, { n: 'tenant', l: 'Ένοικος (αν υπάρχει)', v: a?.tenant, half: true }, { n: 'common', l: 'Χιλιοστά κοινοχρήστων', t: 'num', v: num(m.common), half: true }, { n: 'lift', l: 'Χιλιοστά ανελκυστήρα', t: 'num', v: num(m.lift), half: true }, { n: 'heat', l: 'Χιλιοστά θέρμανσης', t: 'num', v: num(m.heat), half: true }, { n: 'special', l: 'Χιλιοστά ειδικών δαπανών', t: 'num', v: num(m.special), half: true }, { n: 'owner_m', l: 'Χιλιοστά δαπανών ιδιοκτητών', t: 'num', v: num(m.owner), half: true }, { n: 'opening', l: 'Αρχικό υπόλοιπο οφειλής (€)', t: 'num', v: num(a?.opening), half: true }, { n: 'order', l: 'Σειρά στον πίνακα', t: 'num', v: String(a?.order || S.apts.length + 1) }] });
  if (!v) return;
  if (v.__extra === 'del') { if (await confirmBox('Να διαγραφεί το διαμέρισμα ' + a.label + ';')) await W(() => rm('apartments/' + a.id)); return; }
  const id = a ? a.id : 'a_' + rid();
  await W(() => put('apartments/' + id, { id, label: v.label, floor: v.floor, owner: v.owner, tenant: v.tenant, order: v.order, opening: v.opening, uids: a ? a.uids || [] : [], mills: { common: v.common, lift: v.lift, heat: v.heat, special: v.special, owner: v.owner_m } }), 'Αποθηκεύτηκε');
}
async function propForm(p) {
  const v = await askForm({ title: p ? 'Επεξεργασία έργου' : 'Νέο έργο για προσφορές', wide: true, fields: [{ n: 'title', l: 'Τίτλος', v: p?.title, req: true, ph: 'π.χ. Τοποθέτηση πυροσβεστήρων' }, { n: 'desc', l: 'Περιγραφή (τι χρειαζόμαστε, πού, προθεσμία)', t: 'textarea', rows: 5, v: p?.desc }, { n: 'status', l: 'Κατάσταση', t: 'select', v: p?.status || 'open', o: [['open', 'Συλλογή προσφορών'], ['voting', 'Σε ψηφοφορία'], ['approved', 'Εγκρίθηκε'], ['rejected', 'Απορρίφθηκε'], ['done', 'Ολοκληρώθηκε']] }] });
  if (v) await W(() => put('proposals/' + (p ? p.id : rid()), { title: v.title, desc: v.desc, status: v.status, winner: p?.winner || '', pollId: p?.pollId || '', ts: p ? p.ts : Date.now() }), 'Αποθηκεύτηκε');
}
async function annForm(a) {
  const v = await askForm({ title: a ? 'Επεξεργασία ανακοίνωσης' : 'Νέα ανακοίνωση', fields: [{ n: 'title', l: 'Τίτλος', v: a?.title, req: true }, { n: 'text', l: 'Κείμενο', t: 'textarea', rows: 6, v: a?.text, req: true }, { n: 'level', l: 'Σημασία', t: 'select', o: [['info', 'Ενημέρωση'], ['warn', 'Σημαντικό'], ['urgent', 'Επείγον']], v: a?.level || 'info', half: true }, { n: 'pin', l: 'Καρφίτσωμα στην κορυφή', t: 'check', v: a?.pin }] });
  if (v) await W(() => put('announcements/' + (a ? a.id : rid()), { title: v.title, text: v.text, level: v.level, pin: v.pin, ts: a ? a.ts : Date.now() }), 'Δημοσιεύτηκε');
}
async function docForm(d) {
  const f = [{ n: 'title', l: 'Τίτλος', v: d?.title, req: true }, { n: 'cat', l: 'Κατηγορία', t: 'select', o: DOCCATS.map(x => [x, x]), v: d?.cat }, { n: 'text', l: 'Κείμενο ή περίληψη', t: 'textarea', rows: 7, v: d?.text, h: 'Μπορείς να επικολλήσεις άρθρα του κανονισμού ή νόμου.' }, { n: 'url', l: 'Σύνδεσμος https (προαιρετικά)', v: d?.url, ph: 'https://…' }];
  f.push({ n: 'file', l: 'Αρχείο: PDF ή φωτογραφία ' + (d?.fname ? '· τρέχον: ' + d.fname : ''), t: 'file', accept: attAccept, h: 'PDF έως 5 MB. Για μεγαλύτερα βάλε σύνδεσμο (π.χ. Google Drive) στο πεδίο παραπάνω.' });
  const v = await askForm({ title: d ? 'Επεξεργασία εγγράφου' : 'Νέο έγγραφο', fields: f, wide: true }); if (!v) return;
  await W(async () => { let file = d?.file || '', fname = d?.fname || '', fid = d?.fid || ''; if (v.file) { const r = await PF.files.save(v.file); file = r.file || ''; fid = r.fid || ''; fname = r.fname; } await put('docs/' + (d ? d.id : rid()), { title: v.title, cat: v.cat, text: v.text, url: v.url, file, fid, fname, ts: d ? d.ts : Date.now() }); }, 'Αποθηκεύτηκε');
}
async function taskForm(t) {
  const v = await askForm({ title: t ? 'Επεξεργασία εργασίας' : 'Νέα εργασία', fields: [{ n: 'title', l: 'Εργασία', v: t?.title, req: true }, { n: 'every', l: 'Κάθε πόσους μήνες', t: 'num', v: String(t?.every || 12), half: true }, { n: 'last', l: 'Τελευταία φορά', t: 'date', v: t?.last, half: true }, { n: 'note', l: 'Σημείωση', v: t?.note }] });
  if (v) await W(() => put('tasks/' + (t ? t.id : rid()), v), 'Αποθηκεύτηκε');
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const m = $('#modal'); if (e.target === m) { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal').classList.contains('open')) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.pe) { const s = $$('[data-pe=amount]').reduce((a, el) => a + parseNum(el.value), 0); const x = $('#pe_tot'); if (x) x.textContent = fmt(s); }
  if (t.dataset && t.dataset.filter) { const q = t.value.toLowerCase(); $$(`[data-fi="${t.dataset.filter}"]`).forEach(n => n.style.display = n.dataset.text.includes(q) ? '' : 'none'); }
});
document.addEventListener('focusout', () => { setTimeout(() => { if (S.pending && !$('#modal').classList.contains('open')) { const a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { S.pending = false; schedule(); } } }, 150); });
window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && id !== S.view && S.db) go(id); });
setInterval(() => { if (!$('#modal').classList.contains('open')) $$('[data-heat]').forEach(el => el.innerHTML = heatInner()); }, 30000);

/* ---------- boot ---------- */
PF.boot();

/* attachments: upload on pick */
async function saveAttachment(file) { if (!/^image\//.test(file.type)) { const r = await PF.files.save(file); return 'F:' + r.fid; } const r = await PF.assets.upload(file), id = rid(); await put('attachments/' + id, { data: r.id, ts: Date.now() }); return id; }
const attAccept = 'image/*,application/pdf';
document.addEventListener('change', async e => {
  const sa = e.target.closest && e.target.closest('[data-selact]'); if (sa && ACT[sa.dataset.selact]) { const val = sa.value; sa.blur(); ACT[sa.dataset.selact]({ dataset: { id: val } }); return; }
  const el = e.target; if (!el.matches || !el.matches('[data-pe-file]') || !el.files[0]) return;
  const i = +el.dataset.i; toast('Ανέβασμα φωτογραφίας…');
  try { const id = await saveAttachment(el.files[0]); peRead(); if (PE && PE.items[i]) PE.items[i].att = id; $('.dlg').innerHTML = peHTML(); toast('Η φωτογραφία προστέθηκε'); } catch (err) { toast('Δεν ανέβηκε η φωτογραφία.'); }
});
