/**
 * Nulis Online v2 — server
 * Author: denpadev
 *
 * Server Express ramping: hanya menyajikan aset statis (public/) + endpoint
 * kesehatan. Tidak ada template engine, tidak ada dependensi yang tidak perlu.
 * Di Vercel, folder public/ disajikan langsung sebagai aset statis dan file
 * ini hanya dipakai untuk rewrite /nulis + /healthz (lihat vercel.json).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const compression = require('compression');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const FONTS_DIR = path.join(PUBLIC_DIR, 'fonts');
const PORT = process.env.PORT || 8080;
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');

// --- Keamanan header (manual, tanpa dependensi tambahan) ------------------
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    // Semua aset dibuat sendiri (self-hosted): font, gambar, CSS, JS.
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; " +
      "font-src 'self'; img-src 'self' data:; object-src 'none'; " +
      "base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  });
  next();
});

app.use(compression());

// Log ringkas hanya saat development.
if (!IS_PROD) {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
  });
}

// --- Aset statis -----------------------------------------------------------
// index.html kami kirim lewat route sendiri agar "/" dan "/nulis" sama-sama
// berfungsi; file lain (css/js/font/gambar) dilayani di sini dengan cache.
app.use(
  express.static(PUBLIC_DIR, {
    index: false,
    etag: true,
    setHeaders(res, filePath) {
      if (/\.(ttf|otf|jpg|jpeg|png|gif|svg|webp|ico)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      } else if (/\.(css|js)$/i.test(filePath)) {
        // CSS/JS selalu revalidasi lewat ETag agar pembaruan kode langsung
        // terambil; respons 304 tetap murah. URL juga berversi (?v=…).
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    },
  })
);

const INDEX_HTML = path.join(PUBLIC_DIR, 'index.html');
const NOT_FOUND_HTML = path.join(PUBLIC_DIR, '404.html');

function sendIndex(req, res) {
  res.sendFile(INDEX_HTML);
}

app.get('/', sendIndex);
app.get('/nulis', sendIndex);

app.get('/healthz', (req, res) => {
  let fontCount = 0;
  try {
    fontCount = fs.readdirSync(FONTS_DIR).filter((f) => /\.(ttf|otf)$/i.test(f)).length;
  } catch {
    fontCount = 0;
  }
  res.json({
    name: 'Nulis Online',
    author: 'denpadev',
    version: '2.0.1',
    status: 'ok',
    fonts: fontCount,
  });
});

// --- 404 + error handler ----------------------------------------------------
// Aset yang tidak ditemukan dibalas 404 polos; rute halaman yang tidak dikenal
// dibalas halaman 404 dengan status yang benar (bukan 200 seperti versi lama).
app.use((req, res) => {
  if (/\.[a-z0-9]+$/i.test(req.path) || req.path.startsWith('/api/')) {
    return res.status(404).type('text/plain').send('404 Not Found — Nulis Online');
  }
  res.status(404).sendFile(NOT_FOUND_HTML);
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).type('text/plain').send('Terjadi kesalahan pada server. Coba lagi nanti.');
});

// Hanya dengarkan port saat dijalankan langsung (`node index.js`).
// Saat diimpor Vercel sebagai serverless function, cukup export app-nya.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Nulis Online v2.0.1 by denpadev berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
