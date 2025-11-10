/*
Serverless API endpoint to shorten a given long URL using Bitly.
Deploy on Vercel/Netlify. Requires environment variable BITLY_TOKEN.
POST JSON body: { "long_url": "https://wa.me/..." }
Response JSON: { "link": "https://bit.ly/..." }
*/
const fetch = require('node-fetch');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }
  const { long_url } = req.body || {};
  if (!long_url) {
    res.status(400).json({ error: 'Missing long_url' });
    return;
  }
  const token = process.env.BITLY_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'BITLY_TOKEN not configured' });
    return;
  }
  try {
    const resp = await fetch('https://api-ssl.bitly.com/v4/shorten', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ long_url })
    });
    const data = await resp.json();
    if (!resp.ok) {
      res.status(resp.status).json(data);
      return;
    }
    res.status(200).json({ link: data.link });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
