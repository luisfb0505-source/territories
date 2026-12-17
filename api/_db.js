const { MongoClient } = require('mongodb');
let p;
function db() {
  if (!p) { p = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 }).connect(); p.catch(() => { p = null; }); }
  return p.then(c => c.db(process.env.DB_NAME || 'robles'));
}

// Enmascara un valor: longitud + primer y último carácter
function mask(v) {
  if (v === undefined || v === null) return '(undefined)';
  const s = String(v);
  if (!s) return '(vacío)';
  if (s.length <= 2) return `len=${s.length} "**"`;
  return `len=${s.length} "${s[0]}***${s[s.length - 1]}"`;
}

// Devuelve 'admin', 'user' o null según el código recibido
function role(req) {
  const fromHeader = req.headers['x-code'];
  const fromQuery = req.query && req.query.c;
  const c = String(fromHeader || fromQuery || '');
  
  if (!c) { console.log('[auth] resultado: null (no llegó código)'); return null; }

  if (process.env.ADMIN_CODE && c === process.env.ADMIN_CODE) {
    return 'admin';
  }
  if (process.env.ACCESS_CODE && c === process.env.ACCESS_CODE) {
    console.log('[auth] resultado: user');
    return 'user';
  }

  // Diagnóstico de por qué no coincidió
  if (!process.env.ADMIN_CODE) console.log('[auth] ⚠ ADMIN_CODE no está definida en el entorno');
  if (!process.env.ACCESS_CODE) console.log('[auth] ⚠ ACCESS_CODE no está definida en el entorno');
  if (c !== c.trim()) console.log('[auth] ⚠ el código recibido tiene espacios al inicio/final');
  for (const name of ['ADMIN_CODE', 'ACCESS_CODE']) {
    const e = process.env[name];
    if (e && e !== e.trim()) console.log(`[auth] ⚠ ${name} tiene espacios o salto de línea al inicio/final`);
    if (e && e.trim() === c.trim() && e !== c) console.log(`[auth] ⚠ ${name} coincidiría si se ignoran espacios`);
    if (e && e.toLowerCase() === c.toLowerCase() && e !== c) console.log(`[auth] ⚠ ${name} coincide ignorando mayúsculas/minúsculas`);
  }
  console.log('[auth] resultado: null (código no coincide)');
  return null;
}

function guard(req, res, need) {
  const r = role(req);
  console.log('[guard] rol:', r, '| requerido:', need || '(cualquiera)');
  if (!r) { console.log('[guard] → 401'); res.status(401).json({ error: 'Código incorrecto' }); return null; }
  if (need === 'admin' && r !== 'admin') { console.log('[guard] → 403'); res.status(403).json({ error: 'Solo el administrador puede hacer esto' }); return null; }
  console.log('[guard] → permitido');
  return r;
}
module.exports = { db, guard };