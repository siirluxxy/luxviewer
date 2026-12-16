/* LuxViewer — YouTube no celular (app). */
(function () {
  'use strict';
  const esc = U.esc;
  const M = {};
  // no app o separador é o ponto do meio (·), não a bolinha (•) do PC
  const meta = (v, ctx) => R.meta(v, ctx).replace(/ • /g, ' · ');

  M.render = function (ctx, w, h) {
    const s = ctx.s;
    const nw = ctx.newStyle;
    const watching = s.page === 'watch';
    return `<div class="ytm ${nw ? 'nw' : 'classic'}${watching ? ' watching' : ''}${s.mobileFont === 'serif' ? ' f-serif' : ''}" style="width:${w}px;height:${h}px">
      ${statusBar(ctx)}
      <div class="ytm-scroll" data-scroll="m-${s.page}-${s.channelTab}">${page(ctx)}</div>
      ${watching ? '' : bottomNav(ctx)}
      <div class="ytm-gesture"><i></i></div>
    </div>`;
  };

  function page(ctx) {
    switch (ctx.s.page) {
      case 'subscriptions': return appBar(ctx) + (ctx.newStyle ? topTabs(ctx) : '') + subsFeed(ctx);
      case 'channel': return channelPage(ctx);
      case 'watch': return watchPage(ctx);
      case 'search': return searchPage(ctx);
      default: return appBar(ctx) + (ctx.newStyle ? topTabs(ctx) : chips(ctx, ctx.s.chips, ctx.s.chipIndex, true)) + homeFeed(ctx);
    }
  }

  // ------------------------------------------------------------------ moldura
  function statusBar(ctx) {
    const s = ctx.s;
    const b = U.clamp(Number(s.battery) || 0, 0, 100);
    return `<div class="ytm-status">
      <span class="ytm-st-time">${esc(s.statusTime || U.nowHHMM())}</span>
      <span class="ytm-cam"></span>
      <span class="ytm-st-icons">${I.sWifi}<em>5G</em>${I.sSignal}<span class="ytm-batt${b <= 15 ? ' low' : ''}"><i style="width:${b}%"></i><b>${b}</b></span></span>
    </div>`;
  }

  function logo(ctx) {
    return `<span class="yt-logo m">${I.ytLogo}<span class="yt-logo-word${ctx.s.premium ? ' premium' : ''}">${ctx.s.premium ? 'Premium' : 'YouTube'}</span></span>`;
  }

  function appBar(ctx) {
    const s = ctx.s;
    return `<div class="ytm-appbar">
      <a class="ytm-logo" data-nav="home">${logo(ctx)}</a>
      <span class="ytm-ab-icons">
        <button class="ytm-ib" type="button">${ctx.newStyle ? I.messages : I.cast}</button>
        <button class="ytm-ib ytm-notif" type="button">${I.bell}${s.notifications ? `<b class="ytm-badge">${esc(s.notifications)}</b>` : ''}</button>
        <button class="ytm-ib" type="button" data-nav="search">${I.search}</button>
      </span>
    </div>`;
  }

  function topTabs(ctx) {
    const active = ctx.s.page === 'subscriptions' ? 1 : 0;
    return `<div class="ytm-tabs">${ctx.s.mobileTabs.map((t, i) => `<button type="button" class="ytm-tab${i === active ? ' active' : ''}"${i === 0 ? ' data-nav="home"' : i === 1 ? ' data-nav="subscriptions"' : ''}>${esc(t)}</button>`).join('')}</div>`;
  }

  function chips(ctx, list, active, explore) {
    return `<div class="ytm-chips">${explore ? `<span class="ytm-chip explore">${I.compass}</span>` : ''}${list.map((c, i) => `<button type="button" class="ytm-chip${i === active ? ' active' : ''}" data-chip="${i}">${esc(c)}</button>`).join('')}</div>`;
  }

  function bottomNav(ctx) {
    const p = ctx.s.page;
    if (ctx.newStyle) {
      return `<div class="ytm-nav nw">
        <a data-nav="home" class="${p === 'home' ? 'on' : ''}">${p === 'home' ? I.homeFill : I.home}</a>
        <a>${I.shorts}</a>
        <a class="create">${I.createCircle}</a>
        <a class="me">${R.img(ctx.profile)}</a>
      </div>`;
    }
    return `<div class="ytm-nav classic">
      <a data-nav="home" class="${p === 'home' ? 'on' : ''}">${p === 'home' ? I.homeFill : I.home}<span>Início</span></a>
      <a>${I.shorts}<span>Shorts</span></a>
      <a class="create">${I.createCircle}</a>
      <a data-nav="subscriptions" class="${p === 'subscriptions' ? 'on' : ''}">${p === 'subscriptions' ? I.subsFill : I.subs}<span>Inscrições</span></a>
      <a class="me">${R.img(ctx.profile)}<span>Você</span></a>
    </div>`;
  }

  // ------------------------------------------------------------------ cartões
  function card(ctx, v) {
    const ch = ctx.ch(v.channelId);
    const live = v.kind === 'live';
    if (!ctx.newStyle) {
      return `<div class="ytm-ccard${R.sel(ctx, v)}" data-vid="${v.id}">
        <div class="ytm-cthumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
        <div class="ytm-cinfo">
          <a data-cnav="${ch.id}">${R.avatar(ch, 36, live)}</a>
          <div class="ytm-cmeta">
            <h3 class="ytm-ctitle">${esc(v.title)}</h3>
            <p class="ytm-csub">${esc(ch.name)}${R.badge(ch)}<span class="sep">·</span>${meta(v, ctx)}</p>
          </div>
          <button class="ytm-more" type="button">${I.moreVert}</button>
        </div>
      </div>`;
    }
    return `<div class="ytm-card${R.sel(ctx, v)}" data-vid="${v.id}"${R.tint(v, ctx)}>
      <div class="ytm-thumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytm-body">
        <h3 class="ytm-title">${esc(v.title)}</h3>
        <div class="ytm-row">
          <a class="ytm-row-av" data-cnav="${ch.id}">${R.avatar(ch, 32, live)}</a>
          <div class="ytm-row-meta">
            <div class="ytm-handle">${esc(ch.handle || ch.name)}</div>
            <div class="ytm-vline">${meta(v, ctx)}</div>
          </div>
          <div class="ytm-actions"><span>${I.like}</span><span>${I.comment}</span><span>${I.bookmark}</span><span>${I.moreHoriz}</span></div>
        </div>
      </div>
    </div>`;
  }

  function shortsShelf(ctx, list) {
    const items = list.slice(0, 10);
    if (!items.length) return '';
    return `<div class="ytm-shelf">
      <div class="ytm-shelf-head"><span class="ytm-shelf-logo">${I.shortsLogo}</span><h2>Shorts</h2></div>
      <div class="ytm-shorts">${items.map(v => `<div class="ytm-short yt-thumb${R.sel(ctx, v)}" data-vid="${v.id}">${R.thumbImg(v)}<span class="ytm-short-more">${I.moreVert}</span><div class="ytm-short-ov"><h3>${esc(v.title)}</h3><p>${esc(U.fmtViews(v.views))}</p></div></div>`).join('')}</div>
    </div>`;
  }

  function feedList(ctx, items, shorts) {
    const after = ctx.s.showShorts && shorts.length ? Math.max(0, ctx.s.shortsAfterRow | 0) : -1;
    let html = '';
    items.forEach((v, i) => {
      if (i === after) html += shortsShelf(ctx, shorts);
      html += card(ctx, v);
    });
    if (after >= 0 && after >= items.length) html += shortsShelf(ctx, shorts);
    if (!items.length && after < 0) html += R.empty('Nenhum vídeo ainda', 'Adicione vídeos pelo painel.');
    return `<div class="ytm-feed">${html}</div>`;
  }

  function homeFeed(ctx) { return feedList(ctx, ctx.longs, ctx.shorts); }

  function subsFeed(ctx) {
    const chans = ctx.st.channels;
    let html = `<div class="ytm-subs"><div class="ytm-subs-row">${chans.map(c => `<div class="ytm-sub" data-cnav="${c.id}"><span class="ytm-sub-av">${R.img(c.avatar)}${c.hasNew ? '<i></i>' : ''}</span><span class="ytm-sub-name">${esc(c.name)}</span></div>`).join('')}</div><span class="ytm-subs-all">Todos</span></div>`;
    if (!ctx.newStyle) html += chips(ctx, ['Tudo', 'Hoje', 'Vídeos', 'Shorts', 'Ao vivo', 'Posts', 'Continuar assistindo', 'Não assistidos'], 0);
    return html + feedList(ctx, R.byDate(ctx.longs), R.byDate(ctx.shorts));
  }

  // ------------------------------------------------------------------ canal
  function subButton(ctx, cls) {
    return ctx.s.subscribed
      ? `<button class="ytm-subbed ${cls || ''}" type="button">${I.bell}<span>Inscrito</span>${I.chevronDown}</button>`
      : `<button class="ytm-subbtn ${cls || ''}" type="button">Inscrever-se</button>`;
  }

  function listItem(ctx, v) {
    return `<div class="ytm-li${R.sel(ctx, v)}" data-vid="${v.id}">
      <div class="ytm-li-thumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div>
      <div class="ytm-li-info"><h3>${esc(v.title)}</h3><p>${meta(v, ctx)}</p></div>
      <button class="ytm-more" type="button">${I.moreVert}</button>
    </div>`;
  }

  function channelPage(ctx) {
    const ch = ctx.channelPage;
    if (!ch) return R.empty('Nenhum canal', '');
    const tab = ctx.s.channelTab;
    const vids = ctx.longs.filter(v => v.channelId === ch.id);
    const shorts = R.byDate(ctx.shorts.filter(v => v.channelId === ch.id));
    const desc = R.firstLine(ch.description);
    let content;
    if (tab === 'videos') {
      const sorted = ctx.s.channelSort === 'popular' ? vids.slice().sort((a, b) => b.views - a.views) : ctx.s.channelSort === 'oldest' ? R.byDate(vids).reverse() : R.byDate(vids);
      content = sortChips(ctx) + (sorted.map(v => listItem(ctx, v)).join('') || R.empty('Nenhum vídeo', ''));
    } else if (tab === 'shorts') {
      content = `<div class="ytm-chshorts">${shorts.map(v => `<div class="ytm-chshort yt-thumb${R.sel(ctx, v)}" data-vid="${v.id}">${R.thumbImg(v)}<span class="ytm-short-more">${I.moreVert}</span><div class="ytm-short-ov"><h3>${esc(v.title)}</h3><p>${esc(U.fmtViews(v.views))}</p></div></div>`).join('')}</div>` || '';
      if (!shorts.length) content = R.empty('Nenhum Short', '');
    } else {
      const byDate = R.byDate(vids);
      content = '';
      if (byDate[0]) content += `<div class="ytm-ch-featured">${card(Object.assign({}, ctx), byDate[0])}</div>`;
      if (byDate.length > 1) content += `<div class="ytm-hshelf"><h2 data-ctab="videos">Vídeos ${I.chevronRight}</h2><div class="ytm-hrow">${byDate.slice(1, 12).map(v => `<div class="ytm-hcard${R.sel(ctx, v)}" data-vid="${v.id}"><div class="ytm-hthumb yt-thumb">${R.thumbImg(v)}${R.timeBadge(v)}${R.progress(v)}</div><div class="ytm-hinfo"><h3>${esc(v.title)}</h3><p>${meta(v, ctx)}</p></div><span class="ytm-hmore">${I.moreVert}</span></div>`).join('')}</div></div>`;
      if (shorts.length) content += shortsShelf(ctx, shorts);
      if (!content) content = R.empty('Este canal ainda não tem vídeos', '');
    }
    return `<div class="ytm-appbar ch">
        <button class="ytm-ib" type="button" data-nav="home">${I.back}</button>
        <span class="ytm-ab-title"></span>
        <span class="ytm-ab-icons"><button class="ytm-ib" type="button">${I.cast}</button><button class="ytm-ib" type="button" data-nav="search">${I.search}</button><button class="ytm-ib" type="button">${I.moreVert}</button></span>
      </div>
      ${ch.banner ? `<div class="ytm-ch-banner">${R.img(ch.banner)}</div>` : ''}
      <div class="ytm-ch-head">
        <div class="ytm-ch-av">${R.img(ch.avatar)}</div>
        <div class="ytm-ch-info">
          <h1>${esc(ch.name)}${R.badge(ch, 'lg')}</h1>
          <p><b>${esc(ch.handle)}</b></p>
          <p>${esc(U.fmtSubs(ch.subscribers))} • ${esc(U.fmtVideoCount(ch.videoCount))}</p>
        </div>
      </div>
      ${desc ? `<div class="ytm-ch-desc"><span>${esc(desc)}</span><b>...mais</b></div>` : ''}
      ${ch.link ? `<div class="ytm-ch-links">${I.link}<a>${esc(ch.link)}</a>${ch.moreLinks > 0 ? `<b>e mais ${ch.moreLinks} link${ch.moreLinks > 1 ? 's' : ''}</b>` : ''}</div>` : ''}
      <div class="ytm-ch-btns">${subButton(ctx, 'wide')}</div>
      <div class="ytm-ch-tabs">${[['home', 'Início'], ['videos', 'Vídeos'], ['shorts', 'Shorts'], ['live', 'Ao vivo'], ['playlists', 'Playlists'], ['posts', 'Posts']].map(([k, l]) => `<button type="button" class="ytm-ch-tab${tab === k ? ' active' : ''}"${['home', 'videos', 'shorts'].includes(k) ? ` data-ctab="${k}"` : ''}>${l}</button>`).join('')}</div>
      <div class="ytm-ch-content">${content}</div>`;
  }

  function sortChips(ctx) {
    const cur = ctx.s.channelSort;
    return `<div class="ytm-chips static">${[['recent', 'Mais recentes'], ['popular', 'Em alta'], ['oldest', 'Mais antigos']].map(([k, l]) => `<button type="button" class="ytm-chip${cur === k ? ' active' : ''}" data-csort="${k}">${l}</button>`).join('')}</div>`;
  }

  // ------------------------------------------------------------------ assistindo
  function watchPage(ctx) {
    const v = ctx.watch;
    if (!v) return appBar(ctx) + R.empty('Nenhum vídeo', '');
    const ch = ctx.ch(v.channelId);
    const rec = ctx.longs.filter(x => x.id !== v.id);
    const likes = v.likes || Math.max(0, Math.round(v.views * 0.045));
    const comments = v.comments || Math.max(0, Math.round(v.views * 0.004));
    const wmeta = v.kind === 'live' ? `${U.fmtCount(v.liveViewers, 2)} assistindo agora` : v.kind === 'premiere' ? `Estreia em ${U.fmtPremiere(v.premiereAt)}` : `${U.fmtViews(v.views)}  ${U.fmtAgo(v.publishedAt)}`;
    return `<div class="ytm-player yt-thumb${R.sel(ctx, v)}" data-vid="${v.id}">
        ${R.thumbImg(v)}
        <div class="ytm-player-ui"><span class="ytm-pl-top">${I.chevronDown}<span class="grow"></span>${I.cast}${I.cc}${I.settings}</span><span class="ytm-pl-play">${I.play}</span><span class="ytm-pl-bottom"><span>${v.kind === 'live' ? '● AO VIVO' : `0:00 / ${U.fmtDuration(v.duration)}`}</span>${I.fullscreen}</span></div>
        <div class="ytm-player-prog"><i></i></div>
      </div>
      <div class="ytm-w">
        <h1 class="ytm-w-title">${esc(v.title)}</h1>
        <p class="ytm-w-meta">${esc(wmeta)} <b>...mais</b></p>
        <div class="ytm-w-ch">
          <a data-cnav="${ch.id}">${R.avatar(ch, 32, v.kind === 'live')}</a>
          <b class="ytm-w-chname" data-cnav="${ch.id}">${esc(ch.name)}</b>${R.badge(ch)}
          <span class="ytm-w-subs">${esc(U.fmtCount(ch.subscribers, 3))}</span>
          <span class="grow"></span>
          ${subButton(ctx, 'sm')}
        </div>
        <div class="ytm-w-actions">
          <span class="ytm-pill seg"><span>${I.like}${esc(U.fmtCount(likes, 2))}</span><i></i><span>${I.dislike}</span></span>
          <span class="ytm-pill">${I.share}Compartilhar</span>
          <span class="ytm-pill">${I.remix}Remix</span>
          <span class="ytm-pill">${I.download}Baixar</span>
          <span class="ytm-pill">${I.save}Salvar</span>
        </div>
        <div class="ytm-w-comments"><div class="ytm-w-chead"><b>Comentários</b><span>${esc(U.fmtCount(comments, 2))}</span></div><div class="ytm-w-cbody">${R.avatar({ avatar: ctx.profile }, 24)}<span>Adicione um comentário...</span></div></div>
      </div>
      ${feedList(Object.assign({}, ctx, { s: Object.assign({}, ctx.s, { showShorts: false }) }), rec, [])}`;
  }

  // ------------------------------------------------------------------ pesquisa
  function searchPage(ctx) {
    const res = R.search(ctx);
    let html = `<div class="ytm-searchbar">
        <button class="ytm-ib" type="button" data-nav="home">${I.back}</button>
        <form class="ytm-search-in" data-search><input type="text" name="q" value="${esc(ctx.s.searchQuery)}" placeholder="Pesquisar no YouTube" autocomplete="off" spellcheck="false"></form>
        <button class="ytm-ib ytm-mic" type="button">${I.mic}</button>
      </div>
      ${chips(ctx, ['Tudo', 'Shorts', 'Vídeos', 'Não assistidos', 'Assistidos', 'Gravados', 'Ao vivo'], 0)}`;
    if (res.channel) {
      const ch = res.channel;
      html += `<div class="ytm-sr-channel" data-cnav="${ch.id}">
        <div class="ytm-sr-chav">${R.img(ch.avatar)}</div>
        <div class="ytm-sr-chinfo"><h3>${esc(ch.name)}${R.badge(ch)}</h3><p>${esc(ch.handle)}</p><p>${esc(U.fmtSubs(ch.subscribers))}</p></div>
        ${subButton(ctx, 'sm')}
      </div>`;
    }
    html += feedList(Object.assign({}, ctx, { s: Object.assign({}, ctx.s, { shortsAfterRow: 2 }) }), res.videos, res.shorts);
    return html;
  }

  window.YTMobile = M;
})();
