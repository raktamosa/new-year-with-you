const $ = s => document.querySelector(s);
const halaman = document.querySelectorAll('section');
const lagu = $('#lagu');
let posisi = 0, sudahNgetik = false;

function buka(n) {
  posisi = Math.max(0, Math.min(n, halaman.length - 1));
  halaman.forEach((h, i) => h.classList.toggle('aktif', i === posisi));
  document.querySelectorAll('.titik i').forEach((t, i) => t.classList.toggle('on', i === posisi));
  $('#mundur').disabled = posisi === 0;
  $('#maju').disabled = posisi === halaman.length - 1;
  $('main').scrollTop = 0;
  if (posisi === 3 && !sudahNgetik) ketikSurat();
}
$('#maju').onclick = () => buka(posisi + 1);
$('#mundur').onclick = () => buka(posisi - 1);

const musik = $('#musik');
let dijeda = false;

const panel = $('#panel'), geserVolume = $('#volume');
lagu.volume = .5;
const volumeTerkunci = lagu.volume !== .5;
let konteks, penguat;

function aturVolume() {
  const v = geserVolume.value / 100;
  geserVolume.style.setProperty('--isi', geserVolume.value + '%');
  if (penguat) penguat.gain.value = v;
  else lagu.volume = v;
}
function sambung() {
  const Audio2 = window.AudioContext || window.webkitAudioContext;
  if (!volumeTerkunci || !Audio2 || !location.protocol.startsWith('http')) return;
  if (!konteks) {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    konteks = new Audio2();
    penguat = konteks.createGain();
    konteks.createMediaElementSource(lagu).connect(penguat).connect(konteks.destination);
    aturVolume();
  }
  if (konteks.state !== 'running') konteks.resume();
}
geserVolume.oninput = () => { sambung(); aturVolume(); };
aturVolume();

function taruhPanel() {
  const b = $('#batas').getBoundingClientRect();
  const x = parseFloat(musik.style.left), y = parseFloat(musik.style.top);
  panel.style.left = sisi ? 'auto' : x + musik.offsetWidth + 8 + 'px';
  panel.style.right = sisi ? document.documentElement.clientWidth - x + 8 + 'px' : 'auto';
  panel.style.top = jepit(y + musik.offsetHeight / 2, b.top + 31, b.bottom - 31) + 'px';
  panel.style.setProperty('--geser', sisi ? '36px' : '-36px');
}
function bukaPanel(ya) {
  if (ya) taruhPanel();
  panel.classList.toggle('buka', ya);
  musik.setAttribute('aria-expanded', ya);
}
$('#jeda').onclick = () => {
  dijeda = !lagu.paused;
  if (lagu.paused) putar();
  else lagu.pause();
};
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#panel, #musik')) bukaPanel(false);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') bukaPanel(false);
});

function putar() {
  sambung();
  lagu.play().catch(() => {});
}
function tandai() {
  musik.classList.toggle('main', !lagu.paused);
  $('#jeda').classList.toggle('main', !lagu.paused);
  $('#jeda').setAttribute('aria-label', lagu.paused ? 'Putar lagu' : 'Jeda lagu');
}
lagu.onplay = lagu.onpause = tandai;

let pegang = null, digeser = false, sisi = 1, tinggi = 0;

function rentang() {
  const r = $('#batas').getBoundingClientRect();
  return {
    kiri: r.left,
    kanan: r.right - musik.offsetWidth,
    atas: r.top,
    bawah: r.bottom - musik.offsetHeight
  };
}
const jepit = (v, min, max) => Math.max(min, Math.min(v, max));

function taruh(x, y) {
  musik.style.left = x + 'px';
  musik.style.top = y + 'px';
}
function tempel() {
  const b = rentang();
  taruh(sisi ? b.kanan : b.kiri, jepit(b.atas + tinggi * (b.bawah - b.atas), b.atas, b.bawah));
}

musik.onpointerdown = e => {
  if (pegang || e.button !== 0) return;
  const r = musik.getBoundingClientRect();
  digeser = false;
  pegang = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
  musik.setPointerCapture(e.pointerId);
};
musik.onpointermove = e => {
  if (!pegang || e.pointerId !== pegang.id) return;
  if (!digeser && Math.hypot(e.clientX - pegang.x, e.clientY - pegang.y) < 8) return;
  digeser = true;
  bukaPanel(false);
  musik.classList.add('diseret');
  const b = rentang();
  taruh(jepit(e.clientX - pegang.dx, b.kiri, b.kanan), jepit(e.clientY - pegang.dy, b.atas, b.bawah));
};
function lepas(e) {
  if (!pegang || e.pointerId !== pegang.id) return;
  pegang = null;
  if (!digeser) return;
  musik.classList.remove('diseret');
  const b = rentang(), r = musik.getBoundingClientRect();
  sisi = r.left + r.width / 2 > (b.kiri + b.kanan + r.width) / 2 ? 1 : 0;
  tinggi = jepit((parseFloat(musik.style.top) - b.atas) / Math.max(1, b.bawah - b.atas), 0, 1);
  tempel();
}
musik.onpointerup = musik.onpointercancel = musik.onlostpointercapture = lepas;

musik.onclick = e => {
  if (digeser && e.detail !== 0) return;
  bukaPanel(!panel.classList.contains('buka'));
};
addEventListener('resize', () => { tempel(); taruhPanel(); });
$('#tutup').onclick = () => {
  bukaPanel(false);
  musik.focus({ preventScroll: true });
};
tempel();

document.addEventListener('click', e => {
  if (lagu.paused && !dijeda && !e.target.closest('#musik, #panel') && e.target.closest('button, #langit, .surat')) putar();
}, true);

$('#hati').onclick = () => { hujanHati(18); buka(1); };

function hujanHati(jumlah) {
  for (let i = 0; i < jumlah; i++) {
    const h = document.createElement('span');
    h.className = 'melayang';
    h.textContent = '♥';
    h.style.left = Math.random() * 95 + 'vw';
    h.style.fontSize = 14 + Math.random() * 26 + 'px';
    h.style.animationDelay = Math.random() + 's';
    document.body.append(h);
    setTimeout(() => h.remove(), 5200);
  }
}

const angka = document.querySelectorAll('#hitung b');
function hitungMundur() {
  const sisa = Math.max(0, new Date(document.body.dataset.tujuan) - Date.now()) / 1000;
  [sisa / 86400, sisa / 3600 % 24, sisa / 60 % 60, sisa % 60]
    .forEach((v, i) => angka[i].textContent = Math.floor(v));
  if (!sisa) $('h1').textContent = 'Selamat tahun baru, Jemina';
}
setInterval(hitungMundur, 1000);
hitungMundur();

document.querySelectorAll('.foto').forEach(f => f.onclick = () => {
  f.classList.toggle('balik');
  hujanHati(4);
});

const kanvas = $('#kanvas'), kuas = kanvas.getContext('2d');
let percikan = [], bintang = [], kelopak = [];
function ukur() {
  kanvas.width = innerWidth;
  kanvas.height = innerHeight;
  bintang = Array.from({ length: 80 }, () => [Math.random() * innerWidth, Math.random() * innerHeight, Math.random() * 6]);
  kelopak = Array.from({ length: innerWidth < 600 ? 22 : 40 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    besar: 5 + Math.random() * 8,
    turun: .4 + Math.random() * .8,
    fase: Math.random() * 6
  }));
}
let roket = [], kilat = 0;
const palet = ['#b4546f', '#d9728b', '#e59cae', '#c9657d', '#efb4c0'];
const acak = () => palet[Math.floor(Math.random() * palet.length)];

function percik(x, y, dx, dy, warna) {
  percikan.push({ x, y, dx, dy, umur: 1, warna });
}

function ledakkan(x, y) {
  const luar = acak(), dalam = acak();
  const skala = Math.min(innerWidth, 700) / 500;
  for (let i = 0; i < 90; i++) {
    const t = i / 90 * Math.PI * 2;
    const laju = (6 + Math.random()) * skala;
    percik(x, y, Math.cos(t) * laju, Math.sin(t) * laju, luar);
    percik(x, y, Math.cos(t) * Math.random() * 4 * skala, Math.sin(t) * Math.random() * 4 * skala, dalam);
    const hx = 16 * Math.sin(t) ** 3;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    percik(x, y, hx * .24 * skala, hy * .24 * skala, '#d9728b');
  }
  kilat = .07;
}

function luncurkan(x, y, selesai) {
  roket.push({ x, y: innerHeight, tujuan: y, warna: acak(), selesai });
}

function gambar(waktu) {
  kuas.clearRect(0, 0, kanvas.width, kanvas.height);
  kuas.fillStyle = '#fff';
  bintang.forEach(([x, y, fase]) => {
    kuas.globalAlpha = .4 + Math.sin(waktu / 600 + fase) * .35;
    kuas.fillRect(x, y, 2, 2);
  });
  kelopak.forEach(k => {
    k.y += k.turun;
    k.x += Math.sin(waktu / 900 + k.fase) * .7;
    if (k.y > innerHeight + 20) {
      k.y = -20;
      k.x = Math.random() * innerWidth;
    }
    kuas.globalAlpha = .6;
    kuas.fillStyle = k.fase > 3 ? '#eeb4c1' : '#f5ccd4';
    kuas.beginPath();
    kuas.ellipse(k.x, k.y, k.besar, k.besar * .6, waktu / 1200 + k.fase, 0, Math.PI * 2);
    kuas.fill();
  });
  for (let i = 0; i < bintang.length; i += 4) {
    const [x, y, fase] = bintang[i];
    kuas.globalAlpha = .5 + Math.sin(waktu / 500 + fase) * .45;
    kuas.fillStyle = '#fff';
    kuas.beginPath();
    kuas.arc(x, y, 3, 0, Math.PI * 2);
    kuas.fill();
  }
  if (kilat > 0) {
    kuas.globalAlpha = kilat;
    kuas.fillRect(0, 0, kanvas.width, kanvas.height);
    kilat -= .012;
  }
  roket = roket.filter(r => {
    r.y -= Math.max(5, (r.y - r.tujuan) * .08);
    kuas.globalAlpha = 1;
    kuas.fillStyle = r.warna;
    kuas.fillRect(r.x - 2, r.y, 4, 18);
    percik(r.x, r.y + 18, Math.random() - .5, 1, r.warna);
    if (r.y > r.tujuan) return true;
    ledakkan(r.x, r.tujuan);
    if (r.selesai) r.selesai();
    return false;
  });
  percikan = percikan.filter(p => p.umur > 0);
  kuas.lineWidth = 2.5;
  kuas.lineCap = 'round';
  percikan.forEach(p => {
    p.x += p.dx; p.y += p.dy;
    p.dx *= .97; p.dy = p.dy * .97 + .05;
    p.umur -= .011;
    kuas.globalAlpha = Math.max(p.umur, 0);
    kuas.strokeStyle = p.warna;
    kuas.beginPath();
    kuas.moveTo(p.x, p.y);
    kuas.lineTo(p.x - p.dx * 4, p.y - p.dy * 4);
    kuas.stroke();
  });
  kuas.globalAlpha = 1;
  requestAnimationFrame(gambar);
}
addEventListener('resize', ukur);
ukur();
requestAnimationFrame(gambar);

const daftar = [...document.querySelectorAll('#daftar li')];
let urutan = 0, sedangTerbang = false;
function nyalakan(x, y) {
  if (urutan >= daftar.length || sedangTerbang) return luncurkan(x, y);
  sedangTerbang = true;
  $('#langit').classList.add('disentuh');
  const teks = $('#harapan');
  const harapan = daftar[urutan++].textContent;
  const penutup = urutan === daftar.length;
  luncurkan(x, y, () => {
    sedangTerbang = false;
    const petunjuk = $('#petunjuk');
    petunjuk.textContent = penutup ? petunjuk.dataset.habis : petunjuk.dataset.lagi;
    teks.textContent = harapan;
    teks.style.animation = 'none';
    teks.offsetWidth;
    teks.style.animation = '';
    hujanHati(8);
    if (penutup) {
      for (let i = 0; i < 6; i++)
        setTimeout(() => luncurkan(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .4)), i * 300);
    }
  });
  setTimeout(() => luncurkan(innerWidth * .2, innerHeight * .25), 250);
  setTimeout(() => luncurkan(innerWidth * .8, innerHeight * .2), 450);
}
$('#langit').onclick = e => nyalakan(e.clientX, e.clientY);
$('#langit').onkeydown = e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    nyalakan(innerWidth / 2, innerHeight / 3);
  }
};

function ketikSurat() {
  sudahNgetik = true;
  const kertas = $('#surat'), isi = kertas.textContent;
  let i = 0;
  kertas.style.minHeight = kertas.offsetHeight + 'px';
  kertas.textContent = '';
  $('.penulis').classList.add('sibuk');
  halaman[3].classList.add('belum');
  const selesai = () => {
    clearInterval(mesin);
    kertas.textContent = isi;
    $('.penulis').classList.remove('sibuk');
    halaman[3].classList.remove('belum');
  };
  const mesin = setInterval(() => {
    kertas.textContent = isi.slice(0, ++i);
    if (i >= isi.length) selesai();
  }, 35);
  $('.surat').onclick = selesai;
}

let kabur = 0;
function lari() {
  kabur++;
  const t = $('#tidak');
  t.style.translate = `${Math.random() * 120 - 60}px ${Math.random() * 80 - 40}px`;
  t.style.scale = Math.max(.4, 1 - kabur * .1);
  $('#mau').style.scale = Math.min(1.5, 1 + kabur * .08);
}
$('#tidak').onpointerenter = lari;
$('#tidak').onclick = lari;

$('#mau').onclick = () => {
  $('#mau').closest('section').classList.add('diterima');
  const tele = $('#mau').dataset.tele;
  window.open(tele, '_blank', 'noopener');
  $('#ketele').href = tele;
  $('#ketele').hidden = false;
  $('#balasan').textContent = $('#balasan').dataset.teks;
  $('#tidak').hidden = true;
  hujanHati(45);
  for (let i = 0; i < 6; i++)
    setTimeout(() => ledakkan(Math.random() * innerWidth, Math.random() * innerHeight * .6), i * 350);
};

buka(0);