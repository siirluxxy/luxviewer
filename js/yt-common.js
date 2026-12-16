/* LuxViewer — peças compartilhadas entre a versão PC e celular. */
(function () {
  'use strict';
  const esc = U.esc;
  const R = {};

  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

  R.ctx = function () {
    const st = Store.state, s = st.settings;
    const chMap = new Map(st.channels.map(c => [c.id, c]));
    const main = Store.main();
    const vids = st.videos.filter(v => chMap.has(v.channelId));
    const longs = vids.filter(v => v.kind !== 'short');
    const shorts = vids.filter(v => v.kind === 'short');
    const channelPage = chMap.get(s.channelPageId) || main;
    let watch = vids.find(v => v.id === s.watchVideoId && v.kind !== 'short');
    if (!watch) watch = longs.find(v => v.channelId !== (main && main.id)) || longs[0] || null;
    return {
      st, s, chMap, main, vids, longs, shorts, channelPage, watch,
      ch: id => chMap.get(id) || main,
      newStyle: s.uiStyle !== 'classic',
      light: s.theme === 'light',
      selectedId: Store.selectedId,
      profile: s.profileAvatar || (main && main.avatar) || '',
    };
  };

  // mais recentes primeiro (lives e estreias aparecem antes)
  R.byDate = function (arr) {
    const rank = v => v.kind === 'live' ? 2 : v.kind === 'premiere' ? 1 : 0;
    return arr.slice().sort((a, b) => (rank(b) - rank(a)) || (b.publishedAt - a.publishedAt));
  };

  R.sel = (ctx, v) => (ctx.selectedId === v.id ? ' is-sel' : '');

  R.img = function (ref, cls, fb, vid) {
    const src = Store.imgSrc(ref) || BLANK;
    return `<img class="${cls || ''}" src="${esc(src)}"${fb ? ` data-fb="${esc(fb)}"` : ''}${vid ? ` data-vthumb="${vid}"` : ''} alt="" draggable="false" referrerpolicy="no-referrer">`;
  };

  R.thumbImg = function (v) {
    if (!v.thumb) return `<div class="yt-nothumb">${I.uiImage}<span>Sem thumbnail</span></div>`;
    return R.img(v.thumb, 'th', v.thumbFb, v.id);
  };

  R.timeBadge = function (v) {
    if (v.kind === 'short') return '';
    if (v.kind === 'live') return `<div class="yt-time live">${I.live}<span>AO VIVO</span></div>`;
    if (v.kind === 'premiere') return `<div class="yt-time soon">EM BREVE</div>`;
    return `<div class="yt-time">${v.music ? I.note : ''}<span>${U.fmtDuration(v.duration)}</span></div>`;
  };

  R.progress = function (v) {
    const p = U.clamp(Number(v.progress) || 0, 0, 100);
    if (!p || v.kind === 'live' || v.kind === 'premiere') return '';
    return `<div class="yt-prog"><i style="width:${p}%"></i></div>`;
  };

  R.avatar = function (ch, size, live) {
    return `<span class="yt-av${live ? ' live' : ''}" style="--s:${size}px">${R.img(ch && ch.avatar)}${live ? `<i class="yt-av-live">${I.live}</i>` : ''}</span>`;
  };

  R.badge = function (ch, cls) {
    if (!ch || !ch.badge || ch.badge === 'none') return '';
    return `<span class="yt-badge ${ch.badge}${cls ? ' ' + cls : ''}" title="${ch.badge === 'music' ? 'Canal oficial do artista' : 'Verificado'}">${ch.badge === 'music' ? I.note : I.check}</span>`;
  };

  // Linha "visualizações + tempo" (ou "assistindo" / "estreia")
  R.meta = function (v, ctx, opts) {
    const nw = opts && opts.forceClassic ? false : ctx.newStyle;
    if (v.kind === 'live') return `<span>${esc(U.fmtCount(v.liveViewers, 2))} assistindo</span>`;
    if (v.kind === 'premiere') {
      const parts = [];
      if (v.waiting) parts.push(U.fmtCount(v.waiting, 2) + ' aguardando');
      parts.push('Estreia em ' + U.fmtPremiere(v.premiereAt));
      return nw ? parts.map(p => `<span>${esc(p)}</span>`).join('') : `<span>${esc(parts.join(' • '))}</span>`;
    }
    if (v.kind === 'short') return `<span>${esc(U.fmtViews(v.views))}</span>`;
    if (nw) return `<span class="yt-v">${I.playOutline}${esc(U.fmtCount(v.views, 2))}</span><span>${esc(U.fmtAgo(v.publishedAt, true))}</span>`;
    return `<span>${esc(U.fmtViews(v.views) + ' • ' + (v.wasLive ? 'Transmitido ' : '') + U.fmtAgo(v.publishedAt, false))}</span>`;
  };

  // Estilo do cartão (celular) com a cor puxada da thumb
  R.tint = function (v, ctx) {
    if (!ctx.s.tint || !v.thumb) return '';
    const t = U.getTint(Store.imgSrc(v.thumb));
    if (!t) return '';
    return ` style="--tint-l:${U.tintColor(t.l, ctx.light)};--tint-r:${U.tintColor(t.r, ctx.light)}"`;
  };

  R.firstLine = function (txt) {
    return String(txt || '').split(/\n+/).map(s => s.trim()).filter(Boolean)[0] || '';
  };

  // Resultados de pesquisa: canal (se bater) + vídeos (os que batem primeiro)
  R.search = function (ctx) {
    const q = U.norm(ctx.s.searchQuery).trim();
    const words = q.split(/\s+/).filter(w => w.length > 1);
    const score = v => {
      if (!words.length) return 0;
      const ch = ctx.ch(v.channelId);
      const hay = U.norm(v.title + ' ' + (ch ? ch.name + ' ' + ch.handle : '') + ' ' + (v.description || ''));
      return words.reduce((n, w) => n + (hay.indexOf(w) >= 0 ? 1 : 0), 0);
    };
    let channel = null;
    if (q) {
      channel = ctx.st.channels.find(c => U.norm(c.name).indexOf(q) >= 0 || U.norm(c.handle).replace('@', '').indexOf(q.replace('@', '')) >= 0) || null;
    }
    const scored = ctx.vids.map((v, i) => ({ v, s: score(v), i }));
    scored.sort((a, b) => (b.s - a.s) || (a.i - b.i));
    const videos = scored.filter(x => x.v.kind !== 'short').map(x => x.v);
    const shorts = scored.filter(x => x.v.kind === 'short').map(x => x.v);
    return { channel, videos, shorts };
  };

  R.empty = function (title, text) {
    return `<div class="yt-empty"><div class="yt-empty-ic">${I.uiVideo}</div><h3>${esc(title)}</h3><p>${esc(text || '')}</p></div>`;
  };

  R.chunk = function (arr, n) {
    const out = [];
    for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
    return out;
  };

  window.R = R;
})();
