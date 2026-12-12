/**
 * Nulis Online v2 — aplikasi editor tulisan tangan.
 * Author: denpadev
 *
 * Ditulis ulang dari nol tanpa framework & tanpa pustaka canvas eksternal:
 * rendering memakai Canvas 2D murni, font dimuat on-demand lewat FontFace
 * API, dan seluruh state disimpan lokal di browser (localStorage).
 */
'use strict';

/* ------------------------------------------------------------------ data */

// 37 file font yang benar-benar ada di /fonts (diperiksa oleh test/smoke).
// Urutan: rekomendasi terlebih dahulu, lalu alfabetis.
const FONTS = [
  { name: 'Michelle Handwriting', file: 'michellehandwritting.ttf', tag: 'Rekomendasi' },
  { name: '212 Baby Girl', file: '212BabyGirl.otf', tag: 'Populer' },
  { name: '212 Leahlee Sans', file: '212LeahleeSans.ttf' },
  { name: '99 Handwriting', file: '99HandWritting.ttf' },
  { name: 'A Casual Handwritten Pen', file: 'ACasualHandwrittenPenNoncommercial.ttf' },
  { name: 'A Day in September', file: 'ADayinSeptember.otf' },
  { name: 'A Little Sunshine', file: 'Alittlesunshine.ttf' },
  { name: 'And This Happened', file: 'And-This-Happened.ttf' },
  { name: 'Angelina', file: 'angelina.ttf' },
  { name: 'Ans Handwrite', file: 'annshandwriting.ttf' },
  { name: 'AS Melanie Handwriting', file: 'ASMelanieHandwritting.ttf' },
  { name: 'Avenir Condensed Hand', file: 'AvenirCondensedHand.ttf' },
  { name: 'Avocados', file: 'Avocados.ttf', tag: 'Populer' },
  { name: 'Baby Doll', file: 'BabyDoll.ttf', tag: 'Rekomendasi' },
  { name: 'Battle of Kings', file: 'BattleOfKingsRegular.ttf', tag: 'Rekomendasi' },
  { name: 'Bray Notes', file: 'BrayNotes.ttf', tag: 'Populer' },
  { name: 'Ceker Ampela', file: 'Ceker-Ampela.ttf', tag: 'Rekomendasi' },
  { name: 'Ceker Ucus', file: 'Ceker-Ucus.ttf', tag: 'Populer' },
  { name: 'Coming Soon', file: 'ComingSoon.ttf' },
  { name: 'Covered By Your Grace', file: 'Convered-By-Your-Grace.ttf' },
  { name: 'Edoms Handwriting', file: 'Edoms-Handwritting-Normal.ttf', tag: 'Populer' },
  { name: 'Gloria Hallelujah', file: 'GloriaHallelujah-Regular.ttf' },
  { name: 'Handwriting CR 2', file: 'HandwritingCR-2.ttf', tag: 'Populer' },
  { name: 'Handwriting Main', file: 'HandwritingMain-Regular.ttf' },
  { name: 'Karenina', file: 'Karenina-Handwriting.ttf', tag: 'Populer' },
  { name: 'Kempton Demo Handwriting', file: 'Kempton-Demo-Handwritting.ttf' },
  { name: 'Kiwi School Handwriting', file: 'kiwischoolhandwritingregular.ttf' },
  { name: 'Luna', file: 'luna.ttf', tag: 'Rekomendasi' },
  { name: 'My Handwriting', file: 'My_handwriting.ttf' },
  { name: 'My Hands Are Holding You', file: 'MyHandsareHoldingYou.ttf' },
  { name: 'My Unprofessional Handwriting', file: 'My_Unprofessional_Handwriting.ttf' },
  { name: 'Nadeznas Handwriting', file: 'Nadeznas-Handwritting.ttf', tag: 'Rekomendasi' },
  { name: 'PS School Handwriting', file: 'SchoolboySam.otf', tag: 'Rekomendasi' },
  { name: 'Shadows Into Light', file: 'ShadowsIntoLight.ttf' },
  { name: 'Shadows Into Light Alt', file: 'ShadowsIntoLight-Regular.ttf' },
  { name: 'Zahraaa', file: 'Zahraaa.ttf' },
  { name: 'Zuey Handwriting', file: 'ZueyHandwriting-Regular.otf', tag: 'Rekomendasi' },
];

// Semua gambar kertas berukuran 600×894. Koordinat preset (x, right, headerY,
// contentY, line) disesuaikan dengan posisi garis cetak pada tiap gambar agar
// tulisan benar-benar duduk di atas garisnya.
const PAPER_W = 600;
const PAPER_H = 894;
const PAPERS = [
  {
    id: 'buku-1', name: 'Buku 1', file: 'buku_1.jpg',
    x: 63, right: 560, headerX: 24, dateRight: 558,
    headerY: 42, contentY: 124, line: 36, font: 21,
  },
  {
    id: 'folio-1', name: 'Folio 1', file: 'folio_1.jpg',
    x: 24, right: 578, headerX: 24, dateRight: 578,
    headerY: 42, contentY: 106, line: 24, font: 16,
  },
  {
    id: 'hvs', name: 'HVS Polos', file: 'hvs.jpg',
    x: 58, right: 545, headerX: 58, dateRight: 545,
    headerY: 84, contentY: 150, line: 40, font: 23,
  },
  {
    id: 'folio-2', name: 'Folio 2', file: 'folio_2.jpg',
    x: 24, right: 578, headerX: 24, dateRight: 578,
    headerY: 42, contentY: 102, line: 24, font: 16,
  },
  {
    id: 'buku-3', name: 'Buku 3', file: 'buku_3.jpg',
    x: 104, right: 564, headerX: 26, dateRight: 560,
    headerY: 50, contentY: 151, line: 32, font: 20,
  },
  {
    id: 'buku-4', name: 'Buku 4', file: 'buku_4.jpg',
    x: 88, right: 568, headerX: 26, dateRight: 562,
    headerY: 48, contentY: 142, line: 34, font: 20,
  },
  {
    id: 'buku-2', name: 'Buku 2', file: 'buku_2.jpg',
    x: 78, right: 566, headerX: 26, dateRight: 562,
    headerY: 46, contentY: 142, line: 38, font: 21,
  },
];

const INKS = [
  { name: 'Hitam', value: '#20242b' },
  { name: 'Biru Pulpen', value: '#1d3fae' },
  { name: 'Biru Terang', value: '#2563eb' },
  { name: 'Merah', value: '#b91c1c' },
  { name: 'Ungu', value: '#6d28d9' },
  { name: 'Coklat', value: '#7c4a21' },
  { name: 'Hijau', value: '#166534' },
];

const SAMPLE_TEXT =
  'Belajar memang tidak selalu mudah, tetapi setiap usaha kecil yang kita ' +
  'lakukan hari ini akan membuahkan hasil di masa depan.\n\n' +
  'Catat hal-hal penting, kerjakan tugas tepat waktu, dan jangan lupa ' +
  'untuk bertanya ketika belum paham. Semangat!';

const HINT_TEXT = 'Tulis sesuatu di sebelah kiri, hasilnya langsung muncul di sini…';

const STORAGE_KEY = 'nulis-online:v2:draft';
const DOWNLOADS_KEY = 'nulis-online:downloads';
const THEME_KEY = 'nulis-online:theme';

/* ---------------------------------------------------------- fungsi murni */

/**
 * Bungkus teks menjadi baris-baris yang muat dalam maxWidth.
 * measure(text) -> lebar piksel teks tersebut.
 * Paragraf dipisah oleh '\n'; kata yang lebih panjang dari lebar baris
 * dipecah per-karakter agar tidak pernah meluber keluar kertas.
 */
function wrapText(text, maxWidth, measure) {
  const lines = [];
  const paragraphs = String(text || '').split('\n');

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }

    let current = '';
    const pushWord = (word) => {
      // Kata yang masih terlalu panjang: pecah per karakter.
      while (measure(word) > maxWidth && word.length > 1) {
        let cut = 1;
        while (cut < word.length && measure(word.slice(0, cut + 1)) <= maxWidth) cut++;
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      current = word;
    };

    for (const word of words) {
      if (current === '') {
        pushWord(word);
      } else if (measure(`${current} ${word}`) <= maxWidth) {
        current += ` ${word}`;
      } else {
        lines.push(current);
        pushWord(word);
      }
    }
    if (current !== '') lines.push(current);
    else if (lines.length === 0) lines.push('');
  }

  return lines;
}

/** Format ISO (yyyy-mm-dd) → "Sabtu, 12 Desember 2026" (id-ID). */
function formatDateID(iso) {
  if (!iso) return '';
  const parts = String(iso).split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return String(iso);
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  if (date.getMonth() !== m - 1 || date.getDate() !== d) return String(iso);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Tanggal hari ini dalam format ISO lokal (bukan UTC). */
function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // combining diacritical marks
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Gambar satu halaman kertas lengkap ke ctx.
 * opts: { paper, bgImage, fontFamily, ink, fontSize, spacing,
 *         name, kelas, mapel, dateText, content, scale, forExport }
 */
function renderPage(ctx, opts) {
  const {
    paper, bgImage, fontFamily, ink, fontSize, spacing,
    name, kelas, mapel, dateText, content, scale = 1, forExport = false,
  } = opts;

  ctx.save();
  ctx.scale(scale, scale);

  // Kertas
  if (bgImage && bgImage.naturalWidth > 0) {
    ctx.drawImage(bgImage, 0, 0, PAPER_W, PAPER_H);
  } else {
    ctx.fillStyle = '#fffdf4';
    ctx.fillRect(0, 0, PAPER_W, PAPER_H);
    ctx.strokeStyle = 'rgba(90, 120, 180, 0.25)';
    ctx.lineWidth = 1;
    for (let y = paper.contentY; y < PAPER_H - 20; y += paper.line) {
      ctx.beginPath();
      ctx.moveTo(paper.x, y);
      ctx.lineTo(paper.right, y);
      ctx.stroke();
    }
  }

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  const fontString = (size) => `${size}px "${fontFamily}", cursive, sans-serif`;
  const textWidth = (text, size) => {
    ctx.font = fontString(size);
    return ctx.measureText(text).width;
  };
  // Jalan terakhir bila teks tetap tidak muat pada ukuran minimum:
  // potong dengan elipsis, bukan meluber keluar kertas / menabrak teks lain.
  const truncateToFit = (text, size, maxWidth) => {
    let out = text;
    while (out.length > 1 && textWidth(`${out}…`, size) > maxWidth) out = out.slice(0, -1);
    return textWidth(`${out}…`, size) <= maxWidth ? `${out}…` : out;
  };

  // Kepala: nama / kelas / mapel (yang terisi saja), lalu tanggal rata kanan.
  let headerLines = [name, kelas, mapel].map((s) => String(s || '').trim()).filter(Boolean);
  const headerGap = Math.max(20, fontSize * 1.08);
  const fullHeaderWidth = paper.right - paper.headerX;

  let dateStr = String(dateText || '').trim();
  // Baris ke-2 berbagi tempat dengan tanggal, jadi batas lebarnya dipersempit
  // sesuai lebar tanggal saat itu. Ukuran kepala & tanggal dikecilkan
  // bergantian sampai semuanya muat tanpa tumpang-tindih.
  const rowLimit = (row, dateW) =>
    row === 1 && dateStr
      ? Math.max(60, paper.dateRight - dateW - 16 - paper.headerX)
      : fullHeaderWidth;
  let headerSize = fontSize;
  let dateSize = fontSize;
  const headerFits = () => {
    const dateW = dateStr ? textWidth(dateStr, dateSize) : 0;
    if (dateStr && dateW > paper.dateRight - paper.headerX) return false;
    return headerLines.every((line, row) => textWidth(line, headerSize) <= rowLimit(row, dateW));
  };
  let guard = 0;
  while (!headerFits() && guard++ < 100) {
    if (headerSize > 12) headerSize -= 0.5;
    else if (dateSize > 10) dateSize -= 0.5;
    else if (headerSize > 10) headerSize -= 0.5;
    else break;
  }
  if (!headerFits()) {
    const dateW = dateStr ? textWidth(dateStr, dateSize) : 0;
    headerLines = headerLines.map((line, row) =>
      textWidth(line, headerSize) <= rowLimit(row, dateW)
        ? line
        : truncateToFit(line, headerSize, rowLimit(row, dateW))
    );
    if (dateStr && dateW > paper.dateRight - paper.headerX) {
      dateStr = truncateToFit(dateStr, dateSize, paper.dateRight - paper.headerX);
    }
  }

  ctx.font = fontString(headerSize);
  ctx.globalAlpha = 0.92;
  let hy = paper.headerY;
  for (const line of headerLines) {
    ctx.fillText(line, paper.headerX, hy);
    hy += headerGap;
  }

  if (dateStr) {
    ctx.font = fontString(dateSize);
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, paper.dateRight, paper.headerY + headerGap);
    ctx.textAlign = 'left';
  }

  // Isi. Bila kepala surat memenuhi 3 baris dan melewati contentY kertas
  // (cth. HVS polos), isi digeser ke bawah agar tidak bertabrakan dengannya.
  const bodyStartY = Math.max(
    paper.contentY,
    headerLines.length ? paper.headerY + headerLines.length * headerGap + 4 : paper.contentY
  );
  const maxWidth = paper.right - paper.x;
  const isEmpty = !String(content || '').trim();
  const bodyText = isEmpty && !forExport ? HINT_TEXT : String(content || '');
  let overflow = false;
  if (!isEmpty || !forExport) {
    ctx.font = fontString(fontSize);
    const measure = (s) => ctx.measureText(s).width;
    const lines = wrapText(bodyText, maxWidth, measure);
    const lineHeight = paper.line * spacing;
    ctx.globalAlpha = isEmpty ? 0.32 : 0.9;
    let y = bodyStartY;
    for (let i = 0; i < lines.length; i++) {
      if (y > PAPER_H - 18) {
        // Masih ada teks berisi yang belum tergambar → laporkan ke pemanggil
        // (pratinjau menampilkan peringatan; unduhan memberi tahu pengguna).
        overflow = lines.slice(i).some((l) => l.trim() !== '');
        break;
      }
      if (lines[i]) ctx.fillText(lines[i], paper.x, y);
      y += lineHeight;
    }
  }

  ctx.restore();
  return { overflow };
}

/* ------------------------------------------------------------- state UI */

function defaultState() {
  return {
    fontIdx: 0,
    paperIdx: 0,
    ink: '#1d3fae',
    fontSize: PAPERS[0].font,
    // true bila pengguna mengatur ukuran sendiri; kertas baru tidak boleh
    // menimpanya diam-diam (bug lama: ganti kertas = ukuran reset paksa).
    sizeTouched: false,
    spacing: 1,
    quality: 2,
    dateISO: todayISO(),
    name: '',
    kelas: '',
    mapel: '',
    content: '',
  };
}

function sanitizeState(raw) {
  const state = { ...defaultState(), ...(raw && typeof raw === 'object' ? raw : {}) };
  state.fontIdx = clamp(Number.parseInt(state.fontIdx, 10) || 0, 0, FONTS.length - 1);
  state.paperIdx = clamp(Number.parseInt(state.paperIdx, 10) || 0, 0, PAPERS.length - 1);
  state.fontSize = clamp(Number(state.fontSize) || PAPERS[state.paperIdx].font, 12, 30);
  state.spacing = clamp(Number(state.spacing) || 1, 0.8, 1.6);
  state.quality = [1, 2, 3].includes(Number(state.quality)) ? Number(state.quality) : 2;
  if (!/^#[0-9a-f]{6}$/i.test(String(state.ink || ''))) state.ink = '#1d3fae';
  for (const key of ['name', 'kelas', 'mapel', 'content']) {
    state[key] = typeof state[key] === 'string' ? state[key] : '';
  }
  // Tanggal boleh kosong bila pengguna sengaja mengosongkannya — jangan
  // dihidupkan kembali diam-diam. Nilai lain harus tanggal kalender nyata
  // (mis. "2026-02-30" ditolak, bukan tercetak mentah di kertas).
  if (typeof state.dateISO !== 'string') {
    state.dateISO = todayISO();
  } else if (state.dateISO !== '') {
    const parts = state.dateISO.split('-').map(Number);
    const valid =
      /^\d{4}-\d{2}-\d{2}$/.test(state.dateISO) &&
      parts.length === 3 &&
      (() => {
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        return d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
      })();
    if (!valid) state.dateISO = todayISO();
  }
  state.sizeTouched = state.sizeTouched === true;
  return state;
}

/* Kode di bawah ini hanya berjalan di browser. */
if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);

  const els = {
    form: $('editorForm'),
    fontSelect: $('fontSelect'),
    fontPreview: $('fontPreview'),
    paperGrid: $('paperGrid'),
    inkSwatches: $('inkSwatches'),
    inkCustom: $('inkCustom'),
    inkCustomWrap: $('inkCustomWrap'),
    dateInput: $('dateInput'),
    nameInput: $('nameInput'),
    kelasInput: $('kelasInput'),
    mapelInput: $('mapelInput'),
    contentInput: $('contentInput'),
    wordCount: $('wordCount'),
    sizeRange: $('sizeRange'),
    sizeVal: $('sizeVal'),
    spacingRange: $('spacingRange'),
    spacingVal: $('spacingVal'),
    btnDownload: $('btnDownload'),
    btnClear: $('btnClear'),
    btnSample: $('btnSample'),
    canvas: $('previewCanvas'),
    overflowHint: $('overflowHint'),
    toast: $('toast'),
    themeToggle: $('themeToggle'),
    menuBtn: $('menuBtn'),
    navMenu: $('navMenu'),
    statDownloads: $('statDownloads'),
  };
  const ctx = els.canvas.getContext('2d');

  let state;
  try {
    state = sanitizeState(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
  } catch {
    state = defaultState();
  }

  /* --- aset: font & gambar kertas (cache supaya tidak dimuat ulang) --- */
  const fontFaceCache = new Map();
  const paperImageCache = new Map();

  const fontFamilyOf = (idx) => `NulisFont${idx}`;

  const fontPromiseCache = new Map();
  function ensureFont(idx) {
    if (fontFaceCache.has(idx)) return Promise.resolve(fontFaceCache.get(idx));
    if (fontPromiseCache.has(idx)) return fontPromiseCache.get(idx);
    const font = FONTS[idx];
    const format = font.file.split('.').pop().toLowerCase() === 'otf' ? 'opentype' : 'truetype';
    const promise = (async () => {
      try {
        const face = new FontFace(fontFamilyOf(idx), `url("/fonts/${font.file}") format("${format}")`);
        await face.load();
        document.fonts.add(face);
        fontFaceCache.set(idx, face);
        return face;
      } catch {
        // Font gagal dimuat (mis. jaringan): tetap gambar dengan fallback cursive.
        fontFaceCache.set(idx, null);
        return null;
      }
    })();
    fontPromiseCache.set(idx, promise);
    return promise;
  }

  function loadPaperImage(idx) {
    if (paperImageCache.has(idx)) return paperImageCache.get(idx);
    const promise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = `/assets/${PAPERS[idx].file}`;
    });
    paperImageCache.set(idx, promise);
    return promise;
  }

  const loadedPapers = new Map(); // idx -> HTMLImageElement | null
  async function paperImage(idx) {
    if (!loadedPapers.has(idx)) loadedPapers.set(idx, await loadPaperImage(idx));
    return loadedPapers.get(idx);
  }

  /* --- rendering --- */
  let renderQueued = false;
  function requestRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      renderPreview();
    });
  }

  function currentRenderOpts(forExport, scale) {
    return {
      paper: PAPERS[state.paperIdx],
      bgImage: loadedPapers.get(state.paperIdx) || null,
      fontFamily: fontFamilyOf(state.fontIdx),
      ink: state.ink,
      fontSize: state.fontSize,
      spacing: state.spacing,
      name: state.name,
      kelas: state.kelas,
      mapel: state.mapel,
      dateText: formatDateID(state.dateISO),
      content: state.content,
      scale,
      forExport,
    };
  }

  function renderPreview() {
    ctx.clearRect(0, 0, PAPER_W, PAPER_H);
    const { overflow } = renderPage(ctx, currentRenderOpts(false, 1));
    if (els.overflowHint) els.overflowHint.hidden = !overflow;
  }

  /* --- penyimpanan lokal --- */
  let saveTimer = null;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        /* penyimpanan penuh / mode privat: abaikan */
      }
    }, 250);
  }

  function getDownloads() {
    try {
      return Number.parseInt(localStorage.getItem(DOWNLOADS_KEY), 10) || 0;
    } catch {
      return 0;
    }
  }
  function bumpDownloads() {
    try {
      localStorage.setItem(DOWNLOADS_KEY, String(getDownloads() + 1));
    } catch { /* abaikan */ }
    if (els.statDownloads) els.statDownloads.textContent = String(getDownloads());
  }

  /* --- toast --- */
  let toastTimer = null;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    requestAnimationFrame(() => els.toast.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
      setTimeout(() => { els.toast.hidden = true; }, 250);
    }, 2600);
  }

  /* --- bangun kontrol --- */
  function buildFontOptions() {
    els.fontSelect.innerHTML = FONTS.map((font, idx) => {
      const label = font.tag ? `${font.name} (${font.tag})` : font.name;
      return `<option value="${idx}">${label}</option>`;
    }).join('');
    els.fontSelect.value = String(state.fontIdx);
  }

  function buildPaperCards() {
    els.paperGrid.innerHTML = PAPERS.map((paper, idx) => `
      <label class="paper-card${idx === state.paperIdx ? ' is-active' : ''}" data-paper="${idx}">
        <input type="radio" name="paper" value="${idx}" ${idx === state.paperIdx ? 'checked' : ''} />
        <img src="/assets/${paper.file}" alt="" width="600" height="894" loading="lazy" />
        <span class="paper-name">${paper.name}</span>
        <span class="paper-check" aria-hidden="true">✓</span>
      </label>`).join('');
  }

  function buildInkSwatches() {
    // Warna latar swatch diatur lewat CSS (.swatch[data-ink="…"]) agar tidak
    // melanggar CSP strict yang melarang inline style.
    const buttons = INKS.map((ink) => `
      <button type="button" class="swatch" data-ink="${ink.value}" title="${ink.name}"
        aria-label="Warna tinta ${ink.name}" aria-pressed="false"></button>`).join('');
    // Sisipkan sebelum tombol warna kustom yang sudah ada di HTML.
    els.inkCustomWrap.insertAdjacentHTML('beforebegin', buttons);
    refreshInkUI();
  }

  function refreshInkUI() {
    const isCustom = !INKS.some((ink) => ink.value.toLowerCase() === state.ink.toLowerCase());
    els.inkSwatches.querySelectorAll('.swatch').forEach((btn) => {
      const active = btn.dataset.ink.toLowerCase() === state.ink.toLowerCase();
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    els.inkCustomWrap.classList.toggle('is-active', isCustom);
    if (isCustom) els.inkCustom.value = state.ink;
  }

  function refreshPaperUI() {
    els.paperGrid.querySelectorAll('.paper-card').forEach((card) => {
      card.classList.toggle('is-active', Number(card.dataset.paper) === state.paperIdx);
    });
  }

  function updateWordCount() {
    const text = els.contentInput.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    els.wordCount.textContent = `${words} kata · ${text.length} karakter`;
  }

  function updateRangeOutputs() {
    els.sizeVal.textContent = `${state.fontSize}px`;
    els.spacingVal.textContent = `${Math.round(state.spacing * 100)}%`;
  }

  function applyStateToControls() {
    els.fontSelect.value = String(state.fontIdx);
    els.dateInput.value = state.dateISO;
    els.nameInput.value = state.name;
    els.kelasInput.value = state.kelas;
    els.mapelInput.value = state.mapel;
    els.contentInput.value = state.content;
    els.sizeRange.value = String(state.fontSize);
    els.spacingRange.value = String(Math.round(state.spacing * 100));
    const qualityRadio = document.querySelector(`input[name="quality"][value="${state.quality}"]`);
    if (qualityRadio) qualityRadio.checked = true;
    refreshInkUI();
    refreshPaperUI();
    updateRangeOutputs();
    updateWordCount();
  }

  async function applyFontPreview() {
    const idx = state.fontIdx;
    // Keluarga font pratinjau dipilih lewat atribut data-font + CSS,
    // bukan inline style (diblokir CSP).
    els.fontPreview.dataset.font = String(idx);
    await ensureFont(idx);
    // Font selesai dimuat (atau gagal): gambar ulang + perbarui pratinjau font.
    if (state.fontIdx === idx) requestRender();
  }

  /* --- unduhan PNG --- */
  function slugForFilename() {
    const name = slugify(state.name) || 'tulisanku';
    return `nulis-online-${name}-${state.dateISO || todayISO()}.png`;
  }

  let downloadInFlight = false;
  async function downloadPNG() {
    // Penjaga anti-dobel: Ctrl+Enter/Ctrl+S bisa memanggil ulang fungsi ini
    // saat unduhan sebelumnya masih berjalan (tombol disabled saja tidak cukup).
    if (downloadInFlight) return;
    downloadInFlight = true;

    // Potret state saat tombol ditekan: bila pengguna mengganti font/kertas
    // selagi gambar disiapkan, hasil unduhan tetap sesuai pilihan awalnya.
    const snapshot = { ...state };
    const original = els.btnDownload.innerHTML;
    els.btnDownload.disabled = true;
    els.btnDownload.textContent = 'Menyiapkan gambar…';
    try {
      await ensureFont(snapshot.fontIdx);
      const bgImage = await paperImage(snapshot.paperIdx);
      const scale = snapshot.quality;
      const out = document.createElement('canvas');
      out.width = PAPER_W * scale;
      out.height = PAPER_H * scale;
      const outCtx = out.getContext('2d');
      const { overflow } = renderPage(outCtx, {
        paper: PAPERS[snapshot.paperIdx],
        bgImage,
        fontFamily: fontFamilyOf(snapshot.fontIdx),
        ink: snapshot.ink,
        fontSize: snapshot.fontSize,
        spacing: snapshot.spacing,
        name: snapshot.name,
        kelas: snapshot.kelas,
        mapel: snapshot.mapel,
        dateText: formatDateID(snapshot.dateISO),
        content: snapshot.content,
        scale,
        forExport: true,
      });

      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      // Fallback untuk browser lama tanpa canvas.toBlob yang andal.
      const url = blob
        ? URL.createObjectURL(blob)
        : out.toDataURL('image/png');

      const link = document.createElement('a');
      link.href = url;
      link.download = slugForFilename();
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (blob) setTimeout(() => URL.revokeObjectURL(url), 4000);

      bumpDownloads();
      toast(
        overflow
          ? '✅ Diunduh. ⚠️ Peringatan: teks terakhir terpotong karena kertas penuh — kurangi isi atau kecilkan ukuran tulisan.'
          : '✅ Hasil tulisan berhasil diunduh.'
      );
    } catch (err) {
      console.error(err);
      toast('⚠️ Gagal membuat gambar. Coba lagi ya.');
    } finally {
      downloadInFlight = false;
      els.btnDownload.disabled = false;
      els.btnDownload.innerHTML = original;
    }
  }

  /* --- event --- */
  function bindTextInput(el, key, { wordCount = false } = {}) {
    el.addEventListener('input', () => {
      state[key] = el.value;
      if (wordCount) updateWordCount();
      requestRender();
      saveDraft();
    });
  }

  function initEvents() {
    bindTextInput(els.nameInput, 'name');
    bindTextInput(els.kelasInput, 'kelas');
    bindTextInput(els.mapelInput, 'mapel');
    bindTextInput(els.contentInput, 'content', { wordCount: true });

    const onDateChange = () => {
      // Boleh kosong: tanggal tidak digambar sama sekali (bukan dipaksa hari ini).
      state.dateISO = els.dateInput.value || '';
      requestRender();
      saveDraft();
    };
    els.dateInput.addEventListener('change', onDateChange);
    els.dateInput.addEventListener('input', onDateChange);

    els.fontSelect.addEventListener('change', () => {
      state.fontIdx = Number(els.fontSelect.value);
      applyFontPreview();
      saveDraft();
    });

    els.paperGrid.addEventListener('change', (event) => {
      const idx = Number(event.target.value);
      if (!PAPERS[idx]) return;
      state.paperIdx = idx;
      // Ukuran default mengikuti kertas yang dipilih (garisnya berbeda-beda),
      // tetapi hanya bila pengguna belum mengatur ukuran sendiri.
      if (!state.sizeTouched) {
        state.fontSize = PAPERS[idx].font;
        els.sizeRange.value = String(state.fontSize);
        updateRangeOutputs();
      }
      refreshPaperUI();
      loadPaperImage(idx).then(async (img) => {
        loadedPapers.set(idx, img);
        if (state.paperIdx === idx) requestRender();
      });
      requestRender();
      saveDraft();
    });

    els.inkSwatches.addEventListener('click', (event) => {
      const btn = event.target.closest('.swatch');
      if (!btn) return;
      state.ink = btn.dataset.ink;
      refreshInkUI();
      requestRender();
      saveDraft();
      toast(`🎨 Warna tinta: ${btn.title}`);
    });

    els.inkCustom.addEventListener('input', () => {
      state.ink = els.inkCustom.value;
      refreshInkUI();
      requestRender();
      saveDraft();
    });

    els.sizeRange.addEventListener('input', () => {
      state.fontSize = Number(els.sizeRange.value);
      state.sizeTouched = true;
      updateRangeOutputs();
      requestRender();
      saveDraft();
    });

    els.spacingRange.addEventListener('input', () => {
      state.spacing = Number(els.spacingRange.value) / 100;
      updateRangeOutputs();
      requestRender();
      saveDraft();
    });

    document.querySelectorAll('input[name="quality"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.quality = Number(radio.value);
        saveDraft();
      });
    });

    els.btnSample.addEventListener('click', () => {
      state.content = SAMPLE_TEXT;
      els.contentInput.value = SAMPLE_TEXT;
      updateWordCount();
      requestRender();
      saveDraft();
      toast('📝 Contoh teks dimuat — ubah sesukamu.');
      els.contentInput.focus();
    });

    let clearArmed = false;
    let clearTimer = null;
    const disarmClear = () => {
      clearArmed = false;
      els.btnClear.classList.remove('is-confirm');
      els.btnClear.textContent = 'Hapus Semua';
    };
    els.btnClear.addEventListener('click', () => {
      if (!clearArmed) {
        clearArmed = true;
        els.btnClear.classList.add('is-confirm');
        els.btnClear.textContent = 'Yakin? Klik lagi untuk menghapus';
        clearTimeout(clearTimer);
        clearTimer = setTimeout(disarmClear, 3000);
        return;
      }
      clearTimeout(clearTimer);
      disarmClear();
      state.name = '';
      state.kelas = '';
      state.mapel = '';
      state.content = '';
      state.dateISO = todayISO();
      applyStateToControls();
      requestRender();
      saveDraft();
      toast('🧹 Formulir dikosongkan.');
    });

    els.form.addEventListener('submit', (event) => {
      event.preventDefault();
      downloadPNG();
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        downloadPNG();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        downloadPNG();
      }
    });

    els.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch { /* abaikan */ }
    });

    els.menuBtn.addEventListener('click', () => {
      const open = els.navMenu.classList.toggle('open');
      els.menuBtn.setAttribute('aria-expanded', String(open));
    });
    els.navMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        els.navMenu.classList.remove('open');
        els.menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* --- init --- */
  function init() {
    $('statFonts').textContent = String(FONTS.length);
    $('statPapers').textContent = String(PAPERS.length);
    if (els.statDownloads) els.statDownloads.textContent = String(getDownloads());
    $('year').textContent = String(new Date().getFullYear());

    buildFontOptions();
    buildPaperCards();
    buildInkSwatches();
    applyStateToControls();
    initEvents();

    // Gambar langsung dengan yang sudah ada, lalu gambar ulang begitu
    // font & kertas selesai dimuat (menghindari race condition versi lama).
    requestRender();
    applyFontPreview();
    loadPaperImage(state.paperIdx).then(async (img) => {
      loadedPapers.set(state.paperIdx, img);
      requestRender();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestRender());
    }

    if (location.pathname === '/nulis') {
      document.getElementById('nulis').scrollIntoView();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

/* Diekspor hanya untuk pengujian otomatis di Node (test/smoke.test.js). */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FONTS, PAPERS, INKS, PAPER_W, PAPER_H,
    wrapText, formatDateID, todayISO, slugify, sanitizeState, defaultState, renderPage,
  };
}
