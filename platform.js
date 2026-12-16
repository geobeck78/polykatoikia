'use strict';
/* Σύνδεση με Firebase (Authentication + Firestore). Όλο το υπόλοιπο app δουλεύει πάνω στο S.db. */
const PF = {
  auth: null, sec: null, lastPub: null,
  wrapDoc(r) { return { id: r.id, path: r.path, get: () => r.get(), set: d => { PF.guard(); return r.set(clean(d)); }, update: d => { PF.guard(); return r.set(clean(d), { merge: true }); }, delete: () => { PF.guard(); return r.delete(); }, onSnapshot: (n, e) => r.onSnapshot(n, e) }; },
  wrapCol(c) { const w = { doc: id => PF.wrapDoc(id ? c.doc(id) : c.doc()), orderBy: (...a) => PF.wrapCol(c.orderBy(...a)), where: (...a) => PF.wrapCol(c.where(...a)), limit: n => PF.wrapCol(c.limit(n)), onSnapshot: (n, e) => c.onSnapshot(n, e), get: () => c.get() }; return w; },
  guard() { if (S.preview) { const e = new Error('Προεπισκόπηση ενοίκου: δεν γίνονται αλλαγές. Πάτα «Επιστροφή στη διαχείριση».'); e.preview = true; throw e; } },
  email(id) { return 'apt-' + id + '@' + window.EMAIL_DOMAIN; },
  msg(t) { return `<div class="splash"><h1>Πολυκατοικία</h1><p class="muted" style="max-width:520px">${t}</p></div>`; },
  async boot() {
    const cfg = window.FIREBASE_CONFIG || {};
    if (!window.firebase) { $('#root').innerHTML = PF.msg('Δεν φορτώθηκε το Firebase. Έλεγξε τη σύνδεση στο internet.'); return; }
    if (!cfg.apiKey || /ΒΑΛΕ/.test(cfg.apiKey)) { $('#root').innerHTML = PF.msg('Η εφαρμογή δεν έχει ρυθμιστεί ακόμη. Άνοιξε το αρχείο <b>firebase-config.js</b> και ακολούθησε το README.md.'); return; }
    firebase.initializeApp(cfg);
    PF.auth = firebase.auth(); const fs = firebase.firestore();
    S.db = { collection: p => PF.wrapCol(fs.collection(p)), doc: p => PF.wrapDoc(fs.doc(p)) };
    S.assets = PF.assets;
    let started = false;
    PF.auth.onAuthStateChanged(u => {
      if (!u) { started = false; PF.login(); return; }
      if (started) return;
      const em = (u.email || '').toLowerCase(), m = em.match(/^apt-(.+)@/);
      S.isAdmin = em === String(window.ADMIN_EMAIL).toLowerCase(); S.myApt = m ? m[1] : null; S.uid = u.uid; S.name = S.isAdmin ? 'Διαχειριστής' : '';
      if (!S.isAdmin && !S.myApt) { PF.auth.signOut(); return; }
      started = true; shell(); subscribe(); go(location.hash.slice(1) || 'home');
    });
  },
  async login() {
    $('#root').innerHTML = `<div class="splash" style="min-height:100vh"><div class="card" style="width:min(100%,400px);text-align:left"><h1 style="margin-bottom:4px">Πολυκατοικία</h1><p class="muted" style="margin:0 0 14px">Σύνδεση</p>
    <div class="tabs" style="margin-bottom:14px"><button id="t_res" aria-pressed="true">Ένοικος</button><button id="t_adm" aria-pressed="false">Διαχειριστής</button></div>
    <form id="lf"><div id="lres"><div class="f"><label for="l_apt">Διαμέρισμα</label><select id="l_apt"><option value="">Φόρτωση…</option></select></div><div class="f"><label for="l_pin">Κωδικός</label><input id="l_pin" type="password" inputmode="numeric" autocomplete="current-password"></div></div>
    <div id="ladm" style="display:none"><div class="f"><label for="l_em">Email</label><input id="l_em" type="email" autocomplete="username"></div><div class="f"><label for="l_pw">Κωδικός</label><input id="l_pw" type="password" autocomplete="current-password"></div></div>
    <button class="btn primary" type="submit" style="width:100%;justify-content:center">Είσοδος</button><div id="lerr" class="sm" style="color:var(--bad);margin-top:10px;min-height:20px" role="alert"></div></form><p class="foot-note" style="margin-top:14px">Βοηθητικό εργαλείο ενημέρωσης και οργάνωσης. Δεν αντικαθιστά την εταιρεία ή το πρόσωπο που είναι υπεύθυνο για την έκδοση των κοινοχρήστων· τα ποσά πρέπει να ελέγχονται πριν την ισχύ τους.</p></div></div>`;
    let mode = 'res'; const set = m => { mode = m; $('#t_res').setAttribute('aria-pressed', m === 'res'); $('#t_adm').setAttribute('aria-pressed', m === 'adm'); $('#lres').style.display = m === 'res' ? '' : 'none'; $('#ladm').style.display = m === 'adm' ? '' : 'none'; };
    $('#t_res').onclick = () => set('res'); $('#t_adm').onclick = () => set('adm');
    try {
      const s = await firebase.firestore().doc('public/login').get(), list = (s.exists && s.data().apts) || [];
      $('#l_apt').innerHTML = list.length ? list.map(a => `<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('') : '<option value="">Δεν έχει ρυθμιστεί ακόμη</option>';
    } catch (e) { $('#l_apt').innerHTML = '<option value="">Δεν φορτώθηκε η λίστα</option>'; }
    $('#lf').onsubmit = async e => {
      e.preventDefault(); $('#lerr').textContent = '';
      try {
        if (mode === 'res') { const id = $('#l_apt').value, pin = $('#l_pin').value; if (!id || !pin) { $('#lerr').textContent = 'Διάλεξε διαμέρισμα και γράψε τον κωδικό.'; return; } await PF.auth.signInWithEmailAndPassword(PF.email(id), pin); }
        else await PF.auth.signInWithEmailAndPassword($('#l_em').value.trim(), $('#l_pw').value);
      } catch (er) { $('#lerr').textContent = /too-many/.test(er.code || '') ? 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο.' : /network/.test(er.code || '') ? 'Δεν υπάρχει σύνδεση στο internet.' : 'Λάθος κωδικός.'; }
    };
  },
  logout() { PF.auth.signOut().then(() => location.reload()); },
  async createResident(id, pin) {
    if (!PF.sec) PF.sec = firebase.initializeApp(window.FIREBASE_CONFIG, 'secondary');
    const a = PF.sec.auth(); await a.createUserWithEmailAndPassword(PF.email(id), pin); await a.signOut();
  },
  changePassword(pw) { return PF.auth.currentUser.updatePassword(pw); },
  async syncPublic() {
    const list = [...S.apts].sort((a, b) => (a.order || 0) - (b.order || 0)).map(a => ({ id: a.id, label: a.label })), j = JSON.stringify(list);
    if (!list.length || j === PF.lastPub) return; PF.lastPub = j;
    try { await put('public/login', { apts: list }); } catch (e) { PF.lastPub = null; }
  },
  save(name, data) {
    const type = /\.csv$/.test(name) ? 'text/csv;charset=utf-8' : /\.html$/.test(name) ? 'text/html;charset=utf-8' : 'application/json;charset=utf-8';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  },
  print(html) { const w = window.open('', '_blank'); if (!w) { toast('Επίτρεψε τα αναδυόμενα παράθυρα για εκτύπωση.'); return; } w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); },
  files: {
    async save(file) { // φωτογραφία → συμπιέζεται και μπαίνει στο έγγραφο· PDF → σπάει σε κομμάτια στη βάση
      if (/^image\//.test(file.type)) { const r = await PF.assets.upload(file); return { file: r.id, fname: file.name }; }
      if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) throw new Error('Επιτρέπονται μόνο φωτογραφίες και PDF.');
      if (file.size > 5 * 1024 * 1024) throw new Error('Το PDF ξεπερνά τα 5 MB. Βάλε το ως σύνδεσμο (π.χ. Google Drive).');
      const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(file); });
      const id = rid(), CH = 700000, n = Math.max(1, Math.ceil(b64.length / CH)), fs = firebase.firestore();
      for (let i = 0; i < n; i++) await fs.doc('fileChunks/' + id + '_' + i).set({ fid: id, i, data: b64.slice(i * CH, (i + 1) * CH), uid: S.uid });
      await fs.doc('files/' + id).set({ name: file.name, type: 'application/pdf', size: file.size, n, uid: S.uid, ts: Date.now() });
      return { fid: id, fname: file.name };
    },
    async blobUrl(fid) {
      const fs = firebase.firestore(), m = await fs.doc('files/' + fid).get(); if (!m.exists) throw new Error('Δεν βρέθηκε το αρχείο.');
      let s = ''; for (let i = 0; i < m.data().n; i++) { const d = await fs.doc('fileChunks/' + fid + '_' + i).get(); if (!d.exists) throw new Error('Λείπει κομμάτι του αρχείου.'); s += d.data().data; }
      const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([u8], { type: 'application/pdf' }));
    }
  },
  assets: {
    upload: file => new Promise((res, rej) => {
      if (!/^image\//.test(file.type)) { rej(new Error('Μόνο εικόνες')); return; }
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res({ id: c.toDataURL('image/jpeg', 0.72) }); };
      img.onerror = rej; img.src = u;
    })
  }
};
