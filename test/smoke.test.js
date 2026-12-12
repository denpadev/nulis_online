/**
 * Uji asap Nulis Online v2 — Author: denpadev
 * Jalankan: npm test
 * Memeriksa: fungsi teks murni, keberadaan semua file font/kertas,
 * dan respons HTTP server (/, /nulis, /healthz, aset, halaman 404).
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const {
  FONTS, PAPERS, wrapText, formatDateID, slugify, sanitizeState, renderPage, todayISO,
} = require(path.join(ROOT, 'public/js/app.js'));

/* --- wrapText: 10px per karakter agar mudah dihitung --- */
const measure10 = (s) => s.length * 10;

assert.deepEqual(
  wrapText('halo dunia apa kabar', 100, measure10),
  ['halo dunia', 'apa kabar'],
  'wrapText membungkus kata per baris'
);
assert.deepEqual(wrapText('baris satu\n\nbaris dua', 1000, measure10), [
  'baris satu',
  '',
  'baris dua',
]);
assert.deepEqual(
  wrapText('abcdefghij', 30, measure10),
  ['abc', 'def', 'ghi', 'j'],
  'kata yang lebih panjang dari baris dipecah per karakter'
);
assert.deepEqual(wrapText('', 100, measure10), ['']);
assert.deepEqual(wrapText('a\tb  c', 1000, measure10), ['a b c'], 'tab & spasi ganda dinormalisasi');

/* --- format tanggal id-ID --- */
assert.equal(formatDateID('2026-12-12'), 'Sabtu, 12 Desember 2026');
assert.equal(formatDateID('bukan-tanggal'), 'bukan-tanggal');
assert.equal(formatDateID(''), '');

/* --- slugify --- */
assert.equal(slugify('Denpa Dev!'), 'denpa-dev');
assert.equal(slugify('  '), '');

/* --- sanitizeState menolak nilai rusak --- */
const sanitized = sanitizeState({ fontIdx: 9999, paperIdx: -3, ink: 'bukan-warna', fontSize: 999 });
assert.equal(sanitized.fontIdx, FONTS.length - 1);
assert.equal(sanitized.paperIdx, 0);
assert.equal(sanitized.ink, '#1d3fae');
assert.equal(sanitized.fontSize, 30);
assert.equal(sanitizeState({ dateISO: '' }).dateISO, '', 'tanggal kosong yang disengaja dipertahankan');
assert.equal(sanitizeState({ dateISO: '2026-02-30' }).dateISO, todayISO(), 'tanggal kalender tidak nyata diganti hari ini');
assert.equal(sanitizeState({ dateISO: '2026-12-12' }).dateISO, '2026-12-12');
assert.equal(sanitizeState({}).sizeTouched, false);
assert.equal(sanitizeState({ sizeTouched: true }).sizeTouched, true);

/* --- renderPage dengan ctx palsu: lebar = 0.6 × ukuran font per karakter --- */
function mockCtx(record) {
  const sizeOf = (ctx) => {
    const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font || '');
    return m ? parseFloat(m[1]) : 16;
  };
  return {
    font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
    textAlign: 'left', textBaseline: '',
    save() {}, restore() {}, scale() {}, drawImage() {}, fillRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    measureText(s) { return { width: s.length * sizeOf(this) * 0.6 }; },
    fillText(text, x, y) { record.push({ text, x, y, size: sizeOf(this), align: this.textAlign }); },
  };
}
const widthOf = (r) => r.text.length * r.size * 0.6;

// 1) Kepala panjang tidak boleh menabrak tanggal di baris yang sama.
{
  const rec = [];
  renderPage(mockCtx(rec), {
    paper: PAPERS[2], bgImage: null, fontFamily: 'X', ink: '#000',
    fontSize: 23, spacing: 1,
    name: 'Muhammad Denpadev Al-Fatih Ramadhan Panjang Sekali',
    kelas: 'VII-B Semester Dua Tahun Ajaran Baru',
    mapel: 'Bahasa Indonesia',
    dateText: 'Sabtu, 12 Desember 2026', content: 'Isi catatan.', forExport: true,
  });
  const kelas = rec.find((r) => r.text.startsWith('VII-B'));
  const date = rec.find((r) => r.text.startsWith('Sabtu'));
  assert.ok(kelas && date, 'baris kelas & tanggal tergambar');
  assert.ok(
    kelas.x + widthOf(kelas) <= date.x - widthOf(date) - 4,
    `kelas tidak boleh menabrak tanggal (kelas berakhir ${kelas.x + widthOf(kelas)}, tanggal mulai ${date.x - widthOf(date)})`
  );
  for (const r of rec) {
    const left = r.align === 'right' ? r.x - widthOf(r) : r.x;
    assert.ok(left >= 0 && left + widthOf(r) <= 600, `teks di dalam kertas: ${r.text}`);
  }
  // Isi tidak boleh bertabrakan dengan baris kepala terakhir.
  const mapel = rec.find((r) => r.text === 'Bahasa Indonesia');
  const body = rec.find((r) => r.text === 'Isi catatan.');
  assert.ok(body.y > mapel.y + 8, 'isi mulai di bawah kepala surat');
}

// 2) Teks yang meluber kertas dilaporkan sebagai overflow, teks pendek tidak.
{
  const rec = [];
  const base = {
    paper: PAPERS[1], bgImage: null, fontFamily: 'X', ink: '#000',
    fontSize: 16, spacing: 1, name: '', kelas: '', mapel: '', dateText: '', forExport: true,
  };
  assert.equal(renderPage(mockCtx(rec), { ...base, content: 'pendek saja' }).overflow, false);
  const long = Array(60).fill('kata kata kata kata').join('\n');
  assert.equal(renderPage(mockCtx(rec), { ...base, content: long }).overflow, true);
}

/* --- semua font & kertas yang dirujuk benar-benar ada di disk --- */
assert.equal(FONTS.length, 37, 'jumlah font harus 37');
assert.equal(PAPERS.length, 7, 'jumlah kertas harus 7');
for (const font of FONTS) {
  const p = path.join(ROOT, 'public/fonts', font.file);
  assert.ok(fs.existsSync(p), `font tidak ditemukan: ${font.file}`);
}
for (const paper of PAPERS) {
  const p = path.join(ROOT, 'public/assets', paper.file);
  assert.ok(fs.existsSync(p), `kertas tidak ditemukan: ${paper.file}`);
}

/* --- server HTTP --- */
async function testServer() {
  const app = require(path.join(ROOT, 'index.js'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /Nulis Online/);

    const editor = await fetch(`${base}/nulis`);
    assert.equal(editor.status, 200);
    assert.match(await editor.text(), /editorForm|Buat tulisanmu/);

    const health = await fetch(`${base}/healthz`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.author, 'denpadev');
    assert.equal(healthJson.fonts, 37);

    const css = await fetch(`${base}/css/style.css`);
    assert.equal(css.status, 200);
    assert.equal(css.headers.get('content-type').includes('text/css'), true);

    const font = await fetch(`${base}/fonts/${FONTS[0].file}`);
    assert.equal(font.status, 200);

    const paper = await fetch(`${base}/assets/${PAPERS[0].file}`);
    assert.equal(paper.status, 200);

    const editorSlash = await fetch(`${base}/nulis/`);
    assert.equal(editorSlash.status, 200, '/nulis/ dengan trailing slash tetap membuka editor');

    const notFoundPage = await fetch(`${base}/halaman-yang-tidak-ada`);
    assert.equal(notFoundPage.status, 404);
    assert.match(await notFoundPage.text(), /tidak ditemukan/i);

    const notFoundAsset = await fetch(`${base}/js/tidak-ada.js`);
    assert.equal(notFoundAsset.status, 404);

    console.log('✅ Semua uji asap lulus.');
  } finally {
    server.close();
  }
}

testServer().catch((err) => {
  console.error('❌ Uji asap gagal:', err);
  process.exit(1);
});
