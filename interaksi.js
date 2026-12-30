// Animasi geser saat bagian masuk layar
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const pengamat = new IntersectionObserver(daftar => daftar.forEach(d => {
    if (d.isIntersecting) {
      d.target.classList.add('tampil');
      pengamat.unobserve(d.target);
    }
  }), { threshold: 0.1 });
  document.querySelectorAll('.geser').forEach(e => pengamat.observe(e));
}

// Kirim rencana lengkap ke tim (menggantikan pesan WhatsApp yang lama)
document.addEventListener('click', e => {
  if (e.target.id !== 'pesan') return;
  e.stopPropagation();

  const nama = el('nama').value.trim();
  if (!nama) return el('nama').focus();

  const namaHotel = kota => {
    const s = el('hotel' + kota);
    return s.value ? s.options[s.selectedIndex].text : 'belum dipilih';
  };
  const teks = [
    'Halo UmrohBySelf, saya mau konsultasi.',
    `Nama: ${nama}`,
    `Jamaah: ${angka('jamaah')}`,
    `Tanggal tiba: ${el('tanggal').value || 'belum ditentukan'}`,
    `Makkah: ${namaHotel('Makkah')}, ${angka('malamMakkah')} malam, ${angka('kamarMakkah')} kamar`,
    `Madinah: ${namaHotel('Madinah')}, ${angka('malamMadinah')} malam, ${angka('kamarMadinah')} kamar`,
    `Estimasi: ${el('rupiah').textContent}`
  ].join('\n');

  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`, '_blank');
}, true);