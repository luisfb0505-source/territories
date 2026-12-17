const { db, guard } = require('./_db');
const ZONAS = ['f', 'h', 'v', 'r', 'esp'];
module.exports = async (req, res) => {
  if (!guard(req, res, 'admin')) return;
  try {
    const d = await db(), b = req.body || {};
    if (req.method === 'POST') {
      const t = b.t || {}, n = Number(t.n), lat = Number(t.lat), lng = Number(t.lng), zm = Number(t.zm), c = String(t.c || '').trim().slice(0, 12);
      if (!Number.isInteger(n) || n < 1 || !c || !ZONAS.includes(t.z) || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180) || !(zm >= 1 && zm <= 21))
        return res.status(400).json({ error: 'Datos del territorio inválidos' });
      const set = { c, z: t.z, lat, lng, zm };
      if (b.img) {
        if (typeof b.img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(b.img) || b.img.length > 3e6)
          return res.status(400).json({ error: 'Imagen inválida o demasiado grande' });
        await d.collection('imagenes').replaceOne({ _id: n }, { _id: n, data: b.img }, { upsert: true });
        set.iv = Date.now();
      }
      await d.collection('territorios').updateOne({ n }, { $set: set }, { upsert: true });
      return res.json({ ok: true });
    }
    if (req.method === 'DELETE') {
      const n = Number(req.query.n);
      await d.collection('territorios').deleteOne({ n });
      await d.collection('imagenes').deleteOne({ _id: n });
      await d.collection('registros').deleteMany({ n });
      return res.json({ ok: true });
    }
    res.status(405).json({ error: 'Método no permitido' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error de base de datos' }); }
};
