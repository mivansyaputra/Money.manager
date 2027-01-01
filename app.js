'use strict';
const CATS = ['Makan & Minum','Belanja Dapur','Transportasi','Listrik & Air','Pulsa & Internet','Sewa/KPR','Kesehatan','Pendidikan','Cicilan & Utang','Keluarga','Sedekah & Zakat','Hiburan','Belanja Pribadi','Nongkrong & Jajan','Liburan','Langganan Digital','Dana Darurat','Investasi','Lain-lain'];
const KEYS = {'Makan & Minum':'makan|minum|kopi|nasi|bakso','Belanja Dapur':'beras|sayur|dapur|pasar','Transportasi':'bensin|parkir|ojek|gojek|grab','Listrik & Air':'listrik|pln|pdam','Pulsa & Internet':'pulsa|kuota|wifi|internet','Kesehatan':'obat|dokter','Pendidikan':'buku|spp|sekolah','Sedekah & Zakat':'sedekah|zakat|infak','Nongkrong & Jajan':'jajan|nongkrong','Cicilan & Utang':'cicilan|utang'};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rp = n => S?.hide ? 'Rp ••••' : (n < 0 ? '-' : '') + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const num = v => Number(String(v).replace(/\D/g, ''));
const sum = a => a.reduce((t, x) => t + x.amt, 0);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICONS = {
  home:'M3 11l9-8 9 8M5 10v10h14V10', clock:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18', card:'M3 6h18v12H3zM3 10h18', chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',
  wallet:'M3 7h15v-3H5a2 2 0 00-2 3v11a2 2 0 002 2h15V7M16 13h.01', cash:'M2 6h20v12H2zM12 9a3 3 0 100 6 3 3 0 000-6', bank:'M3 10l9-6 9 6zM6 10v8M12 10v8M18 10v8M3 20h18', phone:'M7 3h10v18H7zM11 18h2',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7M12 9a3 3 0 100 6 3 3 0 000-6', eyeoff:'M3 3l18 18M10 6c7-2 12 6 12 6l-3 4M6 7c-3 2-4 5-4 5s4 7 10 7l4-1',
  gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', alert:'M12 4l9 16H3zM12 10v4M12 17h.01', pie:'M12 3v9h9a9 9 0 11-9-9', target:'M12 3a9 9 0 100 18 9 9 0 000-18M12 8a4 4 0 100 8 4 4 0 000-8',
  repeat:'M4 9V7h15l-3-3M20 15v2H5l3 3', down:'M12 3v12M7 10l5 5 5-5M4 21h16', up:'M12 16V4M7 9l5-5 5 5M4 21h16', plus:'M12 5v14M5 12h14', minus:'M5 12h14', check:'M5 12l5 5 9-10',
  edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', file:'M6 3h8l4 4v14H6zM14 3v4h4', info:'M12 3a9 9 0 100 18 9 9 0 000-18M12 11v6M12 7h.01', brush:'M14 4l6 6-9 9H5v-6zM12 6l6 6'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${Object.hasOwn(ICONS, n) ? ICONS[n] : ICONS.wallet}"/></svg>`;
const EMO = {'🏠':'home','🕘':'clock','💳':'card','📊':'chart','👁':'eye','🙈':'eyeoff','⚙':'gear','⚠':'alert','🍩':'pie','🎯':'target','🔁':'repeat','📥':'down','💾':'up','📄':'file','💰':'plus','💸':'minus','➕':'plus','✅':'check','✏':'edit','🗑':'trash','👛':'wallet','ⓘ':'info','🎨':'brush','👋':''};
// hanya teks yang diganti, isi tag dibiarkan
const ico = h => h.replace(new RegExp(`<[^>]*>|(${Object.keys(EMO).join('|')})\\uFE0F?`, 'gu'), (m, e) => e ? (EMO[e] ? ic(EMO[e]) : '') : m);

let db, S, page = 'home', month = today().slice(0, 7), q = '', fType = '';
const blank = () => ({v:1, wallets:['Tunai','Mandiri','BNI','GoPay','OVO','DANA'].map(n => ({id:n.toLowerCase(), nama:n, awal:0})), tx:[], budgets:{}, goals:[], subs:[], first:Date.now(), lastBackup:0});

function idb(mode, fn) {
  return new Promise((ok, no) => {
    const t = db.transaction('kv', mode), r = fn(t.objectStore('kv'));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}
async function save() {
  try { await idb('readwrite', s => s.put(S, 'state')); render(); return true; }
  catch (e) { alert('Gagal menyimpan: ' + e.message); return false; }
}

const wName = id => S.wallets.find(w => w.id === id)?.nama ?? '?';
const bal = w => S.tx.reduce((t, x) => {
  if (x.w === w.id) t += x.type === 'in' ? x.amt : -x.amt;
  if (x.type === 'move' && x.w2 === w.id) t += x.amt;
  return t;
}, w.awal);
const inMonth = (m, type) => S.tx.filter(x => x.date.startsWith(m) && x.type === type);
const byCat = m => inMonth(m, 'out').reduce((o, x) => (o[x.cat] = (o[x.cat] || 0) + x.amt, o), {});
const prevMonth = m => { let [y, b] = m.split('-').map(Number); if (--b < 1) { b = 12; y--; } return `${y}-${String(b).padStart(2, '0')}`; };
const budgetTotal = () => Object.values(S.budgets).reduce((a, b) => a + b, 0);
const bar = p => `<div class="bar"><i class="${p > 100 ? 'over' : ''}" style="width:${Math.min(p, 100)}%"></i></div>`;
const opts = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');

function txRow(x, actions) {
  const title = x.type === 'move' ? `${wName(x.w)} ke ${wName(x.w2)}` : x.type === 'save' ? 'Ditabung: ' + (S.goals.find(g => g.id === x.goal)?.nama ?? 'target dihapus') : x.cat;
  const icon = {in:'💰', out:'💸', move:'🔁', save:'🎯'}[x.type];
  return `<div class="card row"><span>${icon}</span><div class="grow">${esc(title)}<br><small>${esc(x.date)}, ${esc(wName(x.w))} ${esc(x.note)}</small></div>
  <div><b>${x.type === 'in' ? '+' : x.type === 'out' ? '-' : ''}${rp(x.amt)}</b>${actions ? `<div class="chips"><button data-act="edit" data-id="${x.id}" aria-label="Edit">✏️</button><button data-act="del" data-id="${x.id}" aria-label="Hapus">🗑️</button></div>` : ''}</div></div>`;
}
const card = (h, body) => `<h2>${h}</h2><div class="card">${body}</div>`;
const monthInput = () => `<label>Bulan<input type="month" id="month" value="${month}"></label>`;
const days = () => { const [y, m] = month.split('-').map(Number); return [new Date(y, m, 0).getDate(), new Date(y, m - 1, 1).getDay()]; };
function calendar() {
  const [n, start] = days(), has = new Set(S.tx.map(x => x.date));
  let h = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(start);
  for (let i = 1; i <= n; i++) { const d = `${month}-${String(i).padStart(2, '0')}`; h += `<span class="${d === today() ? 'now' : has.has(d) ? 'has' : ''}">${i}</span>`; }
  return `<div class="cal">${h}</div>`;
}
function columns() {
  const w = [0,1,2,3,4].map(i => ['in','out'].map(t => sum(inMonth(month, t).filter(x => Math.floor((+x.date.slice(8) - 1) / 7) === i))));
  const max = Math.max(1, ...w.flat());
  return `<div class="cols">${w.map(p => `<div>${p.map(v => `<i style="height:${v / max * 100}%"></i>`).join('')}</div>`).join('')}</div><small>Per minggu: <b class="in">masuk</b> dan <b class="out">keluar</b></small>`;
}
function worth() {
  const end = new Date(today());
  const pts = [...Array(30)].map((_, i) => { const d = new Date(end - (29 - i) * 864e5).toISOString().slice(0, 10);
    return S.wallets.reduce((t, w) => t + w.awal, 0) + S.tx.filter(x => x.date <= d).reduce((t, x) => t + (x.type === 'in' ? x.amt : x.type === 'move' ? 0 : -x.amt), 0); });
  const lo = Math.min(...pts), span = Math.max(...pts) - lo || 1;
  return `<svg viewBox="0 0 290 80" width="100%" aria-label="Grafik saldo 30 hari"><polyline fill="none" stroke="#e0806a" stroke-width="2" points="${pts.map((v, i) => `${i * 10},${74 - (v - lo) / span * 68}`).join(' ')}"/></svg><small>Saldo 30 hari terakhir</small>`;
}
const total = () => S.wallets.reduce((t, w) => t + bal(w), 0);
function filtered() {
  const list = S.tx.filter(x => x.date.startsWith(month) && (!fType || x.type === fType) && `${x.cat} ${x.note} ${wName(x.w)}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date));
  return list.map((x, i) => (x.date !== list[i - 1]?.date ? `<h2>${x.date === today() ? 'Hari ini' : esc(x.date)}</h2>` : '') + txRow(x, true)).join('') || '<p class="card">Tidak ada transaksi.</p>';
}
const views = {
  home() {
    const used = byCat(month), out = sum(inMonth(month, 'out')), count = S.tx.filter(x => x.date.startsWith(month)).length;
    const colors = ['#e0806a','#5cc9a0','#e5b25d','#6fa8dc','#b08ac4','#8a9a9a'];
    const top = Object.entries(used).sort((a, b) => b[1] - a[1]);
    if (top.length > 6) top.splice(5, Infinity, ['Kategori lain', top.slice(5).reduce((t, x) => t + x[1], 0)]);
    let at = 0;
    const ring = top.map(([, n], i) => `${colors[i]} ${at}% ${at += n / out * 100}%`).join() || 'var(--soft) 0 100%';
    const late = S.tx.length && Date.now() - (S.lastBackup || S.first) > 7 * 864e5;
    return `<div class="row"><h1>Dompetku</h1><div><button data-act="hide" aria-label="Sembunyikan nominal">${S.hide ? '🙈' : '👁️'}</button> <button data-go="set" aria-label="Pengaturan">⚙️</button></div></div>
    ${late ? '<div class="card">⚠️ Belum backup lebih dari 7 hari. <button data-act="backup">Backup</button></div>' : ''}
    ${monthInput()}<div class="card grid"><div><small>Pengeluaran</small><b class="out">${rp(out)}</b></div><div><small>Pemasukan</small><b class="in">${rp(sum(inMonth(month, 'in')))}</b></div></div>
    <div class="quick"><button data-go="budget">🍩<span>Anggaran</span></button><button data-go="goals">🎯<span>Target</span></button><button data-go="subs">🔁<span>Langganan</span></button><button data-act="import">📥<span>Impor</span></button></div>
    ${card('Periode ini', `<div class="ring" style="background:conic-gradient(${ring})"><span>${count}<br><small>transaksi</small></span></div>${top.map(([c, n], i) => `<div class="row"><span><b style="color:${colors[i]}">●</b> ${esc(c)}</span><span>${rp(n)}</span></div>`).join('')}`)}
    ${card('Arus kas', columns())}${card('Kalender', calendar())}`;
  },
  wallets: () => `<h1>Dompet</h1><div class="card"><small>Semua saldo</small><b class="big" id="total" data-n="${total()}">${rp(total())}</b></div>
    <div class="stack">${S.wallets.map((w, i) => `<button class="card" data-act="wallet" data-id="${esc(w.id)}" style="background:hsl(${(i * 55 + 12) % 360} 45% 32%)"><span>👛 ${esc(w.nama)}</span><b>${rp(bal(w))}</b></button>`).join('')}</div><div class="chips"><button data-act="wallet">➕ Dompet baru</button></div>`,
  stats: () => `<h1>Statistik</h1>${monthInput()}${card('Kekayaan', `<b class="big">${rp(total())}</b>${worth()}`)}${card('Arus kas', columns())}`,
  subs: () => `<h1>Langganan</h1>${S.subs.map(s => `<div class="card row"><span class="grow">${esc(s.nama)}<br><small>${rp(s.amt)}</small></span><button data-act="pay" data-id="${s.id}">✅ Bayar</button><button data-act="sub" data-id="${s.id}">✏️</button></div>`).join('')}<div class="chips"><button data-act="sub">➕ Tambah</button></div>`,
  set: () => `<h1>Pengaturan</h1><div class="card"><small>Tampilan</small><div class="chips">${Object.entries(THEMES).map(([k, v]) => `<button data-act="theme" data-id="${k}" class="${(S.theme || 'auto') === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>${[['backup','💾 Backup sekarang'],['import','📥 Impor JSON'],['csv','📄 Ekspor CSV']].map(([a, l]) => `<button class="card" style="width:100%;text-align:left" data-act="${a}">${l}</button>`).join('')}`,
  history: () => `<h1>Riwayat</h1><label>Bulan<input type="month" id="month" value="${month}"></label>
    <label>Cari<input id="q" value="${esc(q)}" placeholder="kategori, catatan, dompet"></label>
    <label>Jenis<select id="ftype">${opts([['','Semua'],['out','Pengeluaran'],['in','Pemasukan'],['move','Pindah dana'],['save','Ditabung']], fType)}</select></label>
    <div id="list">${filtered()}</div>`,
  budget() {
    const used = byCat(month), last = byCat(prevMonth(month)), out = sum(inMonth(month, 'out')), prev = sum(inMonth(prevMonth(month), 'out'));
    const total = budgetTotal(), pct = total ? Math.round(out / total * 100) : 0;
    const colors = ['#24685F','#D46F59','#E5B25D','#4A9488','#8C6A9E','#6B8F4E','#A8A29A'];
    const top = Object.entries(used).sort((a, b) => b[1] - a[1]);
    if (top.length > 7) top.splice(6, Infinity, ['Kategori lain', top.slice(6).reduce((t, x) => t + x[1], 0)]);
    let at = 0;
    const slices = top.map(([, n], i) => `${colors[i]} ${at}% ${at += n / out * 100}%`).join();
    return `<h1>Anggaran</h1><label>Bulan<input type="month" id="month" value="${month}"></label>
    <div class="card"><div class="ring" style="background:conic-gradient(${pct > 100 ? '#D46F59' : '#24685F'} ${pct}%,#eee6da 0)"><span>${total ? pct + '%' : '-'}</span></div>
    <p>Terpakai ${rp(out)} dari ${rp(total)}</p><small>Bulan lalu ${rp(prev)}; selisih ${rp(out - prev)}</small></div>
    ${top.length ? `<div class="card"><div class="ring" style="background:conic-gradient(${slices})"><span>🍩</span></div>${top.map(([c, n], i) => `<div><b style="color:${colors[i]}">●</b> ${esc(c)} ${Math.round(n / out * 100)}%</div>`).join('')}</div>` : ''}
    <h2>Per kategori (ketuk untuk atur)</h2>${CATS.map(c => `<button class="card" style="width:100%;text-align:left" data-act="budget" data-id="${esc(c)}"><div class="row"><span>${esc(c)}</span><small>${rp(used[c] || 0)} / ${S.budgets[c] ? rp(S.budgets[c]) : 'belum diatur'}</small></div>${S.budgets[c] ? bar((used[c] || 0) / S.budgets[c] * 100) : ''}<small>Bulan lalu ${rp(last[c] || 0)}</small></button>`).join('')}`;
  },
  goals: () => `<h1>Target</h1><button class="primary" data-act="goal">➕ Target baru</button>${S.goals.map(g => {
    const got = sum(S.tx.filter(x => x.goal === g.id)), pct = Math.round(got / g.target * 100);
    return `<div class="card"><b>${esc(g.nama)}</b><br><small>Tenggat ${esc(g.due || '-')}</small><p>${rp(got)} / ${rp(g.target)} (${pct}%)</p>${bar(pct)}<div class="chips"><button class="primary" data-act="setor" data-id="${g.id}">Setor</button><button data-act="goal" data-id="${g.id}">Edit</button></div></div>`;
  }).join('') || '<p class="card">Belum ada target.</p>'}`
};

const dark = matchMedia('(prefers-color-scheme: dark)');
const THEMES = {auto: 'Ikut HP', light: 'Terang', dark: 'Gelap'};
function applyTheme() {
  const t = S.theme && S.theme !== 'auto' ? S.theme : dark.matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#191725' : '#e9e6f6';
}
dark.addEventListener('change', () => S && applyTheme());
function render() {
  applyTheme();
  $('#view').innerHTML = ico(views[page]()) + '<input type="file" id="file" accept=".json,.txt" hidden>';
  document.querySelectorAll('nav [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === page));
}
function countUp() {
  const el = $('#total');
  if (!el || still) return;
  const n = +el.dataset.n, t0 = performance.now();
  const step = t => { const p = Math.max(0, Math.min((t - t0) / 350, 1)); el.textContent = rp(n * p); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let timer;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = ico(`<span>✅ ${esc(msg)}</span>${undo ? '<button>Urungkan</button>' : ''}`);
  t.className = 'show';
  if (undo) t.querySelector('button').onclick = () => { undo(); t.className = ''; };
  clearTimeout(timer); timer = setTimeout(() => t.className = '', 5000);
}

// Bottom sheet umum
function sheet(html, onSave, onDelete) {
  const d = $('#sheet');
  d.innerHTML = ico(`<form>${html}<p class="err" role="alert"></p><div class="foot"><button type="button" class="x">Batal</button>${onDelete ? '<button type="button" class="rm">Hapus</button>' : ''}<button class="primary">Simpan</button></div></form>`);
  d.querySelector('.x').onclick = () => d.close();
  if (onDelete) d.querySelector('.rm').onclick = async () => { if (confirm('Hapus data ini?')) { onDelete(); if (await save()) d.close(); } };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const err = onSave(Object.fromEntries(new FormData(e.target)));
    if (err) { d.querySelector('.err').textContent = err; return; }
    if (await save()) { d.close(); toast('Tersimpan'); }
  };
  d.showModal();
  return d;
}
const field = (label, name, value = '', type = 'text', extra = '') => `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const money = (label, name, value) => field(label, name, value || '', 'text', 'inputmode="numeric"');

function txSheet(x = {}) {
  let type = x.type || 'out';
  const wallets = S.wallets.map(w => [w.id, w.nama]);
  const d = sheet(`<h2>Catat transaksi</h2>
    ${type === 'save' ? '' : `<label>Catat cepat<input id="quick" placeholder="makan 35rb tunai"></label><div class="chips">${[['out','Pengeluaran'],['in','Pemasukan'],['move','Pindah dana']].map(([v, l]) => `<button type="button" data-type="${v}">${l}</button>`).join('')}</div>`}
    ${money('Nominal (Rp)', 'amt', x.amt)}<div class="chips">${[10, 20, 50, 100, 500].map(n => `<button type="button" data-add="${n * 1000}">+${n}rb</button>`).join('')}</div>
    <label id="lcat">Kategori<select name="cat">${opts(CATS.map(c => [c, c]), x.cat)}</select></label>
    <label>Dari/ke dompet<select name="w">${opts(wallets, x.w)}</select></label>
    <label id="lw2">Dompet tujuan<select name="w2">${opts(wallets, x.w2 || wallets[1]?.[0])}</select></label>
    ${type === 'save' ? `<label>Target<select name="goal">${opts(S.goals.map(g => [g.id, g.nama]), x.goal)}</select></label>` : ''}
    ${field('Tanggal', 'date', x.date || today(), 'date', 'required')}${field('Catatan', 'note', x.note)}`,
  f => {
    const amt = num(f.amt);
    if (!amt) return 'Isi nominal lebih dari 0.';
    if (type === 'move' && f.w === f.w2) return 'Dompet asal dan tujuan harus beda.';
    const t = {id: x.id || uid(), type, amt, cat: type === 'out' || type === 'in' ? f.cat : '', w: f.w, w2: type === 'move' ? f.w2 : '', goal: type === 'save' ? f.goal : '', date: f.date, note: f.note.trim()};
    const i = S.tx.findIndex(y => y.id === t.id);
    i < 0 ? S.tx.push(t) : S.tx[i] = t;
  });
  const el = n => d.querySelector(`[name=${n}]`);
  const setType = v => {
    type = v;
    d.querySelectorAll('[data-type]').forEach(b => b.classList.toggle('on', b.dataset.type === v));
    d.querySelector('#lcat').hidden = v === 'move' || v === 'save';
    d.querySelector('#lw2').hidden = v !== 'move';
  };
  setType(type);
  d.querySelectorAll('[data-type]').forEach(b => b.onclick = () => setType(b.dataset.type));
  d.querySelectorAll('[data-add]').forEach(b => b.onclick = () => el('amt').value = num(el('amt').value) + +b.dataset.add);
  const quick = d.querySelector('#quick');
  if (quick) {
    quick.oninput = () => {
      const s = quick.value.toLowerCase(), m = s.match(/(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?\b/);
      if (m) el('amt').value = m[2] ? Math.round(parseFloat(m[1].replace(',', '.')) * (m[2][0] === 'j' ? 1e6 : 1e3)) : num(m[1]);
      setType(/gaji|terima|bonus|masuk/.test(s) ? 'in' : 'out');
      const w = S.wallets.find(w => s.includes(w.nama.toLowerCase()));
      if (w) el('w').value = w.id;
      el('cat').value = Object.keys(KEYS).find(c => new RegExp(`\\b(${KEYS[c]})\\b`).test(s)) || 'Lain-lain';
      el('note').value = quick.value;
    };
    quick.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); quick.blur(); } };
  }
}

function walletSheet(id) {
  const w = S.wallets.find(x => x.id === id), at = S.wallets.indexOf(w);
  const used = w && (S.tx.some(x => x.w === w.id || x.w2 === w.id) || S.subs.some(x => x.w === w.id));
  let icon = w?.icon || 'wallet';
  const d = sheet(`<h2>${w ? 'Atur dompet' : 'Dompet baru'}</h2>${field('Nama', 'nama', w?.nama, 'text', 'required')}
    <label>Ikon</label><div class="chips">${['wallet','cash','bank','card','phone','target'].map(n => `<button type="button" data-icon="${n}" class="${n === icon ? 'on' : ''}" aria-label="${n}">${ic(n)}</button>`).join('')}</div>
    ${field('Saldo saat ini (Rp)', 'saldo', w ? bal(w) : '', 'text', 'inputmode="text"')}
    ${w ? `<label>Urutan<select name="pos">${opts(S.wallets.map((_, i) => [String(i), `Posisi ${i + 1}`]), String(at))}</select></label>` : ''}
    ${used ? '<p class="mut">Dompet ini punya transaksi atau langganan, jadi tidak bisa dihapus.</p>' : ''}`,
  f => {
    const nama = f.nama.trim();
    if (!nama) return 'Nama wajib diisi.';
    const saldo = (f.saldo.trim().startsWith('-') ? -1 : 1) * num(f.saldo);
    const item = w || {id: uid(), awal: 0};
    item.awal = saldo - (w ? bal(w) - w.awal : 0);
    Object.assign(item, {nama, icon});
    if (!w) S.wallets.push(item);
    else { S.wallets.splice(at, 1); S.wallets.splice(+f.pos, 0, item); }
  }, w && !used && S.wallets.length > 1 && (() => S.wallets.splice(at, 1)));
  d.querySelectorAll('[data-icon]').forEach(b => b.onclick = () => {
    icon = b.dataset.icon;
    d.querySelectorAll('[data-icon]').forEach(x => x.classList.toggle('on', x === b));
  });
}
function goalSheet(id) {
  const g = S.goals.find(x => x.id === id);
  sheet(`<h2>Target</h2>${field('Nama', 'nama', g?.nama, 'text', 'required')}${money('Nominal target (Rp)', 'target', g?.target)}${field('Tenggat', 'due', g?.due, 'date')}`, f => {
    const data = {nama: f.nama.trim(), target: num(f.target), due: f.due};
    if (!data.nama || !data.target) return 'Isi nama dan nominal.';
    g ? Object.assign(g, data) : S.goals.push({id: uid(), ...data});
  }, g && (() => {
    // setoran ikut dihapus, uangnya kembali ke dompet
    S.goals = S.goals.filter(x => x !== g);
    S.tx = S.tx.filter(x => x.goal !== g.id);
  }));
}
function subSheet(id) {
  const s = S.subs.find(x => x.id === id);
  sheet(`<h2>Langganan</h2>${field('Nama', 'nama', s?.nama, 'text', 'required')}${money('Nominal (Rp)', 'amt', s?.amt)}<label>Bayar dari<select name="w">${opts(S.wallets.map(w => [w.id, w.nama]), s?.w)}</select></label><label>Kategori<select name="cat">${opts(CATS.map(c => [c, c]), s?.cat || 'Langganan Digital')}</select></label>`, f => {
    const data = {nama: f.nama.trim(), amt: num(f.amt), w: f.w, cat: f.cat};
    if (!data.nama || !data.amt) return 'Isi nama dan nominal.';
    s ? Object.assign(s, data) : S.subs.push({id: uid(), ...data});
  }, s && (() => S.subs = S.subs.filter(x => x !== s)));
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function backup() {
  const text = JSON.stringify(S), name = `dompetku-${today()}`;
  // .txt: banyak browser menolak membagikan file .json
  const file = new File([text], name + '.json.txt', {type: 'text/plain'});
  try {
    if (navigator.canShare?.({files: [file]})) await navigator.share({files: [file]});
    else download(name + '.json', text, 'application/json');
  } catch (e) {
    if (e.name === 'AbortError') return;
    download(name + '.json', text, 'application/json');
  }
  S.lastBackup = Date.now();
  if (await save()) toast('Backup dibuat, cek file tersimpan');
}
function valid(d) {
  const str = v => typeof v === 'string', n = v => Number.isFinite(v), id = v => str(v) && /^[\w -]+$/.test(v);
  return d?.v === 1 && [d.wallets, d.tx, d.goals, d.subs].every(Array.isArray) && d.budgets && Object.values(d.budgets).every(n)
    && d.wallets.every(w => id(w.id) && str(w.nama) && n(w.awal))
    && d.tx.every(x => id(x.id) && ['in','out','move','save'].includes(x.type) && n(x.amt) && str(x.date))
    && d.goals.every(g => id(g.id) && str(g.nama) && n(g.target))
    && d.subs.every(s => id(s.id) && str(s.nama) && n(s.amt));
}
async function importFile(f) {
  try {
    const d = JSON.parse(await f.text());
    if (!valid(d)) throw new Error();
    if (!confirm(`Ganti SEMUA data sekarang dengan backup berisi ${d.tx.length} transaksi?`)) return;
    const old = S; S = d;
    if (await save()) toast('Data dipulihkan'); else S = old;
  } catch { alert('File ini bukan backup DompetKu yang valid.'); }
}
function csv() {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const rows = [['Tanggal','Jenis','Kategori','Dompet','Tujuan','Nominal','Catatan'], ...S.tx.map(x => [x.date, x.type, x.cat, wName(x.w), x.w2 ? wName(x.w2) : '', x.amt, x.note])];
  download(`dompetku-${today()}.csv`, '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n'), 'text/csv');
}

const acts = {
  add: () => txSheet(),
  edit: id => txSheet(S.tx.find(x => x.id === id)),
  async del(id) {
    const i = S.tx.findIndex(x => x.id === id), [x] = S.tx.splice(i, 1);
    if (await save()) toast('Dihapus', () => { S.tx.splice(i, 0, x); save(); });
  },
  hide() { S.hide = !S.hide; save(); },
  theme(t) { S.theme = t; save(); },
  wallet: walletSheet, goal: goalSheet, sub: subSheet,
  setor: id => txSheet({type: 'save', goal: id}),
  async pay(id) {
    const s = S.subs.find(x => x.id === id), t = {id: uid(), type: 'out', amt: s.amt, cat: s.cat, w: s.w, date: today(), note: s.nama};
    S.tx.push(t);
    if (await save()) toast(s.nama + ' dibayar', () => { S.tx = S.tx.filter(x => x !== t); save(); });
  },
  budget: c => sheet(`<h2>Anggaran ${esc(c)}</h2>${money('Batas per bulan (Rp), kosongkan untuk hapus', 'amt', S.budgets[c])}`, f => {
    num(f.amt) ? S.budgets[c] = num(f.amt) : delete S.budgets[c];
  }),
  backup, csv, import: () => $('#file').click()
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-go]');
  if (!b) return;
  if (b.dataset.go) { page = b.dataset.go; render(); countUp(); scrollTo(0, 0); }
  else acts[b.dataset.act](b.dataset.id);
});
document.addEventListener('change', e => {
  if (e.target.id === 'month' && e.target.value) { month = e.target.value; render(); }
  if (e.target.id === 'ftype') { fType = e.target.value; $('#list').innerHTML = filtered(); }
  if (e.target.id === 'file' && e.target.files[0]) importFile(e.target.files[0]);
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { q = e.target.value; $('#list').innerHTML = filtered(); }
});

$('nav').innerHTML = ico($('nav').innerHTML);
const open = indexedDB.open('dompetku2', 1);
open.onupgradeneeded = () => open.result.createObjectStore('kv');
open.onerror = () => $('#view').textContent = 'Penyimpanan browser tidak bisa dibuka. Jangan pakai mode privat.';
open.onsuccess = async () => {
  db = open.result;
  S = await idb('readonly', s => s.get('state')) || blank();
  navigator.storage?.persist?.();
  render(); countUp();
};

// Offline dan tombol "Update tersedia"
if ('serviceWorker' in navigator) {
  let updating = false;
  const offer = w => {
    const b = document.createElement('button');
    b.className = 'primary update';
    b.textContent = 'Update tersedia, ketuk untuk memuat';
    b.onclick = () => { updating = true; w.postMessage('update'); };
    document.body.append(b);
  };
  navigator.serviceWorker.register('sw.js').then(r => {
    if (r.waiting) offer(r.waiting);
    r.onupdatefound = () => {
      const w = r.installing;
      w.onstatechange = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); };
    };
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
}
