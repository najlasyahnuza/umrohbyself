module.exports = async (req, res) => {
  if (!process.env.ADMIN_PASSWORD || req.headers['x-password'] !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Password salah' });
  }
  const { kota, masuk, keluar, token } = req.query;
  if (!kota || !masuk || !keluar) return res.status(400).json({ error: 'Data kurang' });

  const params = new URLSearchParams({
    engine: 'google_hotels', q: `hotels in ${kota}`,
    check_in_date: masuk, check_out_date: keluar,
    currency: 'SAR', api_key: process.env.SERPAPI_KEY
  });
  if (token) params.set('property_token', token);

  const data = await (await fetch(`https://serpapi.com/search.json?${params}`)).json();
  if (data.error) return res.status(502).json({ error: data.error });

  if (!token) {
    return res.json((data.properties || []).filter(h => h.property_token).slice(0, 10)
      .map(h => ({ nama: h.name, token: h.property_token })));
  }
  const harga = [...(data.featured_prices || []), ...(data.prices || [])]
    .map(p => ({ sumber: p.source, harga: p.rate_per_night?.extracted_lowest, link: p.link }))
    .filter(p => p.harga)
    .sort((a, b) => a.harga - b.harga);
  res.json(harga);
};
