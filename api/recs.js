const { db, guard } = require('./_db');
function clean(r) {
  r = r || {};
  const id = Number(r.id), n = Number(r.n);
  if (!Number.isFinite(id) || !Number.isFinite(n) || !/^\d{4}-\d{2}-\d{2}$/.test(r.fecha || '') || !['parcial', 'completo'].includes(r.estado)) return null;
  return {
    id, n, fecha: r.fecha,
    cap: String(r.cap || '').trim().slice(0, 60), // capitán que sacó el grupo
    hecho: String(r.hecho || '').slice(0, 2000),
    falta: String(r.falta || '').slice(0, 2000),
    estado: r.estado
  };
}
module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    const col = (await db()).collection('registros'), b = req.body || {};
    if (req.method === 'POST') {
      const list = (Array.isArray(b.bulk) ? b.bulk.slice(0, 2000) : [b.rec]).map(clean).filter(Boolean);
      if (!list.length) return res.status(400).json({ error: 'Registro inválido' });
      await col.bulkWrite(list.map(r => ({ replaceOne: { filter: { id: r.id }, replacement: r, upsert: true } })));
      return res.json({ ok: true, n: list.length });
    }
    if (req.method === 'DELETE') {
      await col.deleteOne({ id: Number(req.query.id) });
      return res.json({ ok: true });
    }
    res.status(405).json({ error: 'Método no permitido' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error de base de datos' }); }
};
