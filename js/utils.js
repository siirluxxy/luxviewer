/* LuxViewer — utilidades: formatação no padrão do YouTube em português, imagens, etc. */
(function () {
  'use strict';
  const U = {};

  U.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  U.uid = function (prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  };

  U.clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  U.debounce = function (fn, ms) {
    let t = 0;
    return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); };
  };
  U.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  U.norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // ---------------------------------------------------------------- números
  // Igual ao YouTube: corta (não arredonda) mantendo N dígitos significativos.
  U.compact = function (n, sig) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    if (n < 1000) return { num: String(n), unit: '' };
    const units = [[1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']];
    for (const [v, u] of units) {
      if (n >= v) {
        const x = n / v;
        const intDigits = String(Math.floor(x)).length;
        const dec = Math.max(0, sig - intDigits);
        const f = Math.pow(10, dec);
        const y = Math.floor(x * f + 1e-7) / f;
        let s = y.toFixed(dec);
        if (dec > 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
        return { num: s.replace('.', ','), unit: u };
      }
    }
    return { num: String(n), unit: '' };
  };
  U.fmtCount = function (n, sig) {
    const c = U.compact(n, sig || 2);
    return c.unit ? c.num + ' ' + c.unit : c.num;
  };
  // "1,7 mi de visualizações" · "15 mil visualizações" · "1 visualização"
  U.fmtNoun = function (n, sig, one, many, zero) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    if (n === 0 && zero) return zero;
    if (n === 1) return '1 ' + one;
    const c = U.compact(n, sig);
    if (!c.unit) return c.num + ' ' + many;
    return c.num + ' ' + c.unit + (c.unit === 'mil' ? ' ' : ' de ') + many;
  };
  U.fmtViews = n => U.fmtNoun(n, 2, 'visualização', 'visualizações', 'Nenhuma visualização');
  U.fmtSubs = n => U.fmtNoun(n, 3, 'inscrito', 'inscritos', 'Nenhum inscrito');
  U.fmtVideoCount = n => U.fmtNoun(n, 2, 'vídeo', 'vídeos', 'Nenhum vídeo');
  U.fmtInt = n => Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('pt-BR');

  // Aceita "15 mil", "1,7 mi", "2.5M", "1.234.567", "800k"...
  U.parseCount = function (str) {
    if (typeof str === 'number') return Math.max(0, Math.floor(str));
    const s = String(str || '').toLowerCase().trim();
    if (!s) return 0;
    const m = s.match(/(bilh\w*|milh\w*|bi|b|mil|mi|m|k)\s*$/) || s.match(/\d\s*(bilh\w*|milh\w*|bi|b|mil|mi|m|k)\b/);
    let num = s.replace(/[^\d.,]/g, '');
    if (m) {
      const u = m[1];
      const mult = /^(bilh|bi$|b$)/.test(u) ? 1e9 : (/^mil$/.test(u) || u === 'k') ? 1e3 : 1e6;
      // "1.234,5" → 1234.5 ; "1,7" → 1.7 ; "2.5" → 2.5
      if (num.indexOf(',') >= 0) num = num.replace(/\./g, '').replace(',', '.');
      return Math.floor((parseFloat(num) || 0) * mult);
    }
    return parseInt(num.replace(/[.,]/g, ''), 10) || 0;
  };

  // ---------------------------------------------------------------- tempo
  U.agoParts = function (ts) {
    const s = Math.max(0, (Date.now() - ts) / 1000);
    if (s < 60) return [Math.max(1, Math.floor(s)), 's'];
    if (s < 3600) return [Math.floor(s / 60), 'min'];
    if (s < 86400) return [Math.floor(s / 3600), 'h'];
    const d = Math.floor(s / 86400);
    if (d < 7) return [d, 'd'];
    if (d < 30) return [Math.floor(d / 7), 'w'];
    if (d < 365) return [U.clamp(Math.floor(d / 30), 1, 11), 'mo'];
    return [Math.floor(d / 365), 'y'];
  };
  const AGO = {
    classic: { s: ['segundo', 'segundos'], min: ['minuto', 'minutos'], h: ['hora', 'horas'], d: ['dia', 'dias'], w: ['semana', 'semanas'], mo: ['mês', 'meses'], y: ['ano', 'anos'] },
    compact: { s: ['s', 's'], min: ['min.', 'min.'], h: ['h', 'h'], d: ['dia', 'dias'], w: ['sem.', 'sem.'], mo: ['mês', 'meses'], y: ['ano', 'anos'] },
  };
  U.fmtAgo = function (ts, compact) {
    const [n, u] = U.agoParts(ts);
    const L = (compact ? AGO.compact : AGO.classic)[u];
    return 'há ' + n + ' ' + (n === 1 ? L[0] : L[1]);
  };
  U.UNIT_MS = { min: 60e3, h: 3600e3, d: 86400e3, w: 7 * 86400e3, mo: 30 * 86400e3, y: 365 * 86400e3 };
  U.UNIT_LABEL = { min: 'minutos', h: 'horas', d: 'dias', w: 'semanas', mo: 'meses', y: 'anos' };
  U.agoForEditor = function (ts) {
    const [n, u] = U.agoParts(ts);
    if (u === 's') return [1, 'min'];
    return [n, u];
  };

  U.fmtDuration = function (sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = n => String(n).padStart(2, '0');
    return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
  };
  U.parseDuration = function (str) {
    if (str == null) return 0;
    if (typeof str === 'number') return Math.max(0, Math.round(str));
    str = String(str).trim();
    if (/^P/i.test(str)) {
      const m = str.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i);
      if (!m) return 0;
      return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
    }
    const parts = str.split(':').map(x => parseInt(x, 10) || 0);
    let sec = 0;
    for (const p of parts) sec = sec * 60 + p;
    return sec;
  };
  const pad2 = n => String(n).padStart(2, '0');
  U.fmtPremiere = function (ts) {
    const d = new Date(ts);
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(-2) + ', ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  };
  U.toLocalInput = function (ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  };
  U.nowHHMM = function () { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };

  // ---------------------------------------------------------------- imagens
  U.readFile = file => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
  U.loadImage = (src, cors) => new Promise((res, rej) => {
    const i = new Image();
    if (cors) i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('Não foi possível abrir a imagem.'));
    i.src = src;
  });
  // opts: { maxW, maxH, square, png, quality }
  U.resizeImage = async function (src, opts) {
    const img = await U.loadImage(src);
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0, tw, th;
    if (!sw || !sh) throw new Error('Imagem inválida.');
    if (opts.square) {
      const m = Math.min(sw, sh);
      sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m;
      tw = th = Math.min(m, opts.square);
    } else {
      const k = Math.min(1, (opts.maxW || sw) / sw, (opts.maxH || sh) / sh);
      tw = Math.max(1, Math.round(sw * k)); th = Math.max(1, Math.round(sh * k));
    }
    const c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (!opts.png) { g.fillStyle = '#000'; g.fillRect(0, 0, tw, th); }
    g.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
    return opts.png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', opts.quality || 0.9);
  };
  U.fileToImage = async function (file, kind) {
    if (!file || !/^image\//.test(file.type)) throw new Error('Escolha um arquivo de imagem (JPG, PNG, WEBP...).');
    const data = await U.readFile(file);
    const png = file.type === 'image/png';
    if (kind === 'avatar') return U.resizeImage(data, { square: 512, png });
    if (kind === 'banner') return U.resizeImage(data, { maxW: 2560, maxH: 1440, quality: 0.88 });
    return U.resizeImage(data, { maxW: 1280, maxH: 1280, quality: 0.9 });
  };
  U.dataURLtoBlob = function (d) {
    const i = d.indexOf(',');
    const head = d.slice(0, i), body = d.slice(i + 1);
    const mime = (head.match(/data:([^;,]+)/) || [])[1] || 'application/octet-stream';
    if (/;base64/.test(head)) {
      const bin = atob(body);
      const arr = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
      return new Blob([arr], { type: mime });
    }
    return new Blob([decodeURIComponent(body)], { type: mime });
  };

  // Cor média (esquerda/direita) da thumb — usada no fundo dos cartões do celular
  const tintCache = new Map();
  let tintListener = null;
  U.onTint = fn => { tintListener = fn; };
  U.getTint = function (src) {
    if (!src) return null;
    if (tintCache.has(src)) return tintCache.get(src);
    tintCache.set(src, null);
    const img = new Image();
    if (!/^(data|blob):/.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 12; c.height = 6;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, 12, 6);
        const d = g.getImageData(0, 0, 12, 6).data;
        const avg = (x0, x1) => {
          let r = 0, gg = 0, b = 0, n = 0;
          for (let y = 0; y < 6; y++) for (let x = x0; x < x1; x++) { const i = (y * 12 + x) * 4; r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
          return [r / n, gg / n, b / n];
        };
        tintCache.set(src, { l: avg(0, 5), r: avg(7, 12) });
        if (tintListener) tintListener();
      } catch (e) { /* imagem sem CORS: fica com a cor neutra */ }
    };
    img.src = src;
    return null;
  };
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  U.tintColor = function (rgb, light) {
    const [h, s] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    if (light) return `hsl(${h.toFixed(0)} ${(Math.min(0.35, s * 0.4) * 100).toFixed(1)}% 94%)`;
    return `hsl(${h.toFixed(0)} ${(Math.min(0.09, s * 0.12) * 100).toFixed(1)}% 14.5%)`;
  };

  // ---------------------------------------------------------------- placeholders (conteúdo de exemplo)
  U.svgData = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  U.placeholderThumb = function (o) {
    const c1 = o.c1 || '#7c3aed', c2 = o.c2 || '#ec4899', c3 = o.c3 || '#111';
    const t1 = U.esc(o.t1 || ''), t2 = U.esc(o.t2 || ''), sub = U.esc(o.sub || '');
    const w = o.vertical ? 720 : 1280, h = o.vertical ? 1280 : 720;
    const fs1 = o.vertical ? 110 : 128;
    const y1 = o.vertical ? 880 : 470, y2 = y1 + fs1 + 6;
    const x = o.vertical ? 60 : 70;
    return U.svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<radialGradient id="r" cx="${o.vertical ? 0.5 : 0.72}" cy="0.38" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${c3}" stop-opacity="0"/><stop offset="1" stop-color="${c3}" stop-opacity=".85"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#r)"/>
<circle cx="${o.vertical ? 360 : 930}" cy="${o.vertical ? 470 : 300}" r="${o.vertical ? 230 : 210}" fill="#000" fill-opacity=".18"/>
<text x="${o.vertical ? 360 : 930}" y="${o.vertical ? 540 : 372}" font-size="${o.vertical ? 210 : 190}" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${U.esc(o.emoji || '🎤')}</text>
<rect width="${w}" height="${h}" fill="url(#b)"/>
<g font-family="Impact, 'Arial Black', 'Anton', sans-serif" font-weight="900" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke" stroke-linejoin="round">
<text x="${x}" y="${y1}" font-size="${fs1}">${t1}</text>
<text x="${x}" y="${y2}" font-size="${fs1}" fill="${o.accent || '#ffe14d'}">${t2}</text></g>
${sub ? `<text x="${x + 4}" y="${o.vertical ? 140 : 110}" font-family="Arial, sans-serif" font-weight="700" font-size="44" fill="#fff" fill-opacity=".9">${sub}</text>` : ''}
</svg>`);
  };
  U.placeholderAvatar = function (letter, c1, c2) {
    return U.svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="256" height="256" fill="url(#g)"/><text x="128" y="128" dy=".35em" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="120" fill="#fff">${U.esc(letter)}</text></svg>`);
  };
  U.placeholderBanner = function (text, c1, c2) {
    return U.svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="2120" height="351" viewBox="0 0 2120 351"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="2120" height="351" fill="url(#g)"/><g fill="#fff" fill-opacity=".08"><circle cx="300" cy="60" r="190"/><circle cx="1800" cy="320" r="240"/><circle cx="1180" cy="-40" r="150"/></g><text x="1060" y="175" dy=".35em" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="120" letter-spacing="8" fill="#fff">${U.esc(text)}</text></svg>`);
  };

  window.U = U;
})();
