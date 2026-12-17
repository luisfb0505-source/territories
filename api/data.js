const { db, guard } = require('./_db');
module.exports = async (req, res) => {
  const role = guard(req, res); if (!role) return;
  try {
    const d = await db();
    const [terr, recs] = await Promise.all([
      d.collection('territorios').find({}, { projection: { _id: 0 } }).sort({ n: 1 }).toArray(),
      d.collection('registros').find({}, { projection: { _id: 0 } }).toArray()
    ]);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ role, terr, recs });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error de base de datos' }); }
};
