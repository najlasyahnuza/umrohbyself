const VISA_SAR = 600;   // contoh
const KURS_SAR = 4500;  // contoh: 1 SAR dalam rupiah

function angka(id) {
  return Math.max(0, Number(document.getElementById(id).value) || 0);
}

function hitung() {
  const visaDanKereta = angka('jamaah') * (VISA_SAR + angka('kereta'));
  const hotel = angka('hotel') * angka('malam') * angka('kamar');
  const total = visaDanKereta + hotel;

  document.getElementById('rupiah').textContent =
    'Rp' + (total * KURS_SAR).toLocaleString('id-ID');
  document.getElementById('sar').textContent =
    'SAR ' + total.toLocaleString('id-ID');
}

document.addEventListener('input', hitung);
hitung();

const HARGA = {
  300: { Traveloka: 310, 'Trip.com': 295 },  // Hotel A
  500: { Traveloka: 490, 'Trip.com': 515 }   // Hotel B
};
const LINK = {
  Traveloka: 'https://www.traveloka.com',
  'Trip.com': 'https://www.trip.com'
};

function banding() {
  const data = HARGA[angka('hotel')];
  let baris = '<tr><td colspan="3">Pilih hotel dulu</td></tr>';

  if (data) {
    const termurah = Math.min(...Object.values(data));
    baris = Object.entries(data).map(([nama, harga]) => `
      <tr>
        <td>${nama}</td>
        <td>SAR ${harga} ${harga === termurah ? '✅' : ''}</td>
        <td><a href="${LINK[nama]}" target="_blank">Cek</a></td>
      </tr>`).join('');
  }
  document.getElementById('banding').innerHTML = baris;
}

document.addEventListener('input', banding);
banding();

const NOMOR_WA = '6281234567890'; // ganti dengan nomormu, awali 62

document.getElementById('pesan').addEventListener('click', () => {
  const rupiah = document.getElementById('rupiah').textContent;
  const teks = `Halo UmrohBySelf, saya mau pesan.
Jamaah: ${angka('jamaah')}
Estimasi total: ${rupiah}`;
  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`, '_blank');
});