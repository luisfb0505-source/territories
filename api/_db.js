const { MongoClient } = require('mongodb');
let p;
function db() {
  if (!p) { p = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 }).connect(); p.catch(() => { p = null; }); }
  return p.then(c => c.db(process.env.DB_NAME || 'robles'));
}

// Devuelve 'user' (sin código), 'admin' (código de administrador) o null (código puesto pero incorrecto)
function role(req) {
  const c = String(req.headers['x-code'] || (req.query && req.query.c) || '').trim();
  if (!c) return 'user'; // los hermanos entran sin código
  const admin = String(process.env.ADMIN_CODE || '').trim();
  if (admin && c === admin) return 'admin';
  return null;
}

function guard(req, res, need) {
  const r = role(req);
  if (!r) { res.status(401).json({ error: 'Código incorrecto' }); return null; }
  if (need === 'admin' && r !== 'admin') { res.status(403).json({ error: 'Solo el administrador puede hacer esto' }); return null; }
  return r;
}
module.exports = { db, guard };
