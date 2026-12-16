/* LuxViewer — YouTube no PC. */
(function () {
  'use strict';
  const esc = U.esc;
  const D = {};

  D.render = function (ctx, W) {
    const s = ctx.s;
    const guideMode = s.page === 'watch' ? 'none' : W < 1312 ? 'mini' : 'full';
    const guideW = guideMode === 'full' ? 240 : guideMode === 'mini' ? 72 : 0;
    ctx.W = W;
    ctx.contentW = W - guideW;
    return `<div class="ytd ytd-${guideMode}">
      ${masthead(ctx)}
      ${guideMode === 'full' ? guide(ctx) : guideMode === 'mini' ? miniGuide(ctx) : ''}
      <div class="ytd-page" style="left:${guideW}px" data-scroll="d-${s.page}-${s.channelTab}">${page(ctx)}</div>
    </div>`;
  };

  function page(ctx) {
    switch (ctx.s.page) {
      case 'subscriptions': return subsPage(ctx);
      case 'channel': return channelPage(ctx);
      case 'watch': return watchPage(ctx);
      case 'search': return searchPage(ctx);
      default: return homePage(ctx);
    }
  }

  // ------------------------------------------------------------------ topo
  function logo(ctx) {
    return `<span class="yt-logo">${I.ytLogo}<span class="yt-logo-word${ctx.s.premium ? ' premium' : ''}">${ctx.s.premium ? 'Premium' : 'YouTube'}</span>${ctx.s.country ? `<span class="yt-logo-cc">${esc(ctx.s.country)}</span>` : ''}</span>`;
  }
  D.logo = logo;

  function masthead(ctx) {
    const s = ctx.s;
    const q = s.page === 'search' ? s.searchQuery : '';
    return `<div class="ytd-mh">
      <div class="ytd-mh-start">
        <button class="ytd-ib" type="button">${I.menu}</button>
        <a class="ytd-logo" data-nav="home">${logo(ctx)}</a>
      </div>
      <div class="ytd-mh-center">
        <form class="ytd-search" data-search>
          <div class="ytd-search-box">
            <input type="text" name="q" placeholder="Pesquisar" value="${esc(q)}" autocomplete="off" spellcheck="false">
            <span class="ytd-kbd">${I.keyboard}</span>
            ${q ? `<button type="button" class="ytd-clear" data-clear-search>${I.close}</button>` : ''}
          </div>
          <button class="ytd-search-btn" type="submit" title="Pesquisar">${I.search}</button>
        </form>
        <button class="ytd-mic" type="button">${I.mic}</button>
      </div>
      <div class="ytd-mh-end">
        <button class="ytd-create" type="button">${I.plus}<span>Criar</span></button>
        <button class="ytd-ib ytd-notif" type="button">${I.bell}${s.notifications ? `<span class="ytd-notif-badge">${esc(s.notifications)}</span>` : ''}</button>
        <button class="ytd-me" type="button">${R.img(ctx.profile)}</button>
      </div>
    </div>`;
  }

  // ------------------------------------------------------------------ menu lateral
  function gi(icon, label, opts) {
    opts = opts || {};
    return `<a class="ytd-gi${opts.active ? ' active' : ''}"${opts.nav ? ` data-nav="${opts.nav}"` : ''}><span class="ytd-gi-ic">${icon}</span><span class="ytd-gi-label">${esc(label)}</span></a>`;
  }
  function guide(ctx) {
    const p = ctx.s.page;
    const chans = ctx.st.channels;
    const showN = 7;
    const curCh = p === 'channel' ? ctx.channelPage && ctx.channelPage.id : null;
    return `<div class="ytd-guide">
      <div class="ytd-gs">
        ${gi(p === 'home' ? I.homeFill : I.home, 'Início', { active: p === 'home', nav: 'home' })}
        ${gi(I.shorts, 'Shorts')}
      </div>
      <div class="ytd-gs">
        <a class="ytd-gh${p === 'subscriptions' ? ' active' : ''}" data-nav="subscriptions"><span>Inscrições</span>${I.chevronRight}</a>
        ${chans.slice(0, showN).map(c => `<a class="ytd-gi ch${curCh === c.id ? ' active' : ''}" data-cnav="${c.id}"><span class="ytd-gi-ic">${R.img(c.avatar, 'av')}</span><span class="ytd-gi-label">${esc(c.name)}</span>${c.hasNew ? '<i class="ytd-dot"></i>' : ''}</a>`).join('')}
        ${chans.length > showN ? gi(I.chevronDown, 'Mostrar mais') : ''}
      </div>
      <div class="ytd-gs">
        <a class="ytd-gh"><span>Você</span>${I.chevronRight}</a>
        ${gi(I.history, 'Histórico')}
        ${gi(I.playlists, 'Playlists')}
        ${gi(I.yourVideos, 'Seus vídeos')}
        ${gi(I.watchLater, 'Assistir mais tarde')}
        ${gi(I.like, 'Vídeos marcados como "Gostei"')}
      </div>
      <div class="ytd-gs">
        <div class="ytd-gt">Explorar</div>
        ${gi(I.trending, 'Em alta')}
        ${gi(I.music, 'Música')}
        ${gi(I.live, 'Ao vivo')}
        ${gi(I.gaming, 'Jogos')}
        ${gi(I.news, 'Notícias')}
        ${gi(I.podcast, 'Podcasts')}
      </div>
      <div class="ytd-gs last">
        ${gi(I.settings, 'Configurações')}
      </div>
    </div>`;
  }
  function miniGuide(ctx) {
    const p = ctx.s.page;
    const m = (icon, label, active, nav) => `<a class="ytd-mgi${active ? ' active' : ''}"${nav ? ` data-nav="${nav}"` : ''}>${icon}<span>${label}</span></a>`;
    return `<div class="ytd-mini">
      ${m(p === 'home' ? I.homeFill : I.home, 'Início', p === 'home', 'home')}
      ${m(I.shorts, 'Shorts')}
      ${m(p === 'subscriptions' ? I.subsFill : I.subs, 'Inscrições', p === 'subscriptions', 'subscriptions')}
      ${m(I.you, 'Você')}
    </div>`;
  }

  // ------------------------------------------------------------------ cartões
  function cols(ctx) {
    if (ctx.s.columns) return ctx.s.columns;
    const w = ctx.contentW - 48;
    if (w < 860) return 2;
    if (w < 1900) return 3;
    if (w < 2500) return 4;
    return 5;
  }

  function card(ctx, v) {
    const ch = ctx.ch(v.channelId);
    const live = v.kind === 'live';
    const name = `<span class="ytd-chname" data-cnav="${ch.id}">${esc(ch.name)}</span>${R.badge(ch)}`;
    const lines = ctx.newStyle
      ? `<div class="ytd-line wrap">${name}<span class="ytd-gap"></span>${R.meta(v, ctx)}</div>`
      : `<div class="ytd-line">${name}</div><div class="ytd-line">${R.meta(v, ctx)}</div>`;
    return `<div class="ytd-card${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-thumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytd-details">
        <a class="ytd-card-av" data-cnav="${ch.id}">${R.avatar(ch, 36, live)}</a>
        <div class="ytd-meta">
          <h3 class="ytd-title" title="${esc(v.title)}">${esc(v.title)}</h3>
          ${lines}
        </div>
        <button class="ytd-more" type="button">${I.moreVert}</button>
      </div>
    </div>`;
  }

  function shortCard(ctx, v) {
    return `<div class="ytd-short${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-short-thumb yt-thumb">${R.thumbImg(v)}</div>
      <div class="ytd-short-info">
        <h3 class="ytd-short-title">${esc(v.title)}</h3>
        <p class="ytd-short-views">${esc(U.fmtViews(v.views))}</p>
        <button class="ytd-more" type="button">${I.moreVert}</button>
      </div>
    </div>`;
  }

  function shortsShelf(ctx, list) {
    const n = Math.max(3, Math.min(8, Math.floor((ctx.contentW - 48 + 16) / 236)));
    const items = list.slice(0, n);
    if (!items.length) return '';
    return `<div class="ytd-shelf">
      <div class="ytd-shelf-head"><span class="ytd-shelf-logo">${I.shortsLogo}</span><h2>Shorts</h2><button class="ytd-shelf-x" type="button">${I.close}</button></div>
      <div class="ytd-shorts" style="--n:${n}">${items.map(v => shortCard(ctx, v)).join('')}</div>
    </div>`;
  }

  function feed(ctx, items, shorts) {
    const c = cols(ctx);
    const rows = R.chunk(items, c);
    const after = ctx.s.showShorts && shorts.length ? Math.max(0, ctx.s.shortsAfterRow | 0) : -1;
    let html = '';
    if (after === 0) html += shortsShelf(ctx, shorts);
    rows.forEach((row, i) => {
      html += `<div class="ytd-grid" style="--cols:${c}">${row.map(v => card(ctx, v)).join('')}</div>`;
      if (after > 0 && i + 1 === after) html += shortsShelf(ctx, shorts);
    });
    if (after > 0 && rows.length < after) html += shortsShelf(ctx, shorts);
    if (!items.length && after < 0) html += R.empty('Nenhum vídeo ainda', 'Adicione vídeos pelo painel ao lado.');
    return html;
  }

  // ------------------------------------------------------------------ páginas
  function chipsBar(ctx, list, active) {
    return `<div class="ytd-chips">
      <div class="ytd-chips-in">${list.map((c, i) => `<button type="button" class="ytd-chip${i === active ? ' active' : ''}" data-chip="${i}">${esc(c)}</button>`).join('')}</div>
      <div class="ytd-chips-next"><span>${I.chevronRight}</span></div>
    </div>`;
  }

  function homePage(ctx) {
    return chipsBar(ctx, ctx.s.chips, ctx.s.chipIndex) + `<div class="ytd-feed">${feed(ctx, ctx.longs, ctx.shorts)}</div>`;
  }

  function subsPage(ctx) {
    return `<div class="ytd-subs-head">
      <h2>Mais recentes</h2>
      <div class="ytd-subs-tools"><button class="ytd-link-btn" type="button">Gerenciar</button><span class="ytd-ib on">${I.grid}</span><span class="ytd-ib">${I.list}</span></div>
    </div><div class="ytd-feed subs">${feed(ctx, R.byDate(ctx.longs), R.byDate(ctx.shorts))}</div>`;
  }

  // ---------- canal
  const CH_TABS = [['home', 'Início'], ['videos', 'Vídeos'], ['shorts', 'Shorts'], ['playlists', 'Playlists'], ['posts', 'Posts']];

  function subButton(ctx, small) {
    return ctx.s.subscribed
      ? `<button class="ytd-subbed${small ? ' sm' : ''}" type="button">${I.bell}<span>Inscrito</span>${I.chevronDown}</button>`
      : `<button class="ytd-sub${small ? ' sm' : ''}" type="button">Inscrever-se</button>`;
  }
  D.subButton = subButton;

  function channelPage(ctx) {
    const ch = ctx.channelPage;
    if (!ch) return R.empty('Nenhum canal', 'Crie ou importe um canal no painel.');
    const tab = ctx.s.channelTab;
    const vids = ctx.longs.filter(v => v.channelId === ch.id);
    const shorts = R.byDate(ctx.shorts.filter(v => v.channelId === ch.id));
    const desc = R.firstLine(ch.description);
    let content;
    if (tab === 'videos') content = chVideos(ctx, vids);
    else if (tab === 'shorts') content = chShorts(ctx, shorts);
    else content = chHome(ctx, R.byDate(vids), shorts);
    return `<div class="ytd-ch">
      <div class="ytd-ch-wrap">
        ${ch.banner ? `<div class="ytd-ch-banner">${R.img(ch.banner)}</div>` : ''}
        <div class="ytd-ch-head">
          <div class="ytd-ch-av">${R.img(ch.avatar)}</div>
          <div class="ytd-ch-info">
            <h1 class="ytd-ch-name"><span>${esc(ch.name)}</span>${R.badge(ch, 'lg')}</h1>
            <div class="ytd-ch-meta">${ch.handle ? `<b>${esc(ch.handle)}</b><span class="dot">•</span>` : ''}<span>${esc(U.fmtSubs(ch.subscribers))}</span><span class="dot">•</span><span>${esc(U.fmtVideoCount(ch.videoCount))}</span></div>
            ${desc ? `<div class="ytd-ch-desc"><span class="txt">${esc(desc)}</span><b>...mais</b></div>` : ''}
            ${ch.link ? `<div class="ytd-ch-links">${I.link}<a>${esc(ch.link)}</a>${ch.moreLinks > 0 ? `<b>e mais ${ch.moreLinks} link${ch.moreLinks > 1 ? 's' : ''}</b>` : ''}</div>` : ''}
            <div class="ytd-ch-actions">${subButton(ctx)}</div>
          </div>
        </div>
        <div class="ytd-ch-tabs">
          ${CH_TABS.map(([k, l]) => `<button type="button" class="ytd-ch-tab${tab === k ? ' active' : ''}" ${['home', 'videos', 'shorts'].includes(k) ? `data-ctab="${k}"` : ''}>${l}</button>`).join('')}
          <span class="ytd-ch-tabsearch">${I.search}</span>
        </div>
      </div>
      <div class="ytd-ch-line"></div>
      <div class="ytd-ch-wrap ytd-ch-content">${content}</div>
    </div>`;
  }

  function miniCard(ctx, v) {
    return `<div class="ytd-mcard${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-mthumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytd-mdetails">
        <div class="ytd-mmeta">
          <h3 class="ytd-mtitle" title="${esc(v.title)}">${esc(v.title)}</h3>
          <div class="ytd-mline">${R.meta(v, ctx)}</div>
        </div>
        <button class="ytd-more sm" type="button">${I.moreVert}</button>
      </div>
    </div>`;
  }

  function hShelf(ctx, title, items, tab) {
    if (!items.length) return '';
    const n = 6;
    return `<div class="ytd-hshelf">
      <h2 class="ytd-hshelf-title"${tab ? ` data-ctab="${tab}"` : ''}>${esc(title)}</h2>
      <div class="ytd-hrow" style="--n:${n}">${items.slice(0, n).map(v => miniCard(ctx, v)).join('')}</div>
      ${items.length > n ? `<button class="ytd-hnext" type="button">${I.chevronRight}</button>` : ''}
    </div>`;
  }

  function chHome(ctx, vids, shorts) {
    let html = '';
    html += hShelf(ctx, 'Vídeos', vids, 'videos');
    if (shorts.length) {
      const n = 7;
      html += `<div class="ytd-hshelf">
        <h2 class="ytd-hshelf-title with-logo" data-ctab="shorts"><span class="ytd-shelf-logo">${I.shortsLogo}</span>Shorts</h2>
        <div class="ytd-hrow shorts" style="--n:${n}">${shorts.slice(0, n).map(v => shortCard(ctx, v)).join('')}</div>
        ${shorts.length > n ? `<button class="ytd-hnext short" type="button">${I.chevronRight}</button>` : ''}
      </div>`;
    }
    if (vids.length > 3) html += hShelf(ctx, 'Vídeos populares', vids.slice().sort((a, b) => b.views - a.views));
    return html || R.empty('Este canal ainda não tem vídeos', 'Adicione um vídeo pelo painel (aba Vídeos).');
  }

  function chSortChips(ctx) {
    const cur = ctx.s.channelSort;
    return `<div class="ytd-ch-chips">${[['recent', 'Mais recentes'], ['popular', 'Em alta'], ['oldest', 'Mais antigos']].map(([k, l]) => `<button type="button" class="ytd-chip${cur === k ? ' active' : ''}" data-csort="${k}">${l}</button>`).join('')}</div>`;
  }
  function sortVids(ctx, vids) {
    const s = ctx.s.channelSort;
    if (s === 'popular') return vids.slice().sort((a, b) => b.views - a.views);
    if (s === 'oldest') return R.byDate(vids).reverse();
    return R.byDate(vids);
  }

  function chVideos(ctx, vids) {
    if (!vids.length) return chSortChips(ctx) + R.empty('Nenhum vídeo', 'Adicione um vídeo pelo painel (aba Vídeos).');
    const c = ctx.s.columns ? Math.min(ctx.s.columns + 1, 6) : (ctx.contentW >= 1100 ? 4 : 3);
    return chSortChips(ctx) + `<div class="ytd-chgrid" style="--cols:${c}">${sortVids(ctx, vids).map(v => chCard(ctx, v)).join('')}</div>`;
  }
  function chCard(ctx, v) {
    return `<div class="ytd-card ch${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-thumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytd-details">
        <div class="ytd-meta">
          <h3 class="ytd-title" title="${esc(v.title)}">${esc(v.title)}</h3>
          <div class="ytd-line">${R.meta(v, ctx)}</div>
        </div>
        <button class="ytd-more" type="button">${I.moreVert}</button>
      </div>
    </div>`;
  }
  function chShorts(ctx, shorts) {
    if (!shorts.length) return R.empty('Nenhum Short', 'Adicione um Short pelo painel (aba Vídeos → + Short).');
    const sorted = ctx.s.channelSort === 'popular' ? shorts.slice().sort((a, b) => b.views - a.views) : shorts;
    return chSortChips(ctx) + `<div class="ytd-chshorts">${sorted.map(v => shortCard(ctx, v)).join('')}</div>`;
  }

  // ---------- vídeo (assistindo)
  function watchPage(ctx) {
    const v = ctx.watch;
    if (!v) return R.empty('Nenhum vídeo', 'Adicione vídeos pelo painel.');
    const ch = ctx.ch(v.channelId);
    const rec = ctx.longs.filter(x => x.id !== v.id);
    const likes = v.likes || Math.max(0, Math.round(v.views * 0.045));
    const comments = v.comments || Math.max(0, Math.round(v.views * 0.004));
    const viewsTxt = v.kind === 'live' ? `${U.fmtCount(v.liveViewers, 2)} assistindo agora` : v.kind === 'premiere' ? `Estreia em ${U.fmtPremiere(v.premiereAt)}` : `${U.fmtViews(v.views)}  ${U.fmtAgo(v.publishedAt)}`;
    const desc = String(v.description || '').trim();
    return `<div class="ytd-watch">
      <div class="ytd-w-primary">
        <div class="ytd-player yt-thumb${R.sel(ctx, v)}" data-vid="${v.id}">
          ${R.thumbImg(v)}
          <div class="ytd-player-grad"></div>
          <div class="ytd-player-bar">
            <div class="ytd-player-prog"><i></i></div>
            <div class="ytd-player-ctrls">
              <span>${I.play}</span><span>${I.next}</span><span>${I.volume}</span>
              <span class="ytd-player-time">${v.kind === 'live' ? '<b class="live-dot"></b> AO VIVO' : `0:00 / ${U.fmtDuration(v.duration)}`}</span>
              <span class="grow"></span>
              <span>${I.cc}</span><span>${I.settings}</span><span>${I.miniplayer}</span><span>${I.theater}</span><span>${I.fullscreen}</span>
            </div>
          </div>
        </div>
        <h1 class="ytd-w-title">${esc(v.title)}</h1>
        <div class="ytd-w-row">
          <div class="ytd-w-owner">
            <a data-cnav="${ch.id}">${R.avatar(ch, 40)}</a>
            <div class="ytd-w-ownertxt"><div class="ytd-w-chname" data-cnav="${ch.id}">${esc(ch.name)}${R.badge(ch)}</div><div class="ytd-w-subs">${esc(U.fmtSubs(ch.subscribers))}</div></div>
            ${subButton(ctx)}
          </div>
          <div class="ytd-w-actions">
            <div class="ytd-pill seg"><span>${I.like}<b>${esc(U.fmtCount(likes, 2))}</b></span><i></i><span>${I.dislike}</span></div>
            <div class="ytd-pill">${I.share}<b>Compartilhar</b></div>
            <div class="ytd-pill">${I.download}<b>Baixar</b></div>
            <div class="ytd-pill round">${I.moreHoriz}</div>
          </div>
        </div>
        <div class="ytd-w-desc">
          <b>${esc(viewsTxt)}</b>
          <p>${esc(desc.split('\n').slice(0, 3).join('\n') || 'Sem descrição.')}</p>
          <b class="more">...mais</b>
        </div>
        <div class="ytd-w-comments">
          <h2>${esc(U.fmtInt(comments))} comentários <span class="sort">${I.sort} Ordenar por</span></h2>
          <div class="ytd-w-cbox">${R.avatar({ avatar: ctx.profile }, 40)}<span>Adicione um comentário...</span></div>
        </div>
      </div>
      <div class="ytd-w-secondary">
        <div class="ytd-w-chips"><button type="button" class="ytd-chip active">Tudo</button><button type="button" class="ytd-chip">De ${esc(ch.name)}</button><button type="button" class="ytd-chip">Relacionados</button><button type="button" class="ytd-chip">Para você</button></div>
        ${rec.map(x => compactItem(ctx, x)).join('') || '<p class="ytd-muted">Adicione mais vídeos para ver as sugestões.</p>'}
      </div>
    </div>`;
  }

  function compactItem(ctx, v) {
    const ch = ctx.ch(v.channelId);
    return `<div class="ytd-compact${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-compact-thumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytd-compact-info">
        <h3 class="ytd-compact-title" title="${esc(v.title)}">${esc(v.title)}</h3>
        <div class="ytd-compact-ch">${esc(ch.name)}${R.badge(ch)}</div>
        <div class="ytd-compact-meta">${R.meta(v, ctx)}</div>
      </div>
      <button class="ytd-more sm" type="button">${I.moreVert}</button>
    </div>`;
  }

  // ---------- pesquisa
  function searchPage(ctx) {
    const res = R.search(ctx);
    const big = ctx.contentW >= 1400;
    const chips = ['Tudo', 'Shorts', 'Vídeos', 'Não assistidos', 'Assistidos', 'Enviados recentemente', 'Ao vivo', 'Playlists'];
    let html = `<div class="ytd-sr-chips">${chips.map((c, i) => `<button type="button" class="ytd-chip${i === 0 ? ' active' : ''}">${c}</button>`).join('')}<span class="ytd-sr-filters">Filtros ${I.filter}</span></div>`;
    if (res.channel) html += channelResult(ctx, res.channel, big);
    const vids = res.videos;
    vids.forEach((v, i) => {
      html += searchItem(ctx, v, big);
      if (i === 1 && ctx.s.showShorts && res.shorts.length) html += shortsShelf(Object.assign({}, ctx, { contentW: Math.min(ctx.contentW, 1300) }), res.shorts);
    });
    if (!vids.length) html += R.empty('Nenhum resultado', 'Tente outro termo de pesquisa.');
    return `<div class="ytd-sr${big ? ' big' : ''}">${html}</div>`;
  }
  function channelResult(ctx, ch, big) {
    return `<div class="ytd-sr-channel" data-cnav="${ch.id}">
      <div class="ytd-sr-chav${big ? ' big' : ''}">${R.img(ch.avatar)}</div>
      <div class="ytd-sr-chinfo">
        <h3>${esc(ch.name)}${R.badge(ch)}</h3>
        <p>${esc([ch.handle, U.fmtSubs(ch.subscribers)].filter(Boolean).join(' • '))}</p>
        <p class="desc">${esc(R.firstLine(ch.description))}</p>
      </div>
      ${subButton(ctx)}
    </div>`;
  }
  function searchItem(ctx, v, big) {
    const ch = ctx.ch(v.channelId);
    const desc = R.firstLine(v.description);
    const isNew = Date.now() - v.publishedAt < 7 * 86400e3 && v.kind === 'video';
    return `<div class="ytd-sri${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytd-sri-thumb yt-thumb${big ? ' big' : ''}">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytd-sri-info">
        <h3 class="ytd-sri-title" title="${esc(v.title)}">${esc(v.title)}</h3>
        <div class="ytd-sri-meta">${R.meta(v, ctx, { forceClassic: true })}</div>
        <div class="ytd-sri-ch" data-cnav="${ch.id}">${R.avatar(ch, 24, v.kind === 'live')}<span>${esc(ch.name)}</span>${R.badge(ch)}</div>
        ${desc ? `<div class="ytd-sri-desc">${esc(desc)}</div>` : ''}
        ${isNew ? '<div class="ytd-sri-badges"><span>Novo</span></div>' : ''}
      </div>
      <button class="ytd-more" type="button">${I.moreVert}</button>
    </div>`;
  }

  window.YTDesktop = D;
})();
