const { db, guard } = require('./_db');
module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  try {
    const doc = await (await db()).collection('imagenes').findOne({ _id: Number(req.query.n) });
    const m = doc && /^data:(image\/[\w+.-]+);base64,([\s\S]*)$/.exec(doc.data);
    if (!m) return res.status(404).end();
    res.setHeader('Content-Type', m[1]);
    res.setHeader('Cache-Control', 'private, max-age=31536000, immutable'); // la URL lleva ?v= para renovar
    res.send(Buffer.from(m[2], 'base64'));
  } catch (e) { console.error(e); res.status(500).end(); }
};
