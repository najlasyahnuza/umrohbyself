const NOMOR_WA = '6281234567890'; // ganti dengan nomormu
const VISA_SAR = 600; // contoh
let kurs = 4500;      // cadangan jika kurs gagal diambil

const el = id => document.getElementById(id);
const angka = id => Math.max(0, Number(el(id).value) || 0);
const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
const harga = { Makkah: 0, Madinah: 0 };
const status = { Makkah: '', Madinah: '' };

const tambahHari = (tgl, n) => new Date(Date.parse(tgl) + n * 864e5).toISOString().slice(0, 10);

function query(kota) {
  let masuk = el('tanggal').value;
  if (kota === 'Madinah') masuk = tambahHari(masuk, angka('malamMakkah'));
  return new URLSearchParams({ kota, masuk, keluar: tambahHari(masuk, angka('malam' + kota)) });
}

async function ambil(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error();
  return r.json();
}

async function daftarHotel(kota) {
  const pilihan = el('hotel' + kota);
  pilihan.length = 0;
  harga[kota] = 0;
  status[kota] = '';
  if (!el('tanggal').value || !angka('malam' + kota)) return hitung();
  pilihan.add(new Option('Memuat...', ''));
  try {
    const data = await ambil('/api/hotel?' + query(kota));
    pilihan.length = 0;
    pilihan.add(new Option('Pilih hotel', ''));
    data.forEach(h => pilihan.add(new Option(h.nama, h.token)));
  } catch {
    pilihan.length = 0;
    pilihan.add(new Option('Gagal memuat hotel', ''));
  }
  hitung();
}

async function hargaHotel(kota) {
  const token = el('hotel' + kota).value;
  harga[kota] = 0;
  status[kota] = token ? 'Mengambil harga hotel...' : '';
  hitung();
  if (!token) return;
  try {
    const q = query(kota);
    q.set('token', token);
    const data = await ambil('/api/hotel?' + q);
    if (el('hotel' + kota).value !== token) return;
    harga[kota] = data.harga;
    status[kota] = '';
  } catch {
    status[kota] = 'Harga hotel gagal diambil';
  }
  hitung();
}

const hotel = kota => harga[kota] * angka('malam' + kota) * angka('kamar' + kota);

function hitung() {
  const orang = angka('jamaah');
  const item = {
    'Visa': orang * VISA_SAR,
    'Hotel Makkah': hotel('Makkah'),
    'Hotel Madinah': hotel('Madinah'),
    'Kereta Haramain': orang * angka('kereta'),
    'Muthawif': el('muthawif').checked ? 400 : 0,
    'Ziarah': el('ziarah').checked ? orang * 100 : 0
  };
  const sar = Object.values(item).reduce((a, b) => a + b, 0);
  const pesawat = orang * angka('pesawat');

  el('rincian').innerHTML = Object.entries(item)
    .map(([nama, nilai]) => `<dt>${nama}</dt><dd>${rp(nilai * kurs)}</dd>`).join('')
    + `<dt>Tiket pesawat</dt><dd>${rp(pesawat)}</dd>`;
  el('rupiah').textContent = rp(sar * kurs + pesawat);
  el('sar').textContent = 'Di luar pesawat: SAR ' + sar.toLocaleString('id-ID');

  const pesan = status.Makkah || status.Madinah;
  if (pesan) el('rupiah').textContent = pesan;
  el('pesan').disabled = Boolean(pesan);
}

async function ambilKurs() {
  try {
    const data = await ambil('https://open.er-api.com/v6/latest/SAR');
    kurs = data.rates.IDR;
    const waktu = new Date(data.time_last_update_unix * 1000).toLocaleDateString('id-ID');
    el('kurs').textContent = `Kurs 1 SAR = ${rp(kurs)} (diperbarui ${waktu})`;
  } catch {
    el('kurs').textContent = `Kurs gagal diambil, memakai contoh ${rp(kurs)}`;
  }
  hitung();
}

for (const kota of ['Makkah', 'Madinah']) {
  el('hotel' + kota).addEventListener('change', () => hargaHotel(kota));
}
['tanggal', 'malamMakkah', 'malamMadinah'].forEach(id =>
  el(id).addEventListener('change', () => {
    daftarHotel('Makkah');
    daftarHotel('Madinah');
  }));

el('pesan').addEventListener('click', () => {
  const teks = `Halo UmrohBySelf, saya mau pesan.\nJamaah: ${angka('jamaah')}\nEstimasi: ${el('rupiah').textContent}`;
  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`, '_blank');
});

document.addEventListener('input', hitung);
hitung();
ambilKurs();