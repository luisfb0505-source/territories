// Carga los 61 territorios (y sus tarjetas) en MongoDB. Uso: npm run seed   (o: npm run seed -- --force)
const { MongoClient } = require('mongodb');
const seed = require('../seed.json');
(async () => {
  if (!process.env.MONGODB_URI) { console.error('Falta MONGODB_URI en el archivo .env'); process.exit(1); }
  const c = await new MongoClient(process.env.MONGODB_URI).connect();
  const d = c.db(process.env.DB_NAME || 'territorios');
  await d.collection('territorios').createIndex({ n: 1 }, { unique: true });
  await d.collection('registros').createIndex({ id: 1 }, { unique: true });
  await d.collection('registros').createIndex({ n: 1 });
  if (!process.argv.includes('--force') && await d.collection('territorios').countDocuments() > 0) {
    console.log('Ya hay territorios cargados; no se tocó nada (usa --force para recargarlos).');
  } else {
    for (const t of seed.terr) {
      const img = seed.imgs[t.n], set = { ...t };
      if (img) { await d.collection('imagenes').replaceOne({ _id: t.n }, { _id: t.n, data: img }, { upsert: true }); set.iv = Date.now(); }
      await d.collection('territorios').updateOne({ n: t.n }, { $set: set }, { upsert: true });
    }
    console.log(`Listo: ${seed.terr.length} territorios cargados.`);
  }
  await c.close();
})().catch(e => { console.error(e); process.exit(1); });
