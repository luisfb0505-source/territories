# Seguimiento de territorios · Los Robles

Página web + API + base de datos MongoDB, todo en servicios gratuitos:

- **MongoDB Atlas** (plan M0, 512 MB gratis) → guarda territorios, imágenes y registros.
- **Vercel** (plan Hobby, gratis, uso personal/no comercial) → publica la página y la API (`/api`).
- **GitHub** (gratis) → desde donde Vercel toma el código.

La página se adapta a celular, tableta y computador. Entran con un código; el **administrador** (otro código) además puede crear, editar y eliminar territorios y subir las imágenes de las tarjetas.

## 1. Crear la base de datos (MongoDB Atlas)
1. Crea una cuenta en https://www.mongodb.com/cloud/atlas y crea un clúster **M0 (Free)**.
2. **Database Access** → *Add New Database User*: usuario y contraseña (anótalos; evita símbolos raros en la clave).
3. **Network Access** → *Add IP Address* → **Allow access from anywhere** (`0.0.0.0/0`). Es necesario porque Vercel no tiene IP fija; la protección es el usuario/clave.
4. **Connect → Drivers** → copia la cadena `mongodb+srv://...` y reemplaza `<password>` por tu clave.

## 2. Cargar los 61 territorios (una sola vez, desde tu computador)
Necesitas Node.js 20.6 o superior (https://nodejs.org).
```
npm install
copy .env.example .env      (en Mac/Linux: cp .env.example .env)
```
Abre `.env`, pega tu `MONGODB_URI` y elige tus dos códigos. Luego:
```
npm run seed
```
Debe decir «Listo: 61 territorios cargados».

## 3. Publicar en Vercel
1. Sube esta carpeta a un repositorio nuevo en GitHub (el `.gitignore` ya evita subir tu `.env`).
2. En https://vercel.com → *Add New → Project* → importa el repositorio (no cambies nada de la configuración).
3. Antes de *Deploy*, en **Environment Variables** agrega: `MONGODB_URI`, `DB_NAME` (`territorios`), `ACCESS_CODE` y `ADMIN_CODE`.
4. *Deploy*. Vercel te da un enlace; compártelo junto con el `ACCESS_CODE`.

Si cambias una variable después, hay que hacer *Redeploy*.

## Correrlo en tu computador (modo local)
Después del paso 2 (con `.env` listo y el seed cargado) basta con:
```
npm run dev
```
y abrir http://localhost:3000. Entra con tu `ACCESS_CODE` o `ADMIN_CODE`. Los cambios en `public/index.html` se ven al recargar la página; si cambias algo en `api/` o `.env`, detén el servidor (Ctrl+C) y vuelve a correr `npm run dev`.

Ojo: si usas la misma `MONGODB_URI` y `DB_NAME` que la versión publicada, local y publicada comparten datos. Para practicar sin tocar los reales, pon `DB_NAME=territorios_prueba` en tu `.env` y corre `npm run seed`. También puedes usar un MongoDB instalado en tu computador con `MONGODB_URI=mongodb://localhost:27017`.

## 4. Pasar los registros que ya tenías
- Al abrir la página por primera vez en el navegador donde ya tenías registros, te ofrecerá subirlos.
- O bien usa **Descargar respaldo** en la versión vieja y **Restaurar respaldo** en la nueva (suben a la base de datos; los repetidos se actualizan, no se duplican).

## Notas
- El ID del mapa de Google My Maps está al inicio del `<script>` de `public/index.html` (`MID`).
- Las zonas (Felicidad, Hayuelos, Villemar, Robles, Especial) están fijas; para agregar otra hay que tocar `index.html` y `api/terr.js`.
- Si Atlas o Vercel cambian sus condiciones gratuitas, revisa sus páginas de precios.
- Las imágenes se guardan dentro de MongoDB (reducidas a ~1400 px). Con 512 MB caben cientos.
