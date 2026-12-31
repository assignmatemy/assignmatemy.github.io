/* AssignMate — akaun: daftar, log masuk, bayaran DuitNow, admin dan simpanan awan.
   Bergantung pada js/config.js dan js/vendor/supabase-*.js. Dimuat SEBELUM app.js. */
{
const C = window.AM_CONFIG || {};
if (C.SUPABASE_URL && C.SUPABASE_KEY && window.supabase) {

/* Pautan set semula lama kembali sebagai "#akaun#access_token=…", yang tidak dapat dibaca. Buang "#akaun" di depan. */
{ const m = location.hash.match(/^#\w+#(.+)$/); if (m) history.replaceState(null, '', location.pathname + location.search + '#' + m[1]); }
/* Pautan e-mel yang luput atau sudah digunakan: bawa ke borang minta pautan baharu, dengan penjelasan */
const linkBad = /^#(.*&)?error(_code|_description)?=/.test(location.hash);
if (linkBad) history.replaceState(null, '', location.pathname + location.search + '#akaun');

const sb = supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const $ = s => document.querySelector(s);
const T = (s, v) => (window.AM_T ? AM_T(s, v) : s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const ACC = ['#akaun', '#bayar', '#admin', '#peranti'];

const state = { recovery: /type=recovery/.test(location.hash), form: {}, ready: false, user: null, profile: null, admin: false, payment: null, tab: linkBad ? 'forgot' : 'login', busy: false, msg: linkBad ? 'Pautan dalam e-mel itu sudah tamat tempoh atau sudah digunakan. Minta pautan baharu di bawah, dan tekan pautan dalam e-mel yang paling baharu.' : '', adminFilter: 'pending' };
const refCode = uid => 'AM-' + String(uid || '').replace(/-/g, '').slice(0, 6).toUpperCase();
const allowed = () => !!state.user && !state.blocked && (state.admin || state.profile?.status === 'active');
/* ---------- peranti ---------- */
function deviceInfo() {
  let id = LS.get('am.device', ''); if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(36).slice(2)); LS.set('am.device', id); }
  const ua = navigator.userAgent, ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const kind = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) || ipad ? 'telefon' : 'komputer';
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || ipad ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : /Linux|CrOS/.test(ua) ? 'Linux' : '';
  const br = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Browser';
  return { id, kind, label: `${br} · ${os}`.trim() };
}
const waNum = ph => { let d = String(ph || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('0')) d = '6' + d; else if (!d.startsWith('6')) d = '60' + d; return d.length >= 10 ? d : ''; };
const appUrl = () => (location.origin + location.pathname).replace(/index\.html$/, '');
/* maklumkan pembeli melalui WhatsApp sahaja. Tiada nombor (akaun lama): WhatsApp dibuka dan admin pilih kenalan sendiri. */
function buyerWa(u, uid) {
  const msg = T('Hai {n}, bayaran AssignMate anda (no. rujukan {r}) sudah disahkan ✅. Akaun anda kini aktif. Log masuk di {u} dan selamat menulis! Lesen: 2 peranti.', { n: u?.full_name || '', r: refCode(uid), u: appUrl() });
  return `https://wa.me/${waNum(u?.phone)}?text=${encodeURIComponent(msg)}`;
}
const buyerLbl = u => waNum(u?.phone) ? T('WhatsApp pembeli') : T('WhatsApp (pilih kenalan)');
/* cadangkan pembetulan bila domain e-mel nampak tersilap taip, cth gmial.com. Cadangan sahaja, tidak menghalang. */
const MAILOK = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.com.my', 'live.com', 'live.com.my', 'hotmail.my', 'outlook.my', 'ymail.com', 'mail.com', 'email.com', 'gmx.com', 'aol.com', 'me.com', 'msn.com', 'googlemail.com', 'rocketmail.com', 'proton.me', 'protonmail.com'];
function editDist(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function mailFix(e) {
  const m = String(e || '').trim().match(/^(\S+)@([^\s@]+)$/); if (!m) return ''; const h = m[2].toLowerCase(); if (MAILOK.includes(h)) return '';
  const best = MAILOK.slice(0, 6).map(x => [editDist(h, x), x]).sort((a, b) => a[0] - b[0])[0]; return best[0] <= 2 ? `${m[1]}@${best[1]}` : '';
}
const kindName = k => T(k === 'telefon' ? 'telefon' : 'komputer');
const fmtDate = d => new Date(d).toLocaleString(window.AM_LANG?.() === 'en' ? 'en-GB' : 'ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
function errText(e) {
  const m = String(e?.message || e || '');
  if (/already registered|already been registered/i.test(m)) return T('E-mel ini sudah didaftarkan. Sila log masuk.');
  if (/invalid login credentials/i.test(m)) return T('E-mel atau kata laluan salah.');
  if (/password should be at least/i.test(m)) return T('Kata laluan mesti sekurang-kurangnya 6 aksara.');
  if (/valid email|invalid format/i.test(m)) return T('Sila masukkan e-mel yang sah.');
  if (/rate limit|too many/i.test(m)) return T('Terlalu banyak cubaan. Cuba lagi sebentar.');
  if (/failed to fetch|network/i.test(m)) return T('Tiada sambungan internet. Cuba lagi.');
  return m || T('Ralat tidak dijangka. Cuba lagi.');
}

/* ---------- keadaan akaun ---------- */
/* Ralat rangkaian BUKAN bermaksud "belum bayar". Status aktif terakhir disimpan dalam peranti
   supaya pengguna berbayar boleh terus menulis tanpa internet (sehingga 30 hari). */
const OKKEY = uid => 'am.ok:' + uid, GRACE = 30 * 864e5;
const okCache = uid => { const c = uid && LS.get(OKKEY(uid), null); return c && Date.now() - c.t < GRACE ? c : null; };
const storedUser = () => { try { return JSON.parse(localStorage.getItem('sb-' + new URL(C.SUPABASE_URL).hostname.split('.')[0] + '-auth-token'))?.user || null; } catch (e) { return null; } };
const within = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('network timeout')), ms); Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
let refreshing = null;
function refreshState(ms) { return refreshing || (refreshing = doRefresh(ms).finally(() => { refreshing = null; })); }
function goOffline(user) {
  const c = okCache(user.id);
  Object.assign(state, { user, payment: null, admin: false, blocked: false, ready: true, offline: !!c, neterr: !c, profile: c ? { id: user.id, full_name: c.n, status: 'active' } : null });
  if (c) openLocal();
}
async function doRefresh(ms) {
  const before = storedUser(), wait = ms || (okCache(before?.id) ? 6000 : 30000);
  if (before && okCache(before.id) && navigator.onLine === false) return goOffline(before);
  let session, uid;
  try {
    const { data, error } = await within(sb.auth.getSession(), wait);
    session = data?.session;
    if (!session && error && storedUser()) throw error;
  } catch (e) { if (before && storedUser()) return goOffline(before); throw e; }
  if (!session) { Object.assign(state, { user: null, profile: null, admin: false, payment: null, offline: false, neterr: false, ready: true }); return; }
  const user = session.user; uid = user.id;
  let p, a, pay, blocked = false, blockedKind;
  try {
    [p, a, pay] = await within(Promise.all([
      sb.from('am_profiles').select('*').eq('id', uid).maybeSingle(),
      sb.rpc('am_is_admin'),
      sb.from('am_payments').select('id,status,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(1)
    ]), wait);
    if (p.error || (p.data?.status !== 'active' && (a.error || pay.error))) throw p.error || a.error || pay.error;
    const m = user.user_metadata || {};
    if (p.data && !p.data.full_name && m.full_name) { await sb.from('am_profiles').update({ full_name: m.full_name }).eq('id', uid); p.data.full_name = m.full_name; }
    if (!p.data) {
      await within(sb.from('am_profiles').insert({ id: uid, email: user.email, full_name: m.full_name || '', phone: m.phone || '', referral: m.referral || '' }), wait);
      p = await within(sb.from('am_profiles').select('*').eq('id', uid).maybeSingle(), wait);
      if (p.error) throw p.error;
    }
    if (!a.data) {
      const d = deviceInfo();
      const r = await within(sb.rpc('am_register_device', { p_device: d.id, p_kind: d.kind, p_label: d.label }), wait);
      if (!r.error && r.data === 'limit') { blocked = true; blockedKind = d.kind; }
    }
  } catch (e) { console.warn('AssignMate:', e); return goOffline(user); }
  Object.assign(state, { user, profile: p.data || null, admin: !!a.data, payment: pay.data?.[0] || null, blocked, blockedKind, offline: false, neterr: false });
  if (allowed()) {
    LS.set(OKKEY(uid), { t: Date.now(), n: state.profile?.full_name || '' });
    const needReload = window.AM_APP?.isStarted() && window.AM_APP.key() !== 'am.docs:' + uid;
    await syncDown(wait);
    if (needReload) { location.hash = '#studio'; location.reload(); return; }
  } else localStorage.removeItem(OKKEY(uid));
  state.ready = true;
}
/* cuba sambung semula di belakang tabir */
async function recheck() {
  if (!(state.offline || state.neterr || state.needSync) || navigator.onLine === false) return;
  try { await refreshState(25000); } catch (e) { return; }
  if (state.offline || state.neterr) return;
  retryAll(); render();
  if (location.hash === '#studio') { window.AM_ROUTE?.(); render(); }
}
setInterval(recheck, 30000);
addEventListener('online', () => { recheck(); retryAll(); });

/* ---------- simpanan awan dokumen ---------- */
function openLocal() {
  const key = 'am.docs:' + state.user.id;
  if (!LS.get(key, null) && LS.get('am.docs', null)) LS.set(key, LS.get('am.docs', []));   // bawa dokumen lama ke akaun
  if (!window.AM_APP?.isStarted()) window.AM_APP?.setKey(key);
}
async function syncDown(ms) {
  if (window.AM_APP?.isStarted() && window.AM_APP.key() !== 'am.docs:' + state.user.id) return;   // akaun lain: halaman akan dimuat semula
  openLocal();
  let data;
  try { const r = await within(sb.from('am_documents').select('data,updated_at'), Math.max(ms || 0, 20000)); if (r.error) throw r.error; data = r.data || []; }
  catch (e) { state.needSync = true; return; }
  state.needSync = false;
  window.AM_APP?.merge(data);
  // hantar dokumen yang belum ada di awan, atau yang diedit semasa luar talian
  const remote = new Set(data.map(r => r.data?.id)), dirty = new Set(window.AM_APP?.dirty() || []);
  (window.AM_APP?.all() || []).filter(d => !d.demo && (dirty.has(d) || !remote.has(d.id))).forEach(d => push(d, true));
}
/* Simpan hanya jika versi awan masih versi asal salinan ini (d.base). Jika tidak, kedua-dua versi disimpan. */
const timers = {}, sending = new Set(), bad = new Set(), seen = new Map(), iso = ms => new Date(ms).toISOString();
const know = (id, ts) => { if (!seen.has(id)) seen.set(id, new Set()); seen.get(id).add(ts); };
const known = (id, ts) => !!seen.get(id)?.has(ts);
const canPush = doc => allowed() && !!doc?.id && !doc.deleted && !doc.demo && !window.AM_APP?.gone?.().has(doc.id);
let retryT, tries = 0;
function retryAll() { clearTimeout(retryT); (window.AM_APP?.dirty() || []).forEach(d => push(d, true)); }
function retrySoon() { clearTimeout(retryT); retryT = setTimeout(retryAll, Math.min(60000, 4000 * 2 ** Math.min(tries++, 4))); }
function push(doc, now) {
  if (!canPush(doc)) return;
  clearTimeout(timers[doc.id]);
  if (now) send(doc); else timers[doc.id] = setTimeout(() => send(doc), 1500);
}
async function send(doc) {
  if (!canPush(doc) || sending.has(doc)) return;   // jika sedang dihantar, perubahan baharu dihantar selepas selesai
  const live = (window.AM_APP?.all() || []).find(d => d.id === doc.id);
  if (!live) return;
  if (live !== doc) { if ((window.AM_APP?.dirty() || []).includes(live)) send(live); return; }   // salinan ini sudah diganti
  sending.add(doc);
  const id = doc.id, uid = state.user.id, at = doc.updated || Date.now(), { base: _b, ...data } = JSON.parse(JSON.stringify(doc));
  const row = { title: doc.title, data, updated_at: iso(at) }, tbl = () => sb.from('am_documents');
  const swap = async base => { const r = await within(tbl().update(row).eq('user_id', uid).eq('id', id).eq('updated_at', iso(base)).select('id'), 45000); if (r.error) throw r.error; return r.data?.length > 0; };
  let again = false;
  try {
    know(id, at);
    let done = doc.base != null && await swap(doc.base);
    if (!done) {
      const cur = await within(tbl().select('data,updated_at').eq('user_id', uid).eq('id', id).maybeSingle(), 45000); if (cur.error) throw cur.error;
      if (!cur.data) { const ins = await within(tbl().insert({ user_id: uid, id, ...row }), 45000); if (ins.error) throw ins.error; done = true; }
      else {
        const rd = cur.data.data, rb = Date.parse(cur.data.updated_at);
        if (rb === at && known(id, at)) done = true;   // penghantaran tadi berjaya, cuma jawapannya hilang
        else if (rd?.deleted || known(id, rb)) { if (!(done = await swap(rb))) throw new Error('berubah semasa disimpan'); }
        else { window.AM_APP.conflict(doc, rd, rb); again = true; }
      }
    }
    bad.delete(id); tries = 0;
    if (done) window.AM_APP?.synced(doc, at);
  } catch (e) { bad.add(id); window.AM_APP?.status?.(); retrySoon(); }
  sending.delete(doc);
  if (!bad.has(id) && (again || (doc.updated || 0) > at)) push(doc, again);
}
function remove(id) {
  clearTimeout(timers[id]);
  if (!allowed() || !id) return;
  // Simpan tanda "dipadam" (bukan padam baris) supaya peranti lain juga buang dokumen ini.
  sb.from('am_documents').upsert({ user_id: state.user.id, id, title: '', data: { id, deleted: true, updated: Date.now() }, updated_at: new Date().toISOString() })
    .then(({ error } = {}) => { if (error) sb.from('am_documents').delete().eq('user_id', state.user.id).eq('id', id).then(() => {}); });
}

/* ---------- pintu masuk studio ---------- */
function gate() {
  if (!state.ready || state.neterr) return false;
  if (!state.user) return '#akaun';
  if (state.blocked) return '#peranti';
  if (!allowed()) return '#bayar';
  return true;
}
const isTrial = () => !allowed();
function upsell() {
  const box = $('#modalBox'), m = $('#modal'); if (!box || !m) return;
  const pend = state.payment?.status === 'pending';
  box.innerHTML = `<h3>${T('Eksport untuk pengguna berdaftar')}</h3>
    <p class="amuted">${pend ? T('Resit anda sedang disemak. Eksport akan dibuka sebaik akaun diaktifkan.') : T('Anda sedang dalam mod cuba percuma. Daftar dan bayar {p} sekali sahaja untuk eksport ke Word, cetak dan simpan dokumen ke akaun.', { p: esc(C.PRICE || 'RM10') })}</p>
    <div class="row" style="margin-top:14px"><a class="sbtn pri" href="${state.user ? '#bayar' : '#akaun'}" id="upGo">${pend ? T('Semak status') : state.user ? T('Bayar sekarang') : T('Daftar & beli')}</a><button class="sbtn" id="upNo">${T('Teruskan mencuba')}</button></div>`;
  m.hidden = false;
  $('#upNo').onclick = () => m.hidden = true; $('#upGo').onclick = () => { m.hidden = true; if (!state.user) state.tab = 'signup'; };
}

async function logout() { if (state.user) localStorage.removeItem(OKKEY(state.user.id)); await sb.auth.signOut(); location.hash = ''; location.reload(); }

/* ---------- paparan ---------- */
function shell(inner) { $('#accBody').innerHTML = inner; }
function msgBox() { return state.msg ? `<div class="amsg ${state.msgOk ? 'ok' : ''}" role="alert">${esc(T(state.msg))}</div>` : ''; }
function setMsg(m, ok) { state.msg = m; state.msgOk = !!ok; }

function render() {
  const h = location.hash, waiting = h === '#studio' && (!state.ready || state.neterr);
  const show = ACC.includes(h) || waiting || (state.recovery && (!!state.user || !state.ready));
  $('#account').hidden = !show;
  if (show) { $('#landing').hidden = true; $('#studio').hidden = true; }
  $('#accOut').hidden = !state.user;
  renderSide();
  if (!show) return;
  if (!state.ready) return shell(`<div class="acard"><p class="center">${T('Memuatkan…')}</p></div>`);
  if (state.neterr) return renderNetErr();
  if (state.recovery && state.user) { if (h !== '#akaun') { location.hash = '#akaun'; return; } return renderNewPass(); }
  if (h === '#akaun' && state.tab === 'forgot' && !state.user) return renderForgot();
  if (h === '#admin') return state.admin ? renderAdmin() : (location.hash = state.user ? '#bayar' : '#akaun');
  if (h === '#peranti') return state.user && state.blocked ? renderBlocked() : (location.hash = state.user ? '#bayar' : '#akaun');
  if (state.user && state.blocked) return (location.hash = '#peranti');
  if (h === '#bayar') return state.user ? renderPay() : (location.hash = '#akaun');
  if (state.user) return (location.hash = allowed() ? '#studio' : '#bayar');
  renderAuth();
}

function renderNetErr() {
  shell(`<div class="acard center"><div class="abadge wait">📶</div><h2>${T('Tidak dapat menyemak akaun anda')}</h2>
    <p>${T('Sambungan ke pelayan terputus. Akaun anda tidak terjejas. Jika anda sudah bayar, anda tidak perlu bayar semula.')}</p>
    <button class="sbtn pri abig" id="netTry">${T('Cuba lagi')}</button></div>`);
  $('#netTry').onclick = async () => { const b = $('#netTry'); b.disabled = true; b.textContent = T('Sila tunggu…'); try { await refreshState(15000); } catch (e) {} render(); window.AM_ROUTE?.(); render(); };
}
function renderForgot() {
  shell(`<div class="acard"><h2>${T('Set semula kata laluan')}</h2>
    <p class="amuted">${T('Masukkan e-mel akaun anda. Kami akan hantar pautan untuk tetapkan kata laluan baharu.')}</p>${msgBox()}
    <form id="fgForm" novalidate><div class="f"><label for="fgEmail">${T('E-mel')}</label><input id="fgEmail" type="email" autocomplete="email" inputmode="email" required value="${esc(state.form.email || '')}"></div>
    <button class="sbtn pri abig" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? T('Sila tunggu…') : T('Hantar pautan set semula')}</button></form>
    <p class="amuted small">${T('Tiada e-mel dalam 10 minit? Semak folder spam.')}${C.WHATSAPP ? ` <a href="https://wa.me/${esc(C.WHATSAPP)}?text=${encodeURIComponent(T('Hai admin AssignMate. Saya terlupa kata laluan akaun saya. E-mel saya: '))}" target="_blank" rel="noopener">${T('Atau WhatsApp admin')}</a>` : ''}</p>
    <p class="small"><a href="#akaun" data-back>← ${T('Kembali ke log masuk')}</a></p></div>`);
  $('[data-back]').onclick = e => { e.preventDefault(); state.tab = 'login'; setMsg(''); render(); };
  $('#fgForm').onsubmit = async e => {
    e.preventDefault(); if (state.busy) return; const email = $('#fgEmail').value.trim(); state.form.email = email;
    if (!/^\S+@\S+\.\S+$/.test(email)) { setMsg(T('Sila isi e-mel yang sah.')); return renderForgot(); }
    state.busy = true; setMsg(''); renderForgot();
    try { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw error;
      setMsg(T('Jika e-mel ini berdaftar, pautan set semula telah dihantar. Buka e-mel yang paling baharu dan tekan pautannya sekali sahaja.'), true);
    } catch (err) { setMsg(/rate|security purposes|seconds/i.test(err.message || '') ? T('Terlalu banyak cubaan. Tunggu beberapa minit dan cuba lagi.') : T('Tidak dapat menghantar e-mel sekarang. Cuba lagi atau WhatsApp admin.')); }
    state.busy = false; renderForgot();
  };
}
function renderNewPass() {
  shell(`<div class="acard"><h2>${T('Tetapkan kata laluan baharu')}</h2><p class="amuted">${esc(state.user.email)}</p>${msgBox()}
    <form id="npForm" novalidate><div class="f"><label for="np1">${T('Kata laluan baharu')}</label><input id="np1" type="password" autocomplete="new-password" minlength="6" required><small class="amuted">${T('Sekurang-kurangnya 6 aksara.')}</small></div>
    <div class="f"><label for="np2">${T('Ulang kata laluan baharu')}</label><input id="np2" type="password" autocomplete="new-password" minlength="6" required></div>
    <button class="sbtn pri abig" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? T('Sila tunggu…') : T('Simpan kata laluan')}</button></form></div>`);
  $('#npForm').onsubmit = async e => {
    e.preventDefault(); if (state.busy) return; const p1 = $('#np1').value, p2 = $('#np2').value;
    if (p1.length < 6) { setMsg(T('Kata laluan mesti sekurang-kurangnya 6 aksara.')); return renderNewPass(); }
    if (p1 !== p2) { setMsg(T('Kedua-dua kata laluan tidak sama.')); return renderNewPass(); }
    state.busy = true; setMsg(''); renderNewPass();
    const { error } = await sb.auth.updateUser({ password: p1 });
    state.busy = false;
    if (error) { setMsg(T('Tidak dapat menukar kata laluan. Minta pautan baharu dan cuba lagi.')); return renderNewPass(); }
    state.recovery = false; setMsg(T('Kata laluan baharu disimpan.'), true); location.hash = allowed() ? '#studio' : '#bayar'; render();
  };
}
function renderAuth() {
  const L = state.tab === 'login';
  shell(`<div class="acard">
    <div class="atabs"><button data-tab="login" class="${L ? 'on' : ''}">${T('Log masuk')}</button><button data-tab="signup" class="${L ? '' : 'on'}">${T('Daftar')}</button></div>
    <h2>${L ? T('Selamat kembali') : T('Buat akaun AssignMate')}</h2>
    <p class="amuted">${L ? T('Log masuk untuk sambung menulis.') : T('Daftar, bayar sekali, dan guna semua alat selamanya.')}</p>
    ${msgBox()}
    <form id="authForm" novalidate>
      <div class="f"><label for="aEmail">${T('E-mel')}</label><input id="aEmail" type="email" autocomplete="email" inputmode="email" required>${L ? '' : '<div id="aFix" aria-live="polite"></div>'}</div>
      <div class="f"><label for="aPass">${T('Kata laluan')}</label><input id="aPass" type="password" autocomplete="${L ? 'current-password' : 'new-password'}" minlength="6" required>
        ${L ? '' : `<small class="amuted">${T('Sekurang-kurangnya 6 aksara.')}</small>`}</div>
      ${L ? '' : `<details class="aopt"${state.form.referral ? ' open' : ''}><summary>${T('Ada kod rujukan?')}</summary><div class="f"><label for="aRef">${T('Kod rujukan (pilihan)')}</label><input id="aRef" autocomplete="off"></div></details>`}
      ${L ? '' : `<p class="amuted small">${T('Lesen untuk seorang pengguna, boleh digunakan pada 2 peranti. Perkongsian akaun boleh menyebabkan akaun digantung.')}</p>`}
      <button class="sbtn pri abig" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? T('Sila tunggu…') : (L ? T('Log masuk') : T('Daftar & teruskan ke bayaran'))}</button>
    </form>
    ${L ? `<p class="small" style="margin-top:12px"><a href="#akaun" data-forgot>${T('Lupa kata laluan?')}</a></p>` : ''}
    <p class="small" style="margin-top:12px"><a href="panduan.html#video" target="_blank" rel="noopener">▶ ${T('Tengok video cara guna (3 minit)')}</a></p>
  </div>`);
  const F = state.form, ids = { aEmail: 'email', aPass: 'password', aRef: 'referral' };
  Object.entries(ids).forEach(([id, k]) => { const el = $('#' + id); if (el && F[k]) el.value = F[k]; el && el.addEventListener('input', () => { F[k] = el.value }) });
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; setMsg(''); renderAuth(); });
  const fg = document.querySelector('[data-forgot]'); if (fg) fg.onclick = e => { e.preventDefault(); state.tab = 'forgot'; setMsg(''); render(); };
  /* amaran salah taip: dipaparkan bila keluar dari kotak e-mel, atau pada tekanan Daftar yang pertama */
  const showFix = () => { const box = $('#aFix'); if (!box) return false; const fx = mailFix($('#aEmail').value); if (!fx) { box.innerHTML = ''; return false; }
    if (box.dataset.e !== fx || !box.innerHTML) { box.dataset.e = fx; box.innerHTML = `<div class="afix"><span>${T('Maksud anda {e}?', { e: `<b>${esc(fx)}</b>` })}</span> <button class="sbtn sm" type="button">${T('Tukar')}</button></div>`; box.querySelector('button').onclick = () => { F.email = $('#aEmail').value = fx; box.innerHTML = ''; }; } return true; };
  if (!L) { $('#aEmail').addEventListener('change', () => { const e = $('#aEmail').value.trim(); if (showFix()) setTimeout(() => { state.mailSeen = e; }, 500); }); if (F.email) showFix(); }
  $('#authForm').onsubmit = async e => {
    e.preventDefault(); if (state.busy) return;
    const v = id => ($('#' + id)?.value || '');
    Object.assign(state.form, { email: v('aEmail').trim(), password: v('aPass'), ...(L ? {} : { referral: v('aRef').trim() }) });
    const { email, password, referral = '' } = state.form;
    if (!email || !password) { setMsg(T('Sila isi e-mel dan kata laluan.')); return renderAuth(); }
    if (!L && !/^\S+@\S+\.\S+$/.test(email)) { setMsg(T('Sila isi e-mel yang sah.')); return renderAuth(); }
    if (!L && password.length < 6) { setMsg(T('Kata laluan mesti sekurang-kurangnya 6 aksara.')); return renderAuth(); }
    if (!L && mailFix(email) && state.mailSeen !== email) { state.mailSeen = email; showFix(); setMsg(T('Semak ejaan e-mel anda. Jika sudah betul, tekan Daftar sekali lagi.')); return renderAuth(); }
    state.busy = true; setMsg(''); renderAuth();
    try {
      if (L) {
        const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error;
      } else {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { referral } } }); if (error) throw error;
        if (!data.session) { state.busy = false; state.tab = 'login'; setMsg(T('Akaun dibuat. Sila semak e-mel anda untuk sahkan, kemudian log masuk.'), true); return renderAuth(); }
        await sb.from('am_profiles').insert({ id: data.user.id, email, full_name: '', phone: '', referral });
      }
      state.form = {}; state.payForm = null; await refreshState(); state.busy = false;
      location.hash = allowed() ? '#studio' : '#bayar'; render();
    } catch (err) { state.busy = false; setMsg(errText(err)); renderAuth(); }
  };
}

function renderPay() {
  if (allowed()) {
    return shell(`<div class="acard center"><div class="abadge ok">✓</div><h2>${T('Akaun anda aktif')}</h2><p class="amuted">${T('Semua alat sudah dibuka. Selamat menulis!')}</p><a class="sbtn pri abig" href="#studio">${T('Buka studio →')}</a>${state.admin ? `<a class="sbtn abig" href="#admin">${T('Halaman admin')}</a>` : ''}</div>`);
  }
  const p = state.payment, pending = p?.status === 'pending', rejected = p?.status === 'rejected';
  const name = state.profile?.full_name || state.user.user_metadata?.full_name || state.user.email;
  const PF = state.payForm && state.payForm.uid === state.user.id ? state.payForm : (state.payForm = { uid: state.user.id, name: name === state.user.email ? '' : name, phone: state.profile?.phone || '' });
  shell(`<div class="acard">
    <p class="amuted">${T('Akaun anda: {e}', { e: `<b class="amail">${esc(state.user.email)}</b>` })}${pending || p ? '' : ` · <a href="#akaun" id="payWrong">${T('E-mel salah?')}</a>`}</p>
    <p class="small" style="margin-top:12px"><a href="panduan.html#video" target="_blank" rel="noopener">▶ ${T('Tengok video cara guna (3 minit)')}</a></p>
    ${pending ? `<div class="abadge wait">⏳</div><h2>${T('Resit diterima')}</h2>
      <p>${T('Kami sedang menyemak bayaran anda. Akaun akan diaktifkan selepas disahkan, biasanya dalam masa 24 jam.')}</p>
      <p class="amuted small">${T('Dihantar pada {d}', { d: esc(fmtDate(p.created_at)) })} · ${T('No. rujukan')}: <b>${refCode(state.user.id)}</b></p>
      ${msgBox()}
      <button class="sbtn pri abig" id="payCheck">${T('Semak status')}</button>
      ${C.WHATSAPP ? `<a class="sbtn abig" href="https://wa.me/${esc(C.WHATSAPP)}?text=${encodeURIComponent(T('Assalamualaikum/Hai admin AssignMate. Saya {n} ({e}), no. rujukan {r}, sudah membuat bayaran {p} dan menghantar resit pada {d}. Mohon semak dan aktifkan akaun saya. Terima kasih.', { n: name, e: state.user.email, r: refCode(state.user.id), p: C.PRICE || 'RM10', d: fmtDate(p.created_at) }))}" target="_blank" rel="noopener">${T('Hubungi admin di WhatsApp')}</a>` : ''}`
    : `<h2>${T('Bayar sekali, guna selamanya')}</h2>
      ${rejected ? `<div class="amsg">${T('Bayaran sebelum ini tidak dapat disahkan. Sila semak resit dan muat naik semula.')}</div>` : ''}
      <div class="aprice">${esc(C.PRICE || 'RM10')}<span>${T('sekali bayar')}</span></div>
      <p class="amuted small">${T('Lesen untuk seorang pengguna, boleh digunakan pada 2 peranti. Perkongsian akaun boleh menyebabkan akaun digantung.')}</p>
      <div class="aref"><span>${T('No. rujukan anda')}</span><b id="refTxt">${refCode(state.user.id)}</b><button class="sbtn sm" id="refCopy" type="button">${T('Salin')}</button></div>
      <ol class="asteps">
        <li>${T('Imbas QR di bawah dengan app bank atau e-wallet anda')}</li>
        <li>${T('Bayar {p}', { p: esc(C.PRICE || 'RM10') })}${C.PAYEE ? ` ${T('kepada {n}', { n: esc(C.PAYEE) })}` : ''}</li>
        <li>${T('Taip no. rujukan {r} di ruangan Rujukan / Reference semasa bayar', { r: `<b>${refCode(state.user.id)}</b>` })}</li>
        <li>${T('Ambil screenshot resit, kemudian muat naik di bawah')}</li>
      </ol>
      <div class="aqr"><img id="payQr" src="${esc(C.QR_IMAGE || '')}" alt="${T('Kod QR DuitNow')}"></div>
      ${msgBox()}
      <div class="f"><label for="pName">${T('Nama penuh')}</label><input id="pName" autocomplete="name" required value="${esc(PF.name)}"></div>
      <div class="f"><label for="pPhone">${T('No. WhatsApp')}</label><input id="pPhone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="0123456789" value="${esc(PF.phone)}"><small class="amuted">${T('Supaya kami boleh maklumkan bila akaun anda aktif.')}</small></div>
      <div class="f"><span>${T('Resit bayaran (gambar atau PDF, maks 5 MB)')}</span>
        <label class="apick" for="payFile">${state.payFile ? `✓ ${esc(state.payFile.name)}` : T('📎 Pilih gambar resit')}</label>
        <input id="payFile" type="file" accept="image/*,application/pdf" hidden>
        ${state.payPreview ? `<img class="aprev" src="${state.payPreview}" alt="">` : ''}
        ${state.payFile ? `<small class="amuted">${T('Tekan kotak di atas untuk tukar gambar.')}</small>` : ''}</div>
      <button class="sbtn pri abig" id="paySend" ${state.busy ? 'disabled' : ''}>${state.busy ? T('Sedang memuat naik…') : T('Hantar resit')}</button>`}
  </div>`);
  const qr = $('#payQr'); if (qr) { const ph = () => { const d = document.createElement('div'); d.className = 'aqrph'; d.textContent = T('Kod QR DuitNow akan dipaparkan di sini'); qr.replaceWith(d) }; qr.onerror = ph; if (qr.complete && !qr.naturalWidth) ph(); }
  $('#payCheck') && ($('#payCheck').onclick = async () => { setMsg(''); await refreshState(); if (!allowed()) setMsg(T('Belum disahkan lagi. Cuba semak semula nanti.')); render(); });
  $('#refCopy') && ($('#refCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#refTxt').textContent); $('#refCopy').textContent = T('Disalin ✓') } catch (e) { const r = document.createRange(); r.selectNodeContents($('#refTxt')); getSelection().removeAllRanges(); getSelection().addRange(r) } });
  [['#pName', 'name'], ['#pPhone', 'phone']].forEach(([q, k]) => { const el = $(q); if (el) el.oninput = () => { PF[k] = el.value; }; });
  $('#payWrong') && ($('#payWrong').onclick = async e => { e.preventDefault(); state.form = { email: state.user.email }; state.tab = 'signup'; setMsg(T('Betulkan e-mel anda dan daftar semula.'), true); await sb.auth.signOut(); state.user = null; state.payForm = null; location.hash = '#akaun'; render(); });
  const pf = $('#payFile');
  if (pf) pf.onchange = () => { const f = pf.files[0]; if (!f) return; state.payFile = f; setMsg('');
    if (state.payPreview) URL.revokeObjectURL(state.payPreview); state.payPreview = /^image\//.test(f.type) ? URL.createObjectURL(f) : ''; renderPay(); };
  $('#paySend') && ($('#paySend').onclick = async () => {
    if (state.busy) return;
    const f = state.payFile || $('#payFile')?.files[0], full_name = PF.name.trim(), phone = PF.phone.trim();
    if (!full_name) { setMsg(T('Sila isi nama penuh.')); return renderPay(); }
    if (!phone) { setMsg(T('Sila isi no. WhatsApp supaya kami boleh maklumkan bila akaun anda aktif.')); return renderPay(); }
    if (!waNum(phone)) { setMsg(T('No. WhatsApp tidak sah. Contoh: 0123456789.')); return renderPay(); }
    if (!f) { setMsg(T('Sila pilih gambar resit dahulu.')); return renderPay(); }
    if (!/^image\/|application\/pdf/.test(f.type)) { setMsg(T('Hanya gambar atau PDF dibenarkan.')); return renderPay(); }
    if (f.size > 5 * 1024 * 1024) { setMsg(T('Fail terlalu besar. Maksimum 5 MB.')); return renderPay(); }
    state.busy = true; setMsg(''); renderPay();
    try {
      const pr = await sb.from('am_profiles').update({ full_name, phone }).eq('id', state.user.id); if (pr.error) throw pr.error;
      const ext = ((f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg').slice(0, 5);
      const path = `${state.user.id}/${Date.now()}.${ext}`;
      const up = await sb.storage.from('am-receipts').upload(path, f, { contentType: f.type, upsert: false }); if (up.error) throw up.error;
      const ins = await sb.from('am_payments').insert({ receipt_path: path }); if (ins.error) throw ins.error;
      state.payFile = null; state.payPreview = ''; await refreshState(); state.busy = false; setMsg(''); renderPay();
    } catch (err) { state.busy = false; setMsg(errText(err)); renderPay(); }
  });
}

const devWa = () => C.WHATSAPP ? `https://wa.me/${esc(C.WHATSAPP)}?text=${encodeURIComponent(T('Hai admin AssignMate. Saya {e} (no. rujukan {r}). Saya perlukan reset peranti kerana tukar peranti baharu. Terima kasih.', { e: state.user.email, r: refCode(state.user.id) }))}` : '';
const DEVDAY = 30;
/* senarai peranti sendiri dan tarikh boleh buang seterusnya. null = pelayan belum menyokong (devices-3.sql belum dijalankan) atau tiada sambungan */
async function loadDevices() {
  try {
    const uid = state.user.id, [d, w] = await within(Promise.all([
      sb.from('am_devices').select('device_id,kind,label,last_seen').eq('user_id', uid).order('last_seen', { ascending: false }),
      sb.from('am_device_swaps').select('swapped_at').eq('user_id', uid).order('swapped_at', { ascending: false }).limit(1)]), 12000);
    if (d.error || w.error || !Array.isArray(d.data)) return null;
    const t = w.data?.[0] ? new Date(w.data[0].swapped_at).getTime() + DEVDAY * 864e5 : 0;
    return { list: d.data, next: t > Date.now() && !state.admin ? t : 0 };
  } catch (e) { return null; }
}
const dayFmt = t => new Date(t).toLocaleDateString(window.AM_LANG?.() === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
function devRows(D) {
  const me = deviceInfo().id;
  return `<ul class="devs">${D.list.map((d, i) => `<li><span><b>${d.kind === 'telefon' ? '📱' : '💻'} ${esc(d.label || kindName(d.kind))}</b><small>${d.device_id === me ? T('Peranti ini') : T('Kali terakhir digunakan: {d}', { d: esc(dayFmt(d.last_seen)) })}</small></span>${d.device_id === me || D.next ? '' : `<button class="sbtn sm" type="button" data-dv="${i}">${T('Buang')}</button>`}</li>`).join('')}</ul>
    ${D.next ? `<p class="pnote">${T('Anda sudah buang satu peranti baru-baru ini. Anda boleh buang lagi mulai {d}. Perlu lebih awal? Hubungi admin.', { d: esc(dayFmt(D.next)) })}</p>` : `<p class="pnote">${T('Anda boleh buang satu peranti setiap 30 hari.')}</p>`}`;
}
/* pasang butang Buang dalam kotak el; done() dipanggil selepas berjaya */
function wireDevices(el, D, redraw, done) {
  el.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => {
    const d = D.list[b.dataset.dv];
    el.innerHTML = `<div class="devask"><b>${T('Buang {n}?', { n: esc(d.label || kindName(d.kind)) })}</b><p>${T('Peranti itu tidak lagi boleh membuka akaun anda. Kerja yang belum disimpan ke akaun pada peranti itu tidak akan dapat dilihat di sini.')}</p><p>${T('Selepas ini, anda perlu tunggu 30 hari untuk buang peranti lain.')}</p><div class="row"><button class="sbtn pri" type="button" data-y>${T('Ya, buang')}</button><button class="sbtn" type="button" data-n>${T('Batal')}</button></div><p class="amsg" role="alert" hidden></p></div>`;
    el.querySelector('[data-n]').onclick = redraw;
    el.querySelector('[data-y]').onclick = async e => {
      const y = e.target, m = el.querySelector('.amsg'); y.disabled = true; y.textContent = T('Sila tunggu…'); m.hidden = true;
      let x; try { x = await within(sb.rpc('am_remove_device', { p_device: d.device_id }), 15000); } catch (err) { x = { error: err }; }
      if (!x.error && (x.data === 'ok' || x.data === 'missing')) return done();
      if (!x.error && x.data === 'wait') return redraw(true);
      y.disabled = false; y.textContent = T('Ya, buang'); m.hidden = false; m.textContent = T('Tidak dapat membuang peranti sekarang. Cuba lagi.');
    };
  });
}
function renderBlocked() {
  const wa = devWa(), uid = state.user.id;
  shell(`<div class="acard"><div class="center"><div class="abadge wait">📱</div><h2>${T('Had peranti dicapai')}</h2>
    <p>${T('Akaun ini sudah digunakan pada 2 peranti lain. Setiap lesen AssignMate boleh digunakan pada 2 peranti sahaja.')}</p></div>
    <div id="devBox"><p class="amuted small center">${T('Memuatkan…')}</p></div>
    <div id="devWa"></div><button class="sbtn abig" data-logout>${T('Log keluar')}</button></div>`);
  const here = () => $('#devBox') && state.user?.id === uid && state.blocked;
  const draw = async (D, fresh) => {
    if (!D || fresh) D = await loadDevices(); if (!here()) return;
    const el = $('#devBox'), can = D && D.list.length && !D.next;
    el.innerHTML = D && D.list.length ? `${can ? `<p><b>${T('Tukar telefon atau komputer? Buang peranti yang tidak digunakan lagi, dan peranti ini akan mengambil tempatnya.')}</b></p>` : ''}${devRows(D)}` : `<p class="amuted small center">${T('Tukar telefon atau komputer baharu? Hubungi admin untuk reset peranti.')}</p>`;
    $('#devWa').innerHTML = wa ? `<a class="sbtn ${can ? '' : 'pri '}abig" href="${wa}" target="_blank" rel="noopener">${T('Hubungi admin di WhatsApp')}</a>` : '';
    if (D) wireDevices(el, D, x => draw(D, x === true), async () => { el.innerHTML = `<p class="center">${T('Sila tunggu…')}</p>`; await refreshState(); if (state.blocked) return draw(null); location.hash = allowed() ? '#studio' : '#bayar'; window.AM_ROUTE?.(); render(); });
  };
  draw(null);
}

let adminData = null;
async function loadAdmin() {
  const [pays, profs, devs] = await Promise.all([
    sb.from('am_payments').select('id,user_id,receipt_path,amount,status,created_at,reviewed_at').order('created_at', { ascending: false }).limit(300),
    sb.from('am_profiles').select('id,email,full_name,phone,referral,status,created_at').order('created_at', { ascending: false }).limit(1000),
    sb.from('am_devices').select('user_id,kind,label,last_seen').order('last_seen', { ascending: false }).limit(3000)
  ]);
  adminData = { pays: pays.data || [], profs: profs.data || [], devs: devs.data || [], err: pays.error || profs.error || devs.error };
}
function usersHtml(profs, devs, q) {
  const dv = {}; devs.forEach(d => (dv[d.user_id] = dv[d.user_id] || []).push(d));
  const L = profs.filter(u => !q || [refCode(u.id), u.full_name, u.email, u.phone].join(' ').toLowerCase().includes(q));
  if (!L.length) return `<p class="amuted center">${T('Tiada pengguna.')}</p>`;
  const st = s => `<span class="chip ${s === 'active' ? 'approved' : s}">${T({ active: 'Aktif', pending: 'Menunggu', rejected: 'Ditolak' }[s] || s)}</span>`;
  return L.map(u => { const d = dv[u.id] || []; return `<div class="apay">
    <div class="row" style="justify-content:space-between"><b>${esc(u.full_name || '—')}</b>${st(u.status)}</div>
    <div class="arefsm">${refCode(u.id)}</div>
    <div class="amuted small">${esc(u.email || '')}${u.phone ? ' · ' + esc(u.phone) : ''}</div>
    <div class="adev">${d.length ? d.map(x => `<span>${x.kind === 'telefon' ? '📱' : '💻'} ${esc(x.label || kindName(x.kind))} · ${esc(fmtDate(x.last_seen))}</span>`).join('') : `<span class="amuted">${T('Belum ada peranti')}</span>`}</div>
    <div class="row" style="margin-top:8px"><button class="sbtn sm" data-rst="${esc(u.id)}">${T('Reset peranti')}</button><button class="sbtn sm" data-pw="${esc(u.id)}" data-pwe="${esc(u.email || '')}" data-pwp="${esc(u.phone || '')}">${T('Set kata laluan')}</button></div>
  </div>` }).join('');
}
async function renderAdmin() {
  if (!adminData) { shell(`<div class="acard wide"><p class="center">${T('Memuatkan…')}</p></div>`); await loadAdmin(); }
  const { pays, profs, devs = [], err } = adminData, by = Object.fromEntries(profs.map(p => [p.id, p]));
  const cnt = s => profs.filter(p => p.status === s).length, pend = pays.filter(p => p.status === 'pending');
  const q = (state.adminQ || '').trim().toLowerCase();
  const list = (state.adminFilter === 'pending' ? pend : pays).filter(p => { if (!q) return true; const u = by[p.user_id] || {}; return [refCode(p.user_id), u.full_name, u.email, u.phone].join(' ').toLowerCase().includes(q) });
  const chip = s => `<span class="chip ${s}">${T({ pending: 'Menunggu', approved: 'Disahkan', rejected: 'Ditolak' }[s] || s)}</span>`;
  shell(`<div class="acard wide">
    <div class="row" style="justify-content:space-between"><h2>${T('Admin')}</h2><button class="sbtn sm" id="admReload">${T('Muat semula')}</button></div>
    ${err ? `<div class="amsg">${esc(errText(err))}</div>` : ''}
    <div class="astats"><div><b>${profs.length}</b><span>${T('Pengguna')}</span></div><div><b>${cnt('active')}</b><span>${T('Aktif')}</span></div><div><b>${pend.length}</b><span>${T('Resit menunggu')}</span></div></div>
    <div class="f"><input id="admQ" type="search" placeholder="${T('Cari no. rujukan, nama atau e-mel')}" value="${esc(state.adminQ || '')}"></div>
    <div class="atabs"><button data-f="pending" class="${state.adminFilter === 'pending' ? 'on' : ''}">${T('Menunggu')} (${pend.length})</button><button data-f="all" class="${state.adminFilter === 'all' ? 'on' : ''}">${T('Semua bayaran')} (${pays.length})</button><button data-f="users" class="${state.adminFilter === 'users' ? 'on' : ''}">${T('Pengguna & peranti')}</button></div>
    ${state.adminFilter === 'users' ? usersHtml(profs, devs, q) : list.length ? list.map(p => { const u = by[p.user_id] || {}; return `<div class="apay">
      <div class="row" style="justify-content:space-between"><b>${esc(u.full_name || '—')}</b>${chip(p.status)}</div>
      <div class="arefsm">${refCode(p.user_id)}</div>
      <div class="amuted small">${esc(u.email || '')}${u.phone ? ' · ' + esc(u.phone) : ''}${u.referral ? ' · ' + T('Rujukan') + ': ' + esc(u.referral) : ''}</div>
      <div class="amuted small">${esc(fmtDate(p.created_at))} · ${esc(C.PRICE || 'RM10')}</div>
      <div class="row" style="margin-top:8px"><button class="sbtn sm" data-rc="${esc(p.receipt_path)}">${T('Lihat resit')}</button>
      ${p.status === 'pending' ? `<button class="sbtn sm pri" data-ok="${p.id}">${T('Sahkan')}</button><button class="sbtn sm" data-no="${p.id}">${T('Tolak')}</button>` : ''}
      ${p.status === 'approved' ? `<a class="sbtn sm wa" href="${esc(buyerWa(u, p.user_id))}" target="_blank" rel="noopener">${buyerLbl(u)}</a>` : ''}</div>
    </div>` }).join('') : `<p class="amuted center">${state.adminFilter === 'pending' ? T('Tiada resit yang menunggu. 🎉') : T('Belum ada bayaran.')}</p>`}
    <p style="margin-top:16px"><a class="sbtn abig" href="#studio">${T('Buka studio →')}</a></p>
  </div>`);
  $('#admReload').onclick = async () => { adminData = null; renderAdmin(); };
  const aq = $('#admQ'); if (aq) aq.oninput = () => { state.adminQ = aq.value; const pos = aq.selectionStart; renderAdmin().then(() => { const n = $('#admQ'); if (n) { n.focus(); n.setSelectionRange(pos, pos) } }) };
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { state.adminFilter = b.dataset.f; renderAdmin(); });
  document.querySelectorAll('[data-rst]').forEach(b => b.onclick = () => {
    const box = $('#accModal'); box.hidden = false;
    box.innerHTML = `<div><h3>${T('Reset semua peranti pengguna ini?')}</h3><p class="amuted">${T('Pengguna boleh log masuk semula pada 2 peranti baharu.')}</p><div class="row" style="margin-top:14px"><button class="sbtn pri" id="rsY">${T('Reset peranti')}</button><button class="sbtn" id="rsN">${T('Batal')}</button></div></div>`;
    $('#rsN').onclick = () => box.hidden = true;
    $('#rsY').onclick = async () => { $('#rsY').disabled = true; const { error } = await sb.rpc('am_reset_devices', { p_user: b.dataset.rst }); box.hidden = true; if (error) adminData.err = error; else adminData = null; renderAdmin(); };
  });
  document.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => showReceipt(b.dataset.rc));
  document.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => {
    const box = $('#accModal'); box.hidden = false;
    const gen = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', n = '23456789', r = s => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length]; return 'Am' + Array.from({ length: 4 }, () => r(A)).join('') + Array.from({ length: 4 }, () => r(n)).join(''); };
    box.innerHTML = `<div><h3>${T('Set kata laluan sementara')}</h3><p class="amuted small">${esc(b.dataset.pwe)}</p>
      <p class="amuted">${T('Hanya buat ini selepas anda pasti orang yang meminta ialah pemilik akaun (contohnya mesej dari no. telefon yang sama).')}</p>
      <div class="f"><label for="pwNew">${T('Kata laluan sementara')}</label><input id="pwNew" autocomplete="off" value="${gen()}"></div>
      <p class="amuted small">${T('Semua sesi lama pengguna ini akan dilog keluar.')}</p>
      <div class="row" style="margin-top:12px"><button class="sbtn pri" id="pwY">${T('Set kata laluan')}</button><button class="sbtn" id="pwN">${T('Batal')}</button></div></div>`;
    $('#pwN').onclick = () => box.hidden = true;
    $('#pwY').onclick = async () => {
      const pw = $('#pwNew').value.trim(); if (pw.length < 8) { alert(T('Kata laluan mesti sekurang-kurangnya 8 aksara.')); return; }
      $('#pwY').disabled = true; const { error } = await sb.rpc('am_admin_set_password', { p_user: b.dataset.pw, p_password: pw });
      if (error) { box.innerHTML = `<div><h3>${T('Tidak berjaya')}</h3><p class="amuted">${/function|does not exist|schema cache/i.test(error.message || '') ? T('Fungsi belum dipasang. Jalankan fail supabase/admin-reset-password.sql dalam Supabase SQL Editor dahulu.') : esc(error.message || '')}</p><button class="sbtn" id="pwN2">${T('Tutup')}</button></div>`; $('#pwN2').onclick = () => box.hidden = true; return; }
      const ph = waNum(b.dataset.pwp), msg = T('Hai! Kata laluan sementara AssignMate anda: {p}\nLog masuk dengan e-mel {e}, kemudian simpan kata laluan ini di tempat selamat.', { p: pw, e: b.dataset.pwe });
      box.innerHTML = `<div><h3>✓ ${T('Kata laluan ditukar')}</h3><p class="amuted">${T('Hantar kata laluan sementara kepada pengguna melalui WhatsApp peribadi.')}</p>
        <div class="row" style="margin-top:12px">${ph ? `<a class="sbtn pri" href="https://wa.me/${esc(ph)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${T('Hantar di WhatsApp')}</a>` : ''}<button class="sbtn" id="pwC">${T('Salin mesej')}</button><button class="sbtn" id="pwN3">${T('Tutup')}</button></div></div>`;
      $('#pwC').onclick = async () => { try { await navigator.clipboard.writeText(msg); $('#pwC').textContent = T('Disalin ✓'); } catch (e) {} };
      $('#pwN3').onclick = () => box.hidden = true;
    };
  });
  const review = async (id, ok) => {
    {
      const box = $('#accModal'); box.hidden = false;
      box.innerHTML = `<div><h3>${ok ? T('Sahkan bayaran ini dan aktifkan akaun?') : T('Tolak bayaran ini?')}</h3><div class="row" style="margin-top:14px"><button class="sbtn pri" id="rvY">${ok ? T('Sahkan') : T('Tolak')}</button><button class="sbtn" id="rvN">${T('Batal')}</button></div></div>`;
      $('#rvN').onclick = () => box.hidden = true;
      $('#rvY').onclick = async () => {
        $('#rvY').disabled = true;
        const { error } = await sb.rpc('am_review_payment', { p_id: Number(id), p_approve: ok });
        const pay = adminData.pays.find(x => String(x.id) === String(id)), u = pay ? (adminData.profs.find(x => x.id === pay.user_id) || {}) : {};
        if (error) { box.hidden = true; adminData.err = error; return renderAdmin(); }
        adminData = null; renderAdmin();
        if (ok) {
          const wa = pay ? buyerWa(u, pay.user_id) : '';
          box.innerHTML = `<div class="center"><div class="abadge ok">✓</div><h3>${T('Bayaran disahkan. Akaun {n} kini aktif.', { n: esc(u.full_name || '') })}</h3>
            ${wa ? `<p class="amuted">${waNum(u.phone) ? T('Beritahu pembeli bahawa akaun mereka aktif:') : T('Pembeli ini tidak beri no. WhatsApp. Tekan butang di bawah, kemudian pilih nama pembeli dalam WhatsApp.')}</p><a class="sbtn pri abig wa" href="${esc(wa)}" target="_blank" rel="noopener" id="waGo">${buyerLbl(u)}</a>` : ''}
            <button class="sbtn abig" id="rvX">${T('Tutup')}</button></div>`;
          $('#rvX').onclick = () => box.hidden = true; const g = $('#waGo'); if (g) g.addEventListener('click', () => setTimeout(() => box.hidden = true, 300));
        } else box.hidden = true;
      };
    }
  };
  document.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => review(b.dataset.ok, true));
  document.querySelectorAll('[data-no]').forEach(b => b.onclick = () => review(b.dataset.no, false));
}
async function showReceipt(path) {
  const box = $('#accModal'); box.hidden = false; box.innerHTML = `<div><p>${T('Memuatkan…')}</p></div>`;
  const { data, error } = await sb.storage.from('am-receipts').createSignedUrl(path, 600);
  if (error || !data?.signedUrl) { box.innerHTML = `<div><p>${esc(errText(error))}</p><button class="sbtn" id="rcX">${T('Tutup')}</button></div>`; }
  else {
    const url = data.signedUrl, pdf = /\.pdf$/i.test(path);
    box.innerHTML = `<div class="rcbox">${pdf ? `<p>${T('Resit dalam bentuk PDF.')}</p>` : `<img src="${esc(url)}" alt="${T('Resit')}">`}
      <div class="row" style="margin-top:12px"><a class="sbtn pri" href="${esc(url)}" target="_blank" rel="noopener">${T('Buka saiz penuh')}</a><button class="sbtn" id="rcX">${T('Tutup')}</button></div></div>`;
  }
  $('#rcX').onclick = () => box.hidden = true;
}
document.addEventListener('click', e => { if (e.target.id === 'accModal') e.target.hidden = true; });

/* ---------- kotak akaun dalam studio ---------- */
function renderSide() {
  const tb = $('#trialBar');
  if (tb) {
    tb.hidden = true;
    if (!tb.hidden) {
      const pend = state.payment?.status === 'pending';
      tb.innerHTML = `<span>${pend ? T('⏳ Resit anda sedang disemak. Semua alat boleh digunakan; eksport dibuka selepas akaun aktif.') : T('🎁 Mod cuba percuma: cuba semua alat. Daftar & bayar {p} untuk eksport Word dan simpan ke akaun.', { p: esc(C.PRICE || 'RM10') })}</span>
        <a class="sbtn sm" href="${state.user ? '#bayar' : '#akaun'}" data-tbgo>${pend ? T('Semak status') : state.user ? T('Bayar sekarang') : T('Daftar & beli')}</a>`;
      const g = tb.querySelector('[data-tbgo]'); if (g) g.onclick = () => { if (!state.user) state.tab = 'signup'; };
    }
  }
  renderTopAcc();
  const el = $('#accBox'); if (!el) return;
  if (!state.user) { el.innerHTML = ''; return; }
  if (false) { el.innerHTML = state.ready ? `<div class="howto"><b>${T('Mod cuba percuma')}</b><div class="small amuted">${T('Kerja disimpan dalam peranti ini sahaja.')}</div>
    <div class="row" style="margin-top:8px"><a class="sbtn sm pri" href="#akaun" data-signup>${T('Daftar')}</a><a class="sbtn sm" href="#akaun" data-login>${T('Log masuk')}</a></div></div>` : '';
    el.querySelector('[data-signup]') && (el.querySelector('[data-signup]').onclick = () => state.tab = 'signup');
    el.querySelector('[data-login]') && (el.querySelector('[data-login]').onclick = () => state.tab = 'login');
    return; }
  el.innerHTML = `<div class="howto"><b>${T('Akaun')}</b><div class="small" style="overflow-wrap:anywhere">${esc(state.user.email)}</div>
    <div class="small amuted">${T('Dokumen disimpan ke akaun anda secara automatik.')}</div>
    <div class="row" style="margin-top:8px">${state.admin ? `<a class="sbtn sm" href="#admin">${T('Admin')}</a>` : ''}<button class="sbtn sm" data-chpw>${T('Tukar kata laluan')}</button><button class="sbtn sm" data-logout>${T('Log keluar')}</button></div></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) logout(); if (e.target.closest('[data-chpw]') && state.user) { state.recovery = true; setMsg(''); if (location.hash === '#akaun') render(); else location.hash = '#akaun'; } });

/* menu akaun (kanan atas) + bar lesen (bawah) */
function accName() { return state.profile?.full_name || state.user?.user_metadata?.full_name || state.user?.email || ''; }
function renderTopAcc() {
  const w = $('#accWrap'), lb = $('#licBar'); if (!w) return;
  const on = !!state.user; w.hidden = !on; document.body.classList.toggle('has-acc', on);
  if (lb) { lb.hidden = !on; }
  if (!on) return;
  const n = accName(), first = (n.split(/[\s@]/)[0] || n).toUpperCase().slice(0, 14);
  $('#accName').textContent = first;
  if (lb) { $('#licName').innerHTML = `${T('Dilesenkan kepada')}: <b>${esc(n.toUpperCase())}</b>`; $('#licSync').textContent = allowed() ? T('Disimpan ke akaun anda') : T('Mod cuba: disimpan dalam peranti ini'); }
  $('#accMenu').innerHTML = `<div class="umh"><b>${esc(n)}</b><small>${esc(state.user.email || '')}</small></div>
    <button type="button" data-um="acc">👤 ${T('Akaun & peranti')}</button>
    <button type="button" data-chpw>🔑 ${T('Tukar kata laluan')}</button>
    <button type="button" data-um="help">❓ ${T('Panduan pengguna')}</button>
    <button type="button" data-um="guide">✨ ${T('Panduan berkelip')}: <b>${(localStorage.getItem('am.guide') ?? '1') === '0' ? T('Mati') : T('Hidup')}</b></button>
    ${state.admin ? `<a href="#admin" data-um="x">🛠️ ${T('Admin')}</a>` : ''}
    <button type="button" data-logout>🚪 ${T('Log keluar')}</button>`;
}
function accModal() {
  const m = $('#modal'), b = $('#modalBox'); if (!m || !b || !state.user) return;
  const ok = allowed();
  b.innerHTML = `<h3>${T('Akaun & peranti')}</h3>
    <div class="ainfo"><div><span>${T('Nama')}</span><b>${esc(accName())}</b></div><div><span>${T('E-mel')}</span><b>${esc(state.user.email || '')}</b></div>
    <div><span>${T('Status')}</span><b style="color:${ok ? 'var(--ok)' : 'var(--acc)'}">${ok ? '✓ ' + T('Aktif') : T('Belum aktif')}</b></div>
    <div><span>${T('Lesen')}</span><b>${T('Seumur hidup · 2 peranti')}</b></div><div><span>${T('No. rujukan')}</span><b>${refCode(state.user.id)}</b></div></div>
    <h4>${T('Peranti saya')}</h4><div id="devMine"><p class="pnote">${T('Memuatkan…')}</p></div>
    <div class="row">${ok ? '' : `<a class="sbtn pri" href="#bayar">${T('Bayar sekarang')}</a>`}<button class="sbtn" data-chpw>🔑 ${T('Tukar kata laluan')}</button><button class="sbtn" data-logout>🚪 ${T('Log keluar')}</button></div>`;
  m.hidden = false;
  const draw = async (D, fresh) => {
    if (!D || fresh) D = await loadDevices(); const el = $('#devMine'); if (!el || !state.user) return;
    if (!D || !D.list.length) { el.innerHTML = `<p class="pnote">${T('Perlu tukar peranti? Hubungi admin untuk reset peranti.')}</p>`; return; }
    el.innerHTML = devRows(D); wireDevices(el, D, x => draw(D, x === true), () => { window.AM_APP?.toast?.(T('Peranti dibuang.')); draw(null); });
  };
  draw(null);
}
document.addEventListener('click', e => {
  const btn = e.target.closest('#accBtn'), menu = $('#accMenu');
  if (btn) { e.stopPropagation(); renderTopAcc(); menu.hidden = !menu.hidden; return; }
  const it = e.target.closest('#accMenu [data-um],#accMenu [data-chpw],#accMenu [data-logout]');
  if (menu && !menu.hidden && (it || !e.target.closest('#accMenu'))) menu.hidden = true;
  if (!it) return;
  const k = it.dataset.um;
  if (k === 'acc') accModal();
  else if (k === 'help') $('#helpBtn')?.click();
  else if (k === 'guide') { const off = (localStorage.getItem('am.guide') ?? '1') === '0'; localStorage.setItem('am.guide', off ? '1' : '0'); window.AM_APP?.toast?.(T(off ? 'Panduan berkelip dihidupkan' : 'Panduan berkelip dimatikan')); }
  else if (k === 'lang') { document.querySelector('.lb-s')?.click(); setTimeout(renderTopAcc, 50); }
});
async function pull(id) {
  if (!allowed() || !id) return null;
  try { const { data, error } = await sb.from('am_documents').select('data,updated_at').eq('id', id).maybeSingle(); return error || !data?.data ? null : { data: data.data, base: Date.parse(data.updated_at) }; } catch (e) { return null; }
}
window.AM_ACC = { gate, push, remove, render, state, isTrial, upsell, pull, renderTopAcc, know, known, cloudBad: id => bad.has(id) || !!state.offline };
document.addEventListener("click", e => { if (e.target.closest(".langbtn")) setTimeout(renderTopAcc, 60); });

async function init() {
  render();
  try { await refreshState(); } catch (e) { state.ready = true; if (storedUser()) state.neterr = true; }
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') { state.user = null; state.recovery = false; render(); } if (ev === 'PASSWORD_RECOVERY') { state.recovery = true; refreshState().then(render); } });
  if (state.recovery && state.user) render();
  window.AM_ROUTE?.(); render();
}
addEventListener('hashchange', render);
addEventListener('DOMContentLoaded', init);
}
}
