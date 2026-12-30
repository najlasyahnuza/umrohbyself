module.exports = async (req, res) => {
  const { kota, masuk, keluar, token } = req.query;
  if (!['Makkah', 'Madinah'].includes(kota) || !masuk || !keluar) {
    return res.status(400).json({ error: 'Data kurang' });
  }
  const params = new URLSearchParams({
    engine: 'google_hotels', q: `hotels in ${kota}`,
    check_in_date: masuk, check_out_date: keluar,
    currency: 'SAR', api_key: process.env.SERPAPI_KEY
  });
  if (token) params.set('property_token', token);

  const data = await (await fetch(`https://serpapi.com/search.json?${params}`)).json();
  if (data.error) return res.status(502).json({ error: 'Gagal mengambil data' });
  res.setHeader('Cache-Control', 's-maxage=21600');

  if (!token) {
    return res.json((data.properties || []).filter(h => h.property_token).slice(0, 8)
      .map(h => ({ nama: h.name, token: h.property_token })));
  }
  const harga = [...(data.featured_prices || []), ...(data.prices || [])]
    .map(p => p.rate_per_night?.extracted_lowest).filter(Boolean);
  if (!harga.length) return res.status(404).json({ error: 'Harga tidak ada' });
  res.json({ harga: Math.max(...harga) });
};