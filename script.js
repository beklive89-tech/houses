'use strict';
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;
const fb = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g"><stop offset="0" stop-color="#0b8f9c"/><stop offset="1" stop-color="#ff7a45"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="320" font-size="48" fill="#fff" text-anchor="middle" font-family="sans-serif">🏠 ${String(t).replace(/[<&]/g, '')}</text></svg>`);

/* ---------- Ma'lumotlar ---------- */
const TYPES = [
  { n: 'Zamonaviy ko‘p qavatli dom', r: [1, 3], a: [45, 120], p: 1900, f: [2, 25], i: ['1545324418-cc1a3fa10c00', '1486406146926-c627a92ad1ab', '1460317442991-0ec209397118'] },
  { n: 'Hashamatli penthouse', r: [3, 5], a: [180, 420], p: 6500, f: [20, 60], i: ['1512917774080-9991f1c4c750', '1567496898669-ee935f5f647a', '1600607687939-ce8a6c25118c'] },
  { n: 'Kottej', r: [2, 4], a: [90, 200], p: 2300, f: [1, 2], i: ['1518780664697-55e3ad937233', '1480074568708-e7b720bb3f09', '1572120360610-d971b9d7767c'] },
  { n: 'Villa', r: [4, 5], a: [250, 600], p: 4200, f: [1, 3], i: ['1613490493576-7fde63acd811', '1580587771525-78b9dba3b914', '1600585154340-be6161a56a0c'] },
  { n: 'Bir xonali kvartira', r: [1, 1], a: [32, 50], p: 2100, f: [1, 16], i: ['1522708323590-d24dbb6b0267', '1502672260266-1c1ef2d93688', '1493809842364-78817add7ffb'] },
  { n: 'Ikki xonali kvartira', r: [2, 2], a: [55, 80], p: 2000, f: [1, 16], i: ['1560448204-e02f11c3d0e2', '1560185893-a55cbc8c57e8', '1484154218962-a197022b5858'] },
  { n: 'Uch xonali kvartira', r: [3, 3], a: [80, 120], p: 1950, f: [1, 16], i: ['1560185127-6ed189bf02f4', '1556909114-f6e7ad7d3136', '1565182999561-18d7dc61c393'] },
  { n: 'Oilaviy uy', r: [3, 5], a: [120, 260], p: 2400, f: [1, 2], i: ['1564013799919-ab600027ffc6', '1568605114967-8130f3a36994', '1570129477492-45c003edd2be'] },
  { n: 'Premium apartament', r: [2, 4], a: [90, 200], p: 3800, f: [5, 40], i: ['1600596542815-ffad4c1539a9', '1600607687644-c7171b42498f', '1560448075-bb485b067938'] },
  { n: 'Studiya kvartira', r: [1, 1], a: [22, 40], p: 2300, f: [1, 20], i: ['1536376072261-38c75010e6c9', '1554995207-c18c203602cb', '1505691938895-1758d7feb511'] }
];
const COUNTRIES = [
  ['O‘zbekiston', 'Toshkent,Samarqand,Buxoro,Xiva', .35], ['AQSH', 'Nyu-York,Los-Anjeles,Mayami,Chikago', 1.6], ['Buyuk Britaniya', 'London,Manchester,Edinburg', 1.5],
  ['Germaniya', 'Berlin,Myunxen,Gamburg', 1.1], ['Fransiya', 'Parij,Nitsa,Lion', 1.3], ['Italiya', 'Rim,Milan,Florensiya', 1], ['Ispaniya', 'Madrid,Barselona,Valensiya', .9],
  ['Turkiya', 'Istanbul,Antaliya,Ankara', .55], ['BAA', 'Dubay,Abu-Dabi', 1.4], ['Saudiya Arabistoni', 'Ar-Riyod,Jidda', .9], ['Qatar', 'Doha,Lusayl', 1.3],
  ['Yaponiya', 'Tokio,Kioto,Osaka', 1.2], ['Janubiy Koreya', 'Seul,Busan', 1.2], ['Xitoy', 'Shanxay,Pekin,Shenchjen', .9], ['Hindiston', 'Mumbay,Dehli,Bangalor', .4],
  ['Kanada', 'Toronto,Vankuver,Monreal', 1.2], ['Avstraliya', 'Sidney,Melburn,Brisben', 1.3], ['Shveysariya', 'Syurix,Jeneva,Lugano', 2.2], ['Shvetsiya', 'Stokgolm,Gyoteborg', 1.1],
  ['Norvegiya', 'Oslo,Bergen', 1.3], ['Niderlandiya', 'Amsterdam,Rotterdam', 1.3], ['Polsha', 'Varshava,Krakov', .6], ['Rossiya', 'Moskva,Sankt-Peterburg,Kozon', .5],
  ['Singapur', 'Singapur', 2.4], ['Malayziya', 'Kuala-Lumpur,Penang', .5], ['Tailand', 'Bangkok,Phuket,Chiang-May', .55]
].map(c => ({ n: c[0], cities: c[1].split(','), m: c[2] }));
const STATUS = ['Yangi qurilgan', 'A‘lo holatda', 'Ta‘mirlangan', 'Yevro ta‘mir', 'Mebel bilan'];
const ADJ = ['Quyosh', 'Oltin', 'Panorama', 'Royal', 'Sokin', 'Dengiz', 'Markaziy', 'Vista', 'Elite', 'Yashil'];

let seed = 20260;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ri = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;

const HOUSES = Array.from({ length: 208 }, (_, id) => {
  const t = TYPES[id % TYPES.length], c = COUNTRIES[(id * 7 + ri(0, 25)) % COUNTRIES.length];
  const area = ri(...t.a), rooms = ri(...t.r), city = c.cities[ri(0, c.cities.length - 1)];
  const price = Math.round(area * t.p * c.m * (0.8 + rnd() * .5) / 1000) * 1000;
  const rent = rnd() < .3;
  return {
    id, name: `${ADJ[ri(0, 9)]} ${t.n.split(' ').slice(-1)[0]} №${id + 1}`, type: t.n, country: c.n, city,
    price: rent ? Math.max(300, Math.round(price * .0045 / 50) * 50) : price, rent, rooms, area,
    floor: ri(...t.f), status: STATUS[ri(0, 4)], img: U(t.i[ri(0, 2)]), pop: ri(1, 1000), sold: ri(1, 500)
  };
});
const money = h => '$' + h.price.toLocaleString('en-US');
const byId = id => HOUSES[id];

/* ---------- Holat ---------- */
let cart = store.get('hw_cart', []), favs = store.get('hw_favs', []), user = store.get('hw_session', null);
let shown = 24, favOnly = false;

/* ---------- Karta ---------- */
function card(h) {
  const f = favs.includes(h.id);
  return `<article class="card"><div class="ph"><img loading="lazy" src="${h.img}" alt="${h.name}" onerror="this.onerror=null;this.src=fb('${h.city}')">
  <span class="tag ${h.rent ? 'rent' : ''}">${h.rent ? 'Ijaraga' : 'Sotiladi'}</span>
  <button class="heart" data-fav="${h.id}" aria-label="Sevimlilar">${f ? '♥' : '♡'}</button></div>
  <div class="info"><h3>${h.name}</h3><div class="loc">📍 ${h.city}, ${h.country}</div>
  <div class="price">${money(h)}${h.rent ? ' <small>/ oy</small>' : ''}</div>
  <div class="meta"><span>🛏 ${h.rooms} xona</span><span>📐 ${h.area} m²</span><span>🏢 ${h.floor}-qavat</span><span>✨ ${h.status}</span></div>
  <div class="btns"><button class="btn ghost" data-info="${h.id}">Batafsil</button><button class="btn" data-cart="${h.id}">${cart.includes(h.id) ? '✓ Savatda' : '+ Savatcha'}</button></div></div></article>`;
}

/* ---------- Filter ---------- */
const F = { q: $('#q'), country: $('#fCountry'), city: $('#fCity'), type: $('#fType'), rooms: $('#fRooms'), deal: $('#fDeal'), sort: $('#fSort') };
const opts = (ph, arr) => `<option value="">${ph}</option>` + arr.map(x => `<option>${x}</option>`).join('');
F.country.innerHTML = opts('Barcha davlatlar', COUNTRIES.map(c => c.n));
F.type.innerHTML = opts('Barcha turlar', TYPES.map(t => t.n));
function fillCities() {
  const c = COUNTRIES.find(x => x.n === F.country.value);
  F.city.innerHTML = opts('Barcha shaharlar', c ? c.cities : [...new Set(HOUSES.map(h => h.city))].sort());
}
function filtered() {
  const q = F.q.value.trim().toLowerCase(), r = F.rooms.value;
  let l = HOUSES.filter(h =>
    (!q || h.name.toLowerCase().includes(q) || h.city.toLowerCase().includes(q)) &&
    (!F.country.value || h.country === F.country.value) && (!F.city.value || h.city === F.city.value) &&
    (!F.type.value || h.type === F.type.value) && (!r || (r === '5' ? h.rooms >= 5 : h.rooms === +r)) &&
    (!F.deal.value || h.rent === (F.deal.value === 'rent')) && (!favOnly || favs.includes(h.id)));
  if (F.sort.value) l.sort((a, b) => F.sort.value === 'asc' ? a.price - b.price : b.price - a.price);
  return l;
}
function render() {
  const l = filtered();
  $('#grid').innerHTML = l.slice(0, shown).map(card).join('') || '<p>Hech narsa topilmadi. Filterlarni o‘zgartirib ko‘ring.</p>';
  $('#count').textContent = `${l.length} ta natija${favOnly ? ' (faqat sevimlilar)' : ''}`;
  $('#more').style.display = l.length > shown ? '' : 'none';
  $('#favCount').textContent = favs.length; $('#cartCount').textContent = cart.length;
  $('#total').textContent = HOUSES.length;
  rows();
}
function rows() {
  const set = (id, arr) => $(id).innerHTML = arr.slice(0, 8).map(card).join('');
  set('#rPop', [...HOUSES].sort((a, b) => b.pop - a.pop));
  set('#rSold', [...HOUSES].sort((a, b) => b.sold - a.sold));
  set('#rPrem', HOUSES.filter(h => !h.rent).sort((a, b) => b.price - a.price));
  set('#rNew', [...HOUSES].reverse());
}
Object.values(F).forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { if (el === F.country) fillCities(); shown = 24; render(); }));
$('#more').onclick = () => { shown += 24; render(); };
$('#reset').onclick = () => { Object.values(F).forEach(e => e.value = ''); favOnly = false; fillCities(); shown = 24; render(); };

/* ---------- Davlatlar ---------- */
$('#countries').innerHTML = COUNTRIES.map(c => `<button data-c="${c.n}"><b>${c.n}</b><span>${HOUSES.filter(h => h.country === c.n).length} ta uy</span></button>`).join('');
$('#countries').onclick = e => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  F.country.value = b.dataset.c; fillCities(); shown = 24; render();
  $('#uylar').scrollIntoView({ behavior: 'smooth' });
};

/* ---------- Umumiy harakatlar ---------- */
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
function save() { store.set('hw_cart', cart); store.set('hw_favs', favs); }
document.addEventListener('click', e => {
  const t = e.target;
  const fav = t.closest('[data-fav]'), ct = t.closest('[data-cart]'), inf = t.closest('[data-info]');
  if (fav) { const id = +fav.dataset.fav; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]; save(); render(); toast(favs.includes(id) ? 'Sevimlilarga qo‘shildi' : 'Sevimlilardan olib tashlandi'); }
  if (ct) { const id = +ct.dataset.cart; if (cart.includes(id)) { toast('Bu uy allaqachon savatda'); } else { cart.push(id); save(); render(); toast('Savatchaga qo‘shildi'); } }
  if (inf) openDetail(+inf.dataset.info);
  if (t.closest('[data-close]') || t === $('#modal')) closeModal();
});

/* ---------- Modal ---------- */
function openModal(html, wide) { $('#box').className = 'box' + (wide ? ' wide' : ''); $('#box').innerHTML = '<button class="x" data-close aria-label="Yopish">✕</button>' + html; $('#modal').classList.add('open'); }
function closeModal() { $('#modal').classList.remove('open'); }
document.addEventListener('keydown', e => e.key === 'Escape' && closeModal());

function openDetail(id) {
  const h = byId(id);
  openModal(`<img class="dimg" src="${h.img}" alt="${h.name}" onerror="this.onerror=null;this.src=fb('${h.city}')"><h2>${h.name}</h2>
  <p class="loc">📍 ${h.city}, ${h.country} · ${h.type}</p><div class="price" style="margin:10px 0">${money(h)}${h.rent ? ' <small>/ oy</small>' : ''}</div>
  <div class="meta" style="font-size:1rem;margin-bottom:16px"><span>🛏 ${h.rooms} xona</span><span>📐 ${h.area} m²</span><span>🏢 ${h.floor}-qavat</span><span>✨ ${h.status}</span><span>${h.rent ? 'Ijaraga beriladi' : 'Sotiladi'}</span></div>
  <p>Yorug‘, qulay va infratuzilmasi rivojlangan hududda joylashgan. Maktab, bozor va jamoat transporti yaqin. Ko‘rik uchun bugunoq bog‘laning.</p>
  <div class="btns" style="margin-top:18px"><button class="btn" data-cart="${h.id}">+ Savatchaga qo‘shish</button><button class="btn ghost" data-fav="${h.id}">♡ Sevimlilar</button></div>`, true);
}
function openCart() {
  const items = cart.map(byId), sum = items.reduce((s, h) => s + h.price, 0);
  openModal(`<h2>Savatcha (${items.length})</h2>` + (items.length ? items.map(h => `<div class="ci"><img src="${h.img}" alt="" onerror="this.onerror=null;this.src=fb('${h.city}')"><div><b>${h.name}</b><br><small>${h.city}, ${h.country} · ${money(h)}${h.rent ? '/oy' : ''}</small></div><button data-rm="${h.id}" aria-label="O‘chirish">🗑</button></div>`).join('') +
    `<div class="tot"><span>Umumiy narx</span><span>$${sum.toLocaleString('en-US')}</span></div><button class="btn" id="order" style="width:100%">Buyurtma berish</button>` : '<p class="sub">Savatcha bo‘sh. Uylar ro‘yxatidan tanlang.</p>'));
}
$('#box').addEventListener('click', e => {
  const rm = e.target.closest('[data-rm]');
  if (rm) { cart = cart.filter(x => x !== +rm.dataset.rm); save(); render(); openCart(); }
  if (e.target.id === 'order') {
    if (!user) { toast('Avval ro‘yxatdan o‘ting'); return openAuth(); }
    cart = []; save(); render(); closeModal(); toast('Buyurtma qabul qilindi! Menejer siz bilan bog‘lanadi.');
  }
  if (e.target.id === 'swap') openAuth(e.target.dataset.m);
});
$('#cartBtn').onclick = openCart;
$('#favBtn').onclick = () => { favOnly = !favOnly; shown = 24; render(); toast(favOnly ? 'Faqat sevimlilar ko‘rsatilmoqda' : 'Barcha uylar'); $('#uylar').scrollIntoView({ behavior: 'smooth' }); };

/* ---------- Ro'yxatdan o'tish ---------- */
function openAuth(mode = 'reg') {
  const reg = mode === 'reg';
  openModal(`<h2>${reg ? 'Ro‘yxatdan o‘tish' : 'Kirish'}</h2><form id="authForm" novalidate>
  ${reg ? '<input name="fn" placeholder="Ism"><input name="ln" placeholder="Familiya">' : ''}
  <input name="em" type="email" placeholder="Email">${reg ? '<input name="ph" type="tel" placeholder="+998 90 123 45 67">' : ''}
  <input name="pw" type="password" placeholder="Parol (kamida 6 belgi)">${reg ? '<input name="pw2" type="password" placeholder="Parolni tasdiqlang">' : ''}
  <small class="err" id="aErr"></small><button class="btn">${reg ? 'Ro‘yxatdan o‘tish' : 'Kirish'}</button></form>
  <button class="link" id="swap" data-m="${reg ? 'login' : 'reg'}">${reg ? 'Akkauntingiz bormi? Kirish' : 'Akkaunt yo‘qmi? Ro‘yxatdan o‘tish'}</button>`);
  $('#authForm').onsubmit = ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target)), users = store.get('hw_users', []), err = m => $('#aErr').textContent = m;
    if (reg) {
      if (d.fn.trim().length < 2) return err('Ismni kiriting (kamida 2 harf).');
      if (d.ln.trim().length < 2) return err('Familiyani kiriting (kamida 2 harf).');
      if (!/^\S+@\S+\.\S+$/.test(d.em)) return err('Email noto‘g‘ri. Masalan: ism@mail.com');
      if (!/^\+?\d[\d\s-]{8,14}$/.test(d.ph)) return err('Telefon raqamini to‘g‘ri kiriting.');
      if (d.pw.length < 6) return err('Parol kamida 6 belgidan iborat bo‘lsin.');
      if (d.pw !== d.pw2) return err('Parollar bir xil emas.');
      if (users.some(u => u.em === d.em.toLowerCase())) return err('Bu email allaqachon ro‘yxatdan o‘tgan. Kirishni tanlang.');
      users.push({ fn: d.fn.trim(), ln: d.ln.trim(), em: d.em.toLowerCase(), ph: d.ph, pw: btoa(unescape(encodeURIComponent(d.pw))) });
      store.set('hw_users', users); user = { name: d.fn.trim(), em: d.em.toLowerCase() };
    } else {
      const u = users.find(x => x.em === d.em.toLowerCase() && x.pw === btoa(unescape(encodeURIComponent(d.pw))));
      if (!u) return err('Email yoki parol noto‘g‘ri.');
      user = { name: u.fn, em: u.em };
    }
    store.set('hw_session', user); authUI(); closeModal(); toast(`Xush kelibsiz, ${user.name}!`);
  };
}
function authUI() { $('#authBtn').textContent = user ? `${user.name} · Chiqish` : 'Ro‘yxatdan o‘tish'; }
$('#authBtn').onclick = () => { if (user) { user = null; store.set('hw_session', null); authUI(); toast('Tizimdan chiqdingiz'); } else openAuth(); };

/* ---------- Tema ---------- */
function theme(t) { document.documentElement.dataset.theme = t; $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙'; store.set('hw_theme', t); }
theme(store.get('hw_theme', matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
$('#themeBtn').onclick = () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

/* ---------- Menyu ---------- */
$('#burger').onclick = () => { $('#menu').classList.toggle('open'); $('#burger').classList.toggle('open'); };
$('#menu').onclick = e => { if (e.target.tagName === 'A') { $('#menu').classList.remove('open'); $('#burger').classList.remove('open'); } };

/* ---------- Carousel ---------- */
const top6 = HOUSES.filter(h => !h.rent).sort((a, b) => b.price - a.price).slice(0, 6);
$('#slides').innerHTML = top6.map((h, i) => `<div class="slide ${i ? '' : 'on'}" style="background-image:url('${h.img}'),url('${fb(h.city)}')"><div class="cap"><small>Premium · ${h.country}</small><h1>${h.name}</h1><p>${h.city} · ${money(h)}</p><button class="btn" data-info="${h.id}">Batafsil ko‘rish</button></div></div>`).join('');
$('#dots').innerHTML = top6.map((_, i) => `<button data-i="${i}" aria-label="Slayd ${i + 1}"></button>`).join('');
let cur = 0, timer;
function go(i) {
  cur = (i + top6.length) % top6.length;
  document.querySelectorAll('.slide').forEach((s, k) => s.classList.toggle('on', k === cur));
  document.querySelectorAll('#dots button').forEach((d, k) => d.classList.toggle('on', k === cur));
  clearInterval(timer); timer = setInterval(() => go(cur + 1), 5500);
}
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
$('#dots').onclick = e => e.target.dataset.i && go(+e.target.dataset.i);

/* ---------- Aloqa formasi ---------- */
$('#contactForm').onsubmit = e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  if (d.n.trim().length < 2) return $('#cErr').textContent = 'Ismingizni kiriting.';
  if (!/^\S+@\S+\.\S+$/.test(d.e)) return $('#cErr').textContent = 'Email noto‘g‘ri.';
  if (d.m.trim().length < 10) return $('#cErr').textContent = 'Xabar kamida 10 belgidan iborat bo‘lsin.';
  $('#cErr').textContent = ''; e.target.reset(); toast('Xabaringiz yuborildi. Rahmat!');
};

/* ---------- Animatsiya va ishga tushirish ---------- */
const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && (x.target.classList.add('in'), io.unobserve(x.target))), { threshold: .08 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));
fillCities(); authUI(); render(); go(0);
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('hide'), 500));
setTimeout(() => $('#loader').classList.add('hide'), 3000);
