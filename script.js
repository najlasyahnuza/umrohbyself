const NOMOR_WA = '6281234567890'; // ganti dengan nomormu
const VISA_SAR = 600; // contoh
let kurs = 4500;      // cadangan jika kurs gagal diambil

// Harga contoh per kamar per malam (SAR)
const HOTEL = {
  Makkah: {
    'Hotel Makkah A': { Traveloka: 310, 'Trip.com': 295 },
    'Hotel Makkah B': { Traveloka: 520, 'Trip.com': 540 }
  },
  Madinah: {
    'Hotel Madinah A': { Traveloka: 260, 'Trip.com': 275 },
    'Hotel Madinah B': { Traveloka: 450, 'Trip.com': 430 }
  }
};
const LINK = { Traveloka: 'https://www.traveloka.com', 'Trip.com': 'https://www.trip.com' };

const el = id => document.getElementById(id);
const angka = id => Math.max(0, Number(el(id).value) || 0);
const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');

for (const kota in HOTEL) {
  const pilihan = el('hotel' + kota);
  pilihan.add(new Option('Belum dipilih', ''));
  for (const nama in HOTEL[kota]) pilihan.add(new Option(nama, nama));
}

function hotel(kota) {
  const data = HOTEL[kota][el('hotel' + kota).value];
  if (!data) {
    el('banding' + kota).innerHTML = '';
    return 0;
  }
  const murah = Math.min(...Object.values(data));
  el('banding' + kota).innerHTML = Object.entries(data).map(([nama, harga]) =>
    `<tr><td>${nama}</td><td>SAR ${harga}${harga === murah ? ' (termurah)' : ''}</td>
     <td><a href="${LINK[nama]}" target="_blank">Cek</a></td></tr>`).join('');
  return murah * angka('malam' + kota) * angka('kamar' + kota);
}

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
}

async function ambilKurs() {
  try {
    const respons = await fetch('https://open.er-api.com/v6/latest/SAR');
    const data = await respons.json();
    kurs = data.rates.IDR;
    const waktu = new Date(data.time_last_update_unix * 1000).toLocaleDateString('id-ID');
    el('kurs').textContent = `Kurs 1 SAR = ${rp(kurs)} (diperbarui ${waktu})`;
  } catch {
    el('kurs').textContent = `Kurs gagal diambil, memakai contoh ${rp(kurs)}`;
  }
  hitung();
}

el('pesan').addEventListener('click', () => {
  const teks = `Halo UmrohBySelf, saya mau pesan.\nJamaah: ${angka('jamaah')}\nEstimasi: ${el('rupiah').textContent}`;
  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`, '_blank');
});

document.addEventListener('input', hitung);
hitung();
ambilKurs();