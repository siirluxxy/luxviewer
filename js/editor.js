/* LuxViewer — painel de edição. */
(function () {
  'use strict';
  const esc = U.esc;

  const E = {
    tab: 'channels',
    search: { q: '', loading: false, results: null, error: '' },
    importing: null,
    openChannel: null,
    vfilter: 'all',
  };
  let root, bodyEl;

  E.init = function (el) {
    root = el;
    bind();
    E.render();
  };

  E.render = function () {
    const prevTab = root.dataset.tab;
    const scroll = bodyEl ? bodyEl.scrollTop : 0;
    root.dataset.tab = E.tab + (E.tab === 'videos' && Store.selectedId ? ':' + Store.selectedId : '');
    root.innerHTML = `
      <nav class="pn-tabs">
        ${tabBtn('channels', 'Canais', I.uiUser)}
        ${tabBtn('videos', 'Vídeos', I.uiVideo)}
        ${tabBtn('layout', 'Layout', I.uiLayout)}
        ${tabBtn('project', 'Projeto', I.uiFolder)}
      </nav>
      <div class="pn-body">${body()}</div>`;
    bodyEl = root.querySelector('.pn-body');
    if (prevTab === root.dataset.tab) bodyEl.scrollTop = scroll;
  };

  E.openVideo = function (id) {
    Store.selectedId = id;
    E.tab = 'videos';
    E.render();
  };

  function tabBtn(id, label, icon) {
    return `<button type="button" class="pn-tab${E.tab === id ? ' on' : ''}" data-act="tab" data-tab="${id}">${icon}<span>${label}</span></button>`;
  }

  function body() {
    if (E.tab === 'videos') return Store.selectedId && Store.video(Store.selectedId) ? videoEditor(Store.video(Store.selectedId)) : videosTab();
    if (E.tab === 'layout') return layoutTab();
    if (E.tab === 'project') return projectTab();
    return channelsTab();
  }

  // =================================================================== CANAIS
  function channelsTab() {
    const st = Store.state;
    const main = Store.main();
    const others = st.channels.filter(c => c.id !== main.id);
    return `
      <section class="card">
        <h3>${I.uiSearch} Buscar canal no YouTube</h3>
        <form class="search-row" data-form="search">
          <input class="inp" name="q" value="${esc(E.search.q)}" placeholder="Nome, @handle ou link do canal" autocomplete="off">
          <button class="btn primary" type="submit">Buscar</button>
        </form>
        ${API.hasKey() ? '<p class="hint">Dica: colar o <b>@handle</b> ou o <b>link do canal</b> é mais rápido e gasta menos cota que pesquisar pelo nome.</p>'
          : `<div class="note warn">Para buscar canais é preciso uma chave grátis da API do YouTube. <a data-act="tab" data-tab="project">Configurar chave</a><br>Sem chave, você pode editar tudo manualmente aqui embaixo.</div>`}
        ${searchResults()}
      </section>

      <section class="card">
        <h3>${I.uiStar} Meu canal <small>(o canal que vai receber o vídeo)</small></h3>
        ${st.isDemo ? `<div class="note info" style="margin:0 0 12px">Isto é um <b>exemplo</b>. Busque seu canal acima e clique em <b>“É o meu canal”</b> — o exemplo some e entram seus dados reais.<br><span class="hint">Sem chave da API? <a data-act="clear-demo">Limpar o exemplo</a> e preencha seu canal à mão (os vídeos que você criou ficam).</span></div>` : ''}
        ${channelForm(main, true)}
      </section>

      <section class="card">
        <h3>Outros canais no feed <span class="grow"></span><small>${others.length}</small></h3>
        <p class="hint" style="margin:-4px 0 10px">Eles aparecem misturados no Início, nas Inscrições e no menu lateral, deixando a prévia mais realista. Busque e clique em <b>“+ Feed”</b>.</p>
        <div class="ch-list">${others.map(c => otherChannel(c)).join('') || '<div class="v-empty">Nenhum outro canal ainda.</div>'}</div>
        <div class="btns" style="margin-top:10px"><button type="button" class="btn sm" data-act="ch-new">${I.uiPlus} Criar canal manualmente</button></div>
      </section>`;
  }

  function searchResults() {
    const s = E.search;
    if (s.loading) return '<div class="loading"><span class="spinner"></span> Buscando…</div>';
    if (s.error) return `<div class="note err">${esc(s.error)}</div>`;
    if (!s.results) return '';
    if (!s.results.length) return '<div class="note warn">Nenhum canal encontrado. Tente o @handle ou o link do canal.</div>';
    const known = new Set(Store.state.channels.map(c => c.ytId).filter(Boolean));
    return `<div class="results">${s.results.map(r => {
      const busy = E.importing === r.ytId;
      const has = known.has(r.ytId);
      return `<div class="result">
        <img src="${esc(r.avatar)}" alt="" referrerpolicy="no-referrer">
        <div class="result-txt"><b>${esc(r.name)}</b><small>${esc([r.handle, U.fmtSubs(r.subscribers), U.fmtVideoCount(r.videoCount)].filter(Boolean).join(' · '))}</small></div>
        <div class="result-act">
          ${busy ? '<span class="loading" style="padding:0"><span class="spinner"></span></span>' : `
          <button type="button" class="btn sm primary" data-act="import" data-yt="${esc(r.ytId)}" data-main="1">${has ? 'Atualizar' : 'É o meu canal'}</button>
          <button type="button" class="btn sm" data-act="import" data-yt="${esc(r.ytId)}" data-main="0">+ Feed</button>`}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function channelForm(c, isMain) {
    const id = c.id;
    const b = (k, extra) => `data-bind="c:${k}" data-id="${id}"${extra || ''}`;
    return `
      <div class="ch-top">
        <label class="avatar-up" title="Trocar foto">
          <img src="${esc(Store.imgSrc(c.avatar))}" alt="" referrerpolicy="no-referrer">
          <span>Trocar<br>foto</span>
          <input type="file" accept="image/*" data-upload="avatar" data-id="${id}">
        </label>
        <div class="grow">
          <label class="f"><span>Nome do canal</span><input type="text" ${b('name')} value="${esc(c.name)}"></label>
          <label class="f" style="margin-bottom:0"><span>@handle</span><input type="text" ${b('handle')} value="${esc(c.handle)}"></label>
        </div>
      </div>
      <div class="row2" style="margin-top:10px">
        <label class="f"><span>Inscritos</span><input type="text" ${b('subscribers', ' data-type="count"')} value="${esc(U.fmtInt(c.subscribers))}" title="Pode digitar 128 mil, 1,2 mi..."></label>
        <label class="f"><span>Nº de vídeos</span><input type="text" ${b('videoCount', ' data-type="count"')} value="${esc(U.fmtInt(c.videoCount))}"></label>
      </div>
      <label class="f"><span>Selo ao lado do nome</span>
        <select ${b('badge')}>
          <option value="none"${c.badge === 'none' ? ' selected' : ''}>Nenhum</option>
          <option value="verified"${c.badge === 'verified' ? ' selected' : ''}>Verificado ✓</option>
          <option value="music"${c.badge === 'music' ? ' selected' : ''}>Canal oficial do artista ♪</option>
        </select>
      </label>
      ${isMain ? `
      <div class="f"><span>Banner <em>aparece na página do canal</em></span>
        <label class="banner-up">
          ${c.banner ? `<img src="${esc(Store.imgSrc(c.banner))}" alt="" referrerpolicy="no-referrer"><span>Trocar banner</span>` : '<div class="empty">+ Enviar banner</div>'}
          <input type="file" accept="image/*" data-upload="banner" data-id="${id}">
        </label>
        ${c.banner ? `<div class="btns" style="margin-top:6px"><button type="button" class="btn sm ghost danger" data-act="banner-del" data-id="${id}">${I.uiTrash} Remover banner</button></div>` : ''}
      </div>
      <label class="f"><span>Descrição</span><textarea rows="2" ${b('description')}>${esc(c.description)}</textarea></label>
      <div class="row2">
        <label class="f"><span>Link (texto)</span><input type="text" ${b('link')} value="${esc(c.link)}" placeholder="Spotify"></label>
        <label class="f"><span>"e mais N links"</span><input type="number" min="0" max="20" ${b('moreLinks', ' data-type="int"')} value="${esc(c.moreLinks)}"></label>
      </div>` : ''}
      <label class="chk"><input type="checkbox" ${b('hasNew')}${c.hasNew ? ' checked' : ''}> Bolinha azul de “novidade” (Inscrições)</label>
      ${isMain ? `<div class="btns"><button type="button" class="btn sm" data-act="go" data-page="channel" data-id="${id}">Ver página do canal</button></div>` : ''}`;
  }

  function otherChannel(c) {
    const open = E.openChannel === c.id;
    const n = Store.state.videos.filter(v => v.channelId === c.id).length;
    return `<div class="ch-item">
      <div class="ch-item-h">
        <img src="${esc(Store.imgSrc(c.avatar))}" alt="" referrerpolicy="no-referrer">
        <div class="txt" data-act="ch-toggle" data-id="${c.id}"><b>${esc(c.name)}</b><small>${n} vídeo${n === 1 ? '' : 's'} · ${esc(U.fmtSubs(c.subscribers))}</small></div>
        <button type="button" class="icon-btn" title="Editar" data-act="ch-toggle" data-id="${c.id}">${I.uiEdit}</button>
        <button type="button" class="icon-btn" title="Tornar este o meu canal" data-act="ch-main" data-id="${c.id}">${I.uiStar}</button>
        <button type="button" class="icon-btn danger" title="Remover canal e vídeos" data-act="ch-del" data-id="${c.id}">${I.uiTrash}</button>
      </div>
      ${open ? `<div class="ch-item-body">${channelForm(c, false)}</div>` : ''}
    </div>`;
  }

  // =================================================================== VÍDEOS
  function videosTab() {
    const st = Store.state;
    const main = Store.main();
    let list = st.videos;
    if (E.vfilter === 'mine') list = list.filter(v => v.channelId === main.id);
    else if (E.vfilter === 'shorts') list = list.filter(v => v.kind === 'short');
    else if (E.vfilter === 'long') list = list.filter(v => v.kind !== 'short');
    return `
      <div class="v-toolbar">
        <button type="button" class="btn primary" data-act="v-new" data-kind="video">${I.uiPlus} Novo vídeo</button>
        <button type="button" class="btn" data-act="v-new" data-kind="short">${I.uiPlus} Novo Short</button>
      </div>
      <p class="hint" style="margin:0 0 10px">Clique num vídeo para editar (ou clique direto nele na prévia). <b>Arraste</b> para mudar a ordem no Início. Dica: solte uma imagem em cima de uma thumb na prévia para trocá-la.</p>
      <div class="pills v-filters">
        ${[['all', 'Todos'], ['mine', 'Meu canal'], ['long', 'Vídeos'], ['shorts', 'Shorts']].map(([k, l]) => `<button type="button" class="${E.vfilter === k ? 'on' : ''}" data-act="vfilter" data-f="${k}">${l}</button>`).join('')}
      </div>
      <div class="v-list" data-vlist>${list.map(v => videoItem(v)).join('') || '<div class="v-empty">Nenhum vídeo aqui ainda.</div>'}</div>
      ${st.videos.length > 1 ? `<div class="btns grid2" style="margin-top:12px">
        <button type="button" class="btn sm" data-act="v-sort">${I.uiClock} Ordenar por data</button>
        <button type="button" class="btn sm" data-act="v-shuffle">${I.uiShuffle} Embaralhar feed</button>
      </div>` : ''}
      <section class="card" style="margin-top:14px">
        <h3>${I.link} Adicionar vídeo pelo link</h3>
        <form class="search-row" data-form="vlink">
          <input class="inp" name="url" placeholder="https://youtu.be/…" autocomplete="off">
          <button class="btn" type="submit">Adicionar</button>
        </form>
        <p class="hint">${API.hasKey() ? 'Puxa título, thumb, duração e visualizações de qualquer vídeo.' : 'Sem chave da API: puxa só a thumbnail (o resto você edita).'}</p>
      </section>`;
  }

  function videoItem(v) {
    const ch = Store.channel(v.channelId);
    const kindTag = v.kind === 'short' ? '<span class="tag gray">Short</span>' : v.kind === 'live' ? '<span class="tag red">Ao vivo</span>' : v.kind === 'premiere' ? '<span class="tag">Estreia</span>' : '';
    const meta = v.kind === 'live' ? `${U.fmtCount(v.liveViewers)} assistindo` : v.kind === 'premiere' ? U.fmtPremiere(v.premiereAt) : `${U.fmtCount(v.views)} · ${U.fmtAgo(v.publishedAt, true)}`;
    return `<div class="v-item${Store.selectedId === v.id ? ' on' : ''}" draggable="true" data-act="v-open" data-id="${v.id}">
      <span class="v-drag" title="Arraste para reordenar">${I.uiDrag}</span>
      <div class="v-thumb${v.kind === 'short' ? ' vert' : ''}">${v.thumb ? `<img src="${esc(Store.imgSrc(v.thumb))}" alt="" referrerpolicy="no-referrer"${v.thumbFb ? ` data-fb="${esc(v.thumbFb)}"` : ''}>` : ''}</div>
      <div class="v-txt"><b>${esc(v.title || '(sem título)')}</b><small>${esc(ch ? ch.name : '')} · ${esc(meta)}</small></div>
      ${kindTag}
    </div>`;
  }

  function videoEditor(v) {
    const st = Store.state;
    const id = v.id;
    const b = (k, extra) => `data-bind="v:${k}" data-id="${id}"${extra || ''}`;
    const [agoN, agoU] = U.agoForEditor(v.publishedAt);
    const short = v.kind === 'short';
    const len = (v.title || '').length;
    return `
      <div class="ed-head">
        <button type="button" class="btn sm" data-act="v-back">${I.chevronLeft} Voltar</button>
        <b>Editar ${short ? 'Short' : 'vídeo'}</b>
        <button type="button" class="icon-btn danger" title="Excluir" data-act="v-del" data-id="${id}">${I.uiTrash}</button>
      </div>

      <label class="thumb-up${short ? ' vert' : ''}" data-dropthumb="${id}">
        ${v.thumb ? `<img src="${esc(Store.imgSrc(v.thumb))}" alt="" referrerpolicy="no-referrer"${v.thumbFb ? ` data-fb="${esc(v.thumbFb)}"` : ''}><span class="thumb-hover">Clique para trocar a thumbnail</span>`
          : `<div class="empty">${I.uiImage}<span>Clique, arraste ou cole (Ctrl+V)<br>a sua thumbnail aqui</span></div>`}
        <input type="file" accept="image/*" data-upload="thumb" data-id="${id}">
      </label>
      <div class="thumb-tools">
        <label class="btn sm file-btn">${I.uiUpload} Enviar imagem<input type="file" accept="image/*" data-upload="thumb" data-id="${id}"></label>
        <button type="button" class="btn sm" data-act="thumb-url" data-id="${id}">${I.link} Usar link</button>
      </div>

      <label class="f"><span>Título <em class="${len > 100 ? 'over' : ''}" data-count="${id}">${len}/100</em></span>
        <textarea class="title" rows="2" ${b('title')} data-counter="1">${esc(v.title)}</textarea>
      </label>

      <div class="row2">
        <label class="f"><span>Canal</span>
          <select ${b('channelId', ' data-rerender="1"')}>${st.channels.map(c => `<option value="${c.id}"${c.id === v.channelId ? ' selected' : ''}>${esc(c.name)}${c.id === st.mainChannelId ? ' (meu)' : ''}</option>`).join('')}</select>
        </label>
        <label class="f"><span>Tipo</span>
          <select ${b('kind', ' data-rerender="1"')}>
            <option value="video"${v.kind === 'video' ? ' selected' : ''}>Vídeo</option>
            <option value="short"${v.kind === 'short' ? ' selected' : ''}>Short</option>
            <option value="live"${v.kind === 'live' ? ' selected' : ''}>Ao vivo agora</option>
            <option value="premiere"${v.kind === 'premiere' ? ' selected' : ''}>Estreia agendada</option>
          </select>
        </label>
      </div>

      ${v.kind === 'live' ? `
        <label class="f"><span>Pessoas assistindo agora</span><input type="text" ${b('liveViewers', ' data-type="count"')} value="${esc(U.fmtInt(v.liveViewers))}"></label>`
      : v.kind === 'premiere' ? `
        <div class="row2">
          <label class="f"><span>Data e hora da estreia</span><input type="datetime-local" ${b('premiereAt', ' data-type="datetime"')} value="${esc(U.toLocalInput(v.premiereAt))}"></label>
          <label class="f"><span>Pessoas aguardando</span><input type="text" ${b('waiting', ' data-type="count"')} value="${esc(U.fmtInt(v.waiting))}"></label>
        </div>`
      : `
        <div class="row2">
          <label class="f"><span>Visualizações</span><input type="text" ${b('views', ' data-type="count"')} value="${esc(U.fmtInt(v.views))}" title="Pode digitar 15 mil, 1,7 mi..."></label>
          ${short ? '<div></div>' : `<label class="f"><span>Duração</span><input type="text" ${b('duration', ' data-type="duration"')} value="${esc(U.fmtDuration(v.duration))}" placeholder="3:42"></label>`}
        </div>
        <div class="f"><span>Publicado há</span>
          <div class="ago">
            <input type="number" class="inp" min="1" max="999" value="${agoN}" data-ago="n" data-id="${id}">
            <select class="inp" data-ago="u" data-id="${id}">${Object.keys(U.UNIT_LABEL).map(u => `<option value="${u}"${u === agoU ? ' selected' : ''}>${U.UNIT_LABEL[u]}</option>`).join('')}</select>
          </div>
        </div>
        ${short ? '' : `
        <label class="chk"><input type="checkbox" ${b('music')}${v.music ? ' checked' : ''}> Notinha de música ♪ na duração (vídeos de música)</label>
        <label class="chk"><input type="checkbox" ${b('wasLive')}${v.wasLive ? ' checked' : ''}> Foi uma live (“Transmitido há…”, no estilo clássico)</label>
        <div class="f"><span>Barra vermelha de “já assistido” <em data-out="${id}">${v.progress || 0}%</em></span>
          <div class="range"><input type="range" min="0" max="100" step="5" ${b('progress', ' data-type="int"')} value="${v.progress || 0}"></div>
        </div>`}`}

      <details class="more">
        <summary>Mais detalhes (descrição, curtidas, comentários)</summary>
        <label class="f" style="margin-top:6px"><span>Descrição <em>aparece na pesquisa e na página do vídeo</em></span><textarea rows="3" ${b('description')}>${esc(v.description)}</textarea></label>
        <div class="row2">
          <label class="f"><span>Curtidas</span><input type="text" ${b('likes', ' data-type="count"')} value="${esc(U.fmtInt(v.likes))}" placeholder="automático"></label>
          <label class="f"><span>Comentários</span><input type="text" ${b('comments', ' data-type="count"')} value="${esc(U.fmtInt(v.comments))}" placeholder="automático"></label>
        </div>
      </details>

      <div class="sub-h">Posição e ações</div>
      <div class="ed-actions">
        <button type="button" class="btn sm" title="Primeiro do feed" data-act="v-move" data-to="top" data-id="${id}">${I.uiTop}</button>
        <button type="button" class="btn sm" title="Subir" data-act="v-move" data-to="up" data-id="${id}">${I.uiUp}</button>
        <button type="button" class="btn sm" title="Descer" data-act="v-move" data-to="down" data-id="${id}">${I.uiDown}</button>
        <button type="button" class="btn sm" title="Duplicar (para comparar versões)" data-act="v-dup" data-id="${id}">${I.uiCopy}</button>
      </div>
      <div class="btns grid2" style="margin-top:8px">
        ${short ? '' : `<button type="button" class="btn sm" data-act="v-watch" data-id="${id}">${I.play} Ver na página do vídeo</button>`}
        <button type="button" class="btn sm" data-act="go" data-page="channel" data-id="${v.channelId}">Ver no canal</button>
      </div>
      <p class="hint" style="margin-top:12px">Dica: use <b>Duplicar</b> para testar duas thumbs ou dois títulos lado a lado.</p>`;
  }

  // =================================================================== LAYOUT
  function pills(key, opts, cur, extra) {
    return `<div class="pills">${opts.map(([v, l]) => `<button type="button" class="${String(cur) === String(v) ? 'on' : ''}" data-act="set" data-key="${key}" data-val="${esc(v)}"${extra || ''}>${l}</button>`).join('')}</div>`;
  }
  function layoutTab() {
    const s = Store.state.settings;
    const sb = (k, extra) => `data-bind="s:${k}"${extra || ''}`;
    return `
      <section class="card">
        <h3>Aparência</h3>
        <div class="f"><span>Estilo da interface</span>${pills('uiStyle', [['new', 'Atual (2026)'], ['classic', 'Clássico']], s.uiStyle)}</div>
        <p class="hint" style="margin:-4px 0 10px">“Atual” é o layout dos seus prints (▷ visualizações, cartões com botões no celular). “Clássico” é o layout antigo.</p>
        <div class="f"><span>Tema</span>${pills('theme', [['dark', 'Escuro'], ['light', 'Claro']], s.theme, ' data-tb="1"')}</div>
        <label class="chk"><input type="checkbox" ${sb('premium')}${s.premium ? ' checked' : ''}> Logo do YouTube Premium</label>
        <div class="row2">
          <label class="f"><span>País no logo</span><input type="text" maxlength="3" ${sb('country')} value="${esc(s.country)}" placeholder="BR"></label>
          <label class="f"><span>Notificações</span><input type="text" maxlength="4" ${sb('notifications')} value="${esc(s.notifications)}" placeholder="9+"></label>
        </div>
        <div class="f"><span>Sua foto de perfil (canto da tela)</span>
          <div class="ch-top" style="align-items:center">
            <label class="avatar-up" style="width:48px;height:48px" title="Trocar"><img src="${esc(Store.imgSrc(s.profileAvatar || Store.main().avatar))}" alt="" referrerpolicy="no-referrer"><span>Trocar</span><input type="file" accept="image/*" data-upload="profile"></label>
            <div class="grow hint" style="margin:0">${s.profileAvatar ? '<button type="button" class="btn sm" data-act="profile-reset">Usar a foto do meu canal</button>' : 'Usando a foto do “meu canal”. Clique para trocar.'}</div>
          </div>
        </div>
      </section>

      <section class="card">
        <h3>${I.uiDesktop} PC</h3>
        <label class="f"><span>Largura da tela</span>
          <select ${sb('desktopWidth', ' data-type="int"')}>${[[1280, '1280 px (notebook pequeno)'], [1366, '1366 px (notebook)'], [1536, '1536 px (notebook 125%)'], [1920, '1920 px (Full HD)'], [2560, '2560 px (2K)']].map(([v, l]) => `<option value="${v}"${s.desktopWidth === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
        </label>
        <div class="f"><span>Vídeos por linha (Início/Inscrições)</span>${pills('columns', [[0, 'Auto'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], s.columns)}</div>
        <div class="f"><span>Zoom da prévia</span>${pills('desktopZoom', [['fit', 'Caber na tela'], ['100', 'Tamanho real']], s.desktopZoom)}</div>
        <label class="f"><span>Chips do topo (um por linha)</span><textarea rows="4" ${sb('chips', ' data-type="lines"')}>${esc(s.chips.join('\n'))}</textarea></label>
      </section>

      <section class="card">
        <h3>${I.uiPhone} Celular</h3>
        <label class="f"><span>Tamanho da tela</span>
          <select data-act-change="phone">${[['360x780', '360 × 780 (Android compacto)'], ['390x844', '390 × 844 (iPhone)'], ['412x915', '412 × 915 (Android)'], ['430x932', '430 × 932 (iPhone Pro Max)']].map(([v, l]) => `<option value="${v}"${(s.phoneWidth + 'x' + s.phoneHeight) === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
        </label>
        <div class="f"><span>Fonte do app</span>${pills('mobileFont', [['roboto', 'Padrão (Roboto)'], ['serif', 'Serifada']], s.mobileFont)}</div>
        <p class="hint" style="margin:-4px 0 10px">Alguns celulares (ex.: Xiaomi com fonte trocada) mostram o YouTube com letra serifada. Escolha a que parece com o seu.</p>
        <label class="chk"><input type="checkbox" ${sb('phoneFrame')}${s.phoneFrame ? ' checked' : ''}> Mostrar moldura do celular</label>
        <label class="chk"><input type="checkbox" ${sb('tint')}${s.tint ? ' checked' : ''}> Cor do cartão puxada da thumb (layout atual)</label>
        <div class="row2">
          <label class="f"><span>Hora no relógio</span><input type="text" maxlength="5" ${sb('statusTime')} value="${esc(s.statusTime)}" placeholder="${U.nowHHMM()} (agora)"></label>
          <div class="f"><span>Bateria <em data-out="battery">${s.battery}%</em></span><div class="range" style="height:36px"><input type="range" min="1" max="100" ${sb('battery', ' data-type="int"')} value="${s.battery}"></div></div>
        </div>
        <label class="f"><span>Abas do topo (uma por linha · a 1ª é o Início e a 2ª é Inscrições)</span><textarea rows="3" ${sb('mobileTabs', ' data-type="lines"')}>${esc(s.mobileTabs.join('\n'))}</textarea></label>
      </section>

      <section class="card">
        <h3>${I.shorts} Shorts</h3>
        <label class="chk"><input type="checkbox" ${sb('showShorts')}${s.showShorts ? ' checked' : ''}> Mostrar a prateleira de Shorts no feed</label>
        <label class="f"><span>Posição da prateleira (depois de quantas linhas no PC / vídeos no celular)</span><input type="number" min="0" max="20" ${sb('shortsAfterRow', ' data-type="int"')} value="${s.shortsAfterRow}"></label>
      </section>

      <section class="card">
        <h3>Página do canal</h3>
        <div class="f"><span>Botão de inscrição</span>${pills('subscribed', [['false', 'Inscrever-se'], ['true', 'Inscrito']], String(s.subscribed))}</div>
        <div class="f"><span>Aba aberta</span>${pills('channelTab', [['home', 'Início'], ['videos', 'Vídeos'], ['shorts', 'Shorts']], s.channelTab)}</div>
      </section>`;
  }

  // =================================================================== PROJETO
  function projectTab() {
    const cfg = API.configKey(), own = API.userKey();
    const status = own ? '<span class="status-dot ok"></span>Usando a sua chave (salva neste navegador)'
      : cfg ? '<span class="status-dot ok"></span>Chave do site configurada (config.js)'
      : '<span class="status-dot warn"></span>Nenhuma chave configurada';
    return `
      <section class="card">
        <h3>${I.uiKey} Chave da API do YouTube</h3>
        <p class="hint" style="margin:0 0 10px">${status}</p>
        <form class="search-row" data-form="apikey">
          <input class="inp" name="key" type="password" placeholder="Cole sua chave (começa com AIza…)" value="${esc(own)}" autocomplete="off" spellcheck="false">
          <button class="btn primary" type="submit">Salvar</button>
        </form>
        ${own ? '<div class="btns" style="margin-top:8px"><button type="button" class="btn sm ghost danger" data-act="key-del">Remover minha chave</button></div>' : ''}
        <details class="more" style="margin-top:8px">
          <summary>Como conseguir uma chave grátis (5 min)</summary>
          <ol class="steps">
            <li>Abra o <b>console.cloud.google.com</b> e entre com sua conta Google.</li>
            <li>Crie um projeto (qualquer nome).</li>
            <li>Vá em <b>APIs e serviços → Biblioteca</b>, procure <b>YouTube Data API v3</b> e clique em <b>Ativar</b>.</li>
            <li>Vá em <b>APIs e serviços → Credenciais → Criar credenciais → Chave de API</b>.</li>
            <li>Copie a chave e cole aqui. Pronto!</li>
          </ol>
          <p class="hint">É grátis (cota de 10.000 unidades/dia). Importar um canal gasta ~5 unidades; pesquisar por nome gasta ~100.</p>
        </details>
      </section>

      <section class="card">
        <h3>${I.uiFolder} Salvar e compartilhar</h3>
        <p class="hint" style="margin:0 0 10px">Tudo é salvo <b>automaticamente neste navegador</b>${Store.persistOk() ? '' : ' <span style="color:#fca5a5">(não está conseguindo salvar — modo anônimo?)</span>'}. Para mandar para alguém ou guardar um backup, exporte o projeto.</p>
        <div class="btns grid2">
          <button type="button" class="btn" data-act="export">${I.uiDownload} Exportar projeto</button>
          <button type="button" class="btn" data-act="import-file">${I.uiUpload} Abrir projeto</button>
        </div>
      </section>

      <section class="card">
        <h3>${I.uiRefresh} Recomeçar</h3>
        <div class="btns grid2">
          <button type="button" class="btn danger" data-act="reset-empty">Começar do zero</button>
          <button type="button" class="btn" data-act="reset-demo">Restaurar exemplo</button>
        </div>
      </section>

      <section class="card">
        <h3>${I.uiHelp} Atalhos e dicas</h3>
        <ul class="shortcuts">
          <li><span>Colar thumbnail no vídeo selecionado</span><span class="kbd">Ctrl + V</span></li>
          <li><span>Trocar thumb arrastando a imagem na prévia</span><span class="kbd">arrastar</span></li>
          <li><span>Selecionar vídeo para editar</span><span class="kbd">clique</span></li>
          <li><span>Abrir a página do vídeo</span><span class="kbd">2 cliques</span></li>
          <li><span>Mostrar/ocultar painel</span><span class="kbd">P</span></li>
          <li><span>Modo apresentação (para print)</span><span class="kbd">F</span></li>
          <li><span>PC / Celular / Ambos</span><span class="kbd">1</span> <span class="kbd">2</span> <span class="kbd">3</span></li>
        </ul>
        <p class="hint">O LuxViewer é só um simulador visual — nada é enviado para o YouTube.</p>
      </section>`;
  }

  // =================================================================== AÇÕES
  function rerender() { E.render(); }

  function readValue(el) {
    if (el.type === 'checkbox') return el.checked;
    const raw = el.value;
    switch (el.dataset.type) {
      case 'int': return parseInt(raw, 10) || 0;
      case 'count': return U.parseCount(raw);
      case 'duration': return U.parseDuration(raw);
      case 'lines': return raw.split(/\n/).map(x => x.trim()).filter(Boolean);
      case 'datetime': { const t = Date.parse(raw); return isNaN(t) ? Date.now() + 3600e3 : t; }
      default: return raw;
    }
  }

  function bindTarget(st, el) {
    const scope = el.dataset.bind.split(':')[0];
    if (scope === 'v') return st.videos.find(v => v.id === el.dataset.id);
    if (scope === 'c') return st.channels.find(c => c.id === el.dataset.id);
    if (scope === 's') return st.settings;
    return null;
  }

  function applyBind(el, isChange) {
    const key = el.dataset.bind.split(':')[1];
    const val = readValue(el);
    if (el.dataset.type === 'lines' && !val.length) return;
    let layout = false;
    Store.update(st => {
      const t = bindTarget(st, el);
      if (!t) return;
      t[key] = val;
      if (key === 'kind' && val === 'short' && t.duration > 180) t.duration = 30;
      if (key === 'desktopWidth' || key === 'phoneFrame') layout = true;
    }, { layout });
    if (el.dataset.counter) {
      const em = root.querySelector(`[data-count="${el.dataset.id}"]`);
      if (em) { em.textContent = el.value.length + '/100'; em.classList.toggle('over', el.value.length > 100); }
    }
    const out = root.querySelector(`[data-out="${key === 'battery' ? 'battery' : el.dataset.id}"]`);
    if (out && el.type === 'range') out.textContent = el.value + '%';
    if (isChange && el.dataset.rerender) rerender();
  }

  function applyAgo(id) {
    const n = root.querySelector(`[data-ago="n"][data-id="${id}"]`);
    const u = root.querySelector(`[data-ago="u"][data-id="${id}"]`);
    if (!n || !u) return;
    const num = Math.max(1, parseInt(n.value, 10) || 1);
    Store.update(st => {
      const v = st.videos.find(x => x.id === id);
      if (v) v.publishedAt = Date.now() - num * U.UNIT_MS[u.value] - 5e3;
    });
  }

  async function handleUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const kind = input.dataset.upload;
    const id = input.dataset.id;
    try {
      if (kind === 'thumb') await E.setThumb(id, file);
      else {
        const data = await U.fileToImage(file, kind === 'banner' ? 'banner' : 'avatar');
        Store.update(st => {
          const ref = Store.addImage(data);
          if (kind === 'profile') st.settings.profileAvatar = ref;
          else { const c = st.channels.find(x => x.id === id); if (c) c[kind] = ref; }
        });
        rerender();
      }
    } catch (e) { App.toast(e.message, 'err'); }
    input.value = '';
  }

  E.setThumb = async function (id, file) {
    const v = Store.video(id);
    if (!v) return;
    const data = await U.fileToImage(file, 'thumb');
    Store.update(st => {
      const x = st.videos.find(y => y.id === id);
      if (!x) return;
      x.thumb = Store.addImage(data);
      x.thumbFb = '';
    });
    if (E.tab === 'videos') rerender();
  };

  E.newVideo = function (kind, extra) {
    const main = Store.main();
    const v = Store.blankVideo(Object.assign({
      channelId: main.id,
      kind,
      title: kind === 'short' ? 'Título do seu Short' : 'Título do seu vídeo novo',
      duration: kind === 'short' ? 30 : 225,
      views: 0,
      publishedAt: Date.now() - 60e3,
      music: kind === 'video',
    }, extra || {}));
    Store.update(st => { st.videos.unshift(v); });
    Store.selectedId = v.id;
    E.tab = 'videos';
    rerender();
    setTimeout(() => {
      const ta = root.querySelector('textarea.title');
      if (ta && !extra) { ta.focus(); ta.select(); }
    }, 30);
    return v;
  };

  function guessBadge(ch) { return ch.subscribers >= 100000 ? 'verified' : 'none'; }

  async function doSearch(q) {
    q = (q || '').trim();
    if (!q) return;
    E.search = { q, loading: true, results: null, error: '' };
    rerender();
    try { E.search.results = await API.findChannels(q); }
    catch (e) { E.search.error = e.message; }
    E.search.loading = false;
    if (E.tab === 'channels') rerender();
  }

  async function importChannel(ytId, asMain) {
    E.importing = ytId;
    rerender();
    try {
      const data = await API.fetchChannel(ytId, asMain ? { maxVideos: 30, maxShorts: 12 } : { maxVideos: 15, maxShorts: 8 });
      let added = 0, wasDemo = false;
      Store.update(st => {
        if (Store.hasDemo()) {
          wasDemo = true;
          // sem "É o meu canal" o canal principal de exemplo fica (sem os vídeos de exemplo)
          Store.clearDemo(!asMain);
        }
        let ch = st.channels.find(c => c.ytId === ytId);
        const recent = data.videos.some(v => Date.now() - v.publishedAt < 3 * 86400e3);
        if (ch) {
          Object.assign(ch, { name: data.channel.name, handle: data.channel.handle, description: data.channel.description, avatar: data.channel.avatar, banner: data.channel.banner || ch.banner, subscribers: data.channel.subscribers, videoCount: data.channel.videoCount });
        } else {
          ch = Store.blankChannel(Object.assign({}, data.channel, { badge: guessBadge(data.channel), hasNew: recent }));
          if (asMain) st.channels.unshift(ch); else st.channels.push(ch);
        }
        if (asMain) {
          const old = st.mainChannelId;
          st.mainChannelId = ch.id;
          // os vídeos de teste que a pessoa criou no canal antigo vão para o canal novo
          if (old && old !== ch.id) st.videos.forEach(v => { if (v.channelId === old && !v.ytId) v.channelId = ch.id; });
        }
        Store.fixOrphans();
        const known = new Set(st.videos.map(v => v.ytId).filter(Boolean));
        const incoming = data.videos.filter(v => !known.has(v.ytId)).map(v => Store.blankVideo(Object.assign({}, v, { channelId: ch.id })));
        added = incoming.length;
        if (!st.videos.length) st.videos = incoming;
        else {
          // mistura no feed (sem tirar o 1º lugar de quem já está lá)
          incoming.slice().reverse().forEach(v => {
            const i = 1 + Math.floor(Math.random() * st.videos.length);
            st.videos.splice(i, 0, v);
          });
        }
      }, { toolbar: true });
      App.toast(`${data.channel.name}: ${added} vídeo${added === 1 ? '' : 's'} importado${added === 1 ? '' : 's'}${wasDemo ? ' (exemplo removido)' : ''}.`, 'ok');
      if (asMain) App.toast('Agora vá em Vídeos → “+ Novo vídeo” para testar sua thumb e título.');
    } catch (e) {
      App.toast(e.message, 'err');
    }
    E.importing = null;
    rerender();
  }

  async function addByLink(url) {
    const p = API.parseInput(url);
    if (!p || p.type !== 'video') { App.toast('Cole um link de vídeo do YouTube (youtube.com/watch?v=… ou youtu.be/…).', 'err'); return; }
    const id = p.value;
    if (API.hasKey()) {
      try {
        const { video, channelYtId } = await API.fetchVideo(id);
        let ch = Store.state.channels.find(c => c.ytId === channelYtId);
        if (!ch) {
          const sums = await API.channelSummaries([channelYtId]);
          const s0 = sums[0];
          ch = Store.blankChannel(s0 ? { ytId: s0.ytId, name: s0.name, handle: s0.handle, avatar: s0.avatar, subscribers: s0.subscribers, videoCount: s0.videoCount, badge: guessBadge(s0) } : { name: 'Canal' });
          Store.state.channels.push(ch);
        }
        const v = Store.blankVideo(Object.assign({}, video, { channelId: ch.id }));
        Store.update(st => { st.videos.unshift(v); });
        Store.selectedId = v.id;
        rerender();
        App.toast('Vídeo adicionado.', 'ok');
      } catch (e) { App.toast(e.message, 'err'); }
    } else {
      E.newVideo('video', { thumb: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', thumbFb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', title: 'Título do vídeo', ytId: id });
      App.toast('Thumb puxada! Edite o título e os outros dados.', 'ok');
    }
  }

  function thumbFromUrl(id) {
    const url = prompt('Cole o link da imagem (ou o link de um vídeo do YouTube para usar a thumb dele):');
    if (!url) return;
    const p = API.parseInput(url);
    let thumb = url.trim(), fb = '';
    if (p && p.type === 'video') { thumb = 'https://i.ytimg.com/vi/' + p.value + '/maxresdefault.jpg'; fb = 'https://i.ytimg.com/vi/' + p.value + '/hqdefault.jpg'; }
    else if (!/^https?:\/\//i.test(thumb) && !/^data:image\//i.test(thumb)) { App.toast('Link inválido.', 'err'); return; }
    Store.update(st => { const v = st.videos.find(x => x.id === id); if (v) { v.thumb = thumb; v.thumbFb = fb; } });
    rerender();
  }

  function onClick(e) {
    const a = e.target.closest('[data-act]');
    if (!a || !root.contains(a)) return;
    const act = a.dataset.act, id = a.dataset.id;
    const st = Store.state;
    switch (act) {
      case 'tab':
        E.tab = a.dataset.tab;
        if (E.tab !== 'videos') Store.selectedId = null;
        rerender(); App.renderPreview();
        break;
      case 'import': importChannel(a.dataset.yt, a.dataset.main === '1'); break;
      case 'ch-toggle': E.openChannel = E.openChannel === id ? null : id; rerender(); break;
      case 'ch-main':
        Store.update(s => { s.mainChannelId = id; s.isDemo = false; }, { toolbar: true });
        App.toast('Esse agora é o “meu canal”.', 'ok'); rerender(); break;
      case 'ch-del': {
        const c = Store.channel(id);
        if (c && confirm(`Remover "${c.name}" e todos os vídeos dele da prévia?`)) { Store.update(() => Store.removeChannel(id)); rerender(); }
        break;
      }
      case 'ch-new': {
        const c = Store.blankChannel({ name: 'Novo canal', handle: '@novocanal', avatar: U.placeholderAvatar('N', '#64748b', '#334155'), subscribers: 10000, videoCount: 20 });
        Store.update(s => s.channels.push(c));
        E.openChannel = c.id; rerender(); break;
      }
      case 'banner-del': Store.update(s => { const c = s.channels.find(x => x.id === id); if (c) c.banner = ''; }); rerender(); break;
      case 'go': {
        Store.update(s => { s.settings.page = a.dataset.page; if (a.dataset.page === 'channel') { s.settings.channelPageId = id === s.mainChannelId ? null : id; } }, { toolbar: true });
        break;
      }
      case 'vfilter': E.vfilter = a.dataset.f; rerender(); break;
      case 'v-new': E.newVideo(a.dataset.kind); break;
      case 'v-open': E.openVideo(id); App.flash(id); break;
      case 'v-back': Store.selectedId = null; rerender(); App.renderPreview(); break;
      case 'v-del': {
        const v = Store.video(id);
        if (v && confirm(`Excluir "${v.title || 'este vídeo'}" da prévia?`)) { Store.update(() => Store.removeVideo(id)); rerender(); }
        break;
      }
      case 'v-move': {
        const v = Store.video(id); if (!v) break;
        const same = x => (x.kind === 'short') === (v.kind === 'short');
        Store.update(() => {
          if (a.dataset.to === 'top') { const firstSame = st.videos.find(same); Store.moveVideo(id, st.videos.indexOf(firstSame)); }
          else Store.moveWithin(id, a.dataset.to === 'up' ? -1 : 1, same);
        });
        App.flash(id);
        break;
      }
      case 'v-dup': {
        const v = Store.video(id); if (!v) break;
        const copy = Object.assign({}, v, { id: U.uid('v'), ytId: null, title: v.title, demo: false });
        Store.update(s => { s.videos.splice(s.videos.indexOf(v) + 1, 0, copy); });
        Store.selectedId = copy.id; rerender();
        App.toast('Cópia criada logo depois do original — edite a thumb ou o título para comparar.');
        break;
      }
      case 'v-watch': Store.update(s => { s.settings.watchVideoId = id; s.settings.page = 'watch'; }, { toolbar: true }); break;
      case 'v-sort': Store.update(s => { s.videos = R.byDate(s.videos); }); rerender(); break;
      case 'v-shuffle': {
        Store.update(s => {
          const mine = s.videos.filter(v => !v.ytId && v.channelId === s.mainChannelId && v.kind !== 'short');
          const rest = U.shuffle(s.videos.filter(v => mine.indexOf(v) < 0));
          s.videos = mine.concat(rest);
        });
        rerender(); App.toast('Feed embaralhado (seus vídeos novos continuam no topo).');
        break;
      }
      case 'thumb-url': thumbFromUrl(id); break;
      case 'set': {
        const key = a.dataset.key; let val = a.dataset.val;
        if (val === 'true' || val === 'false') val = val === 'true';
        else if (/^\d+$/.test(val)) val = parseInt(val, 10);
        Store.update(s => { s.settings[key] = val; }, { toolbar: !!a.dataset.tb, layout: key === 'desktopZoom' });
        rerender();
        break;
      }
      case 'profile-reset': Store.update(s => { s.settings.profileAvatar = ''; }); rerender(); break;
      case 'key-del': API.setKey(''); rerender(); App.toast('Chave removida deste navegador.'); break;
      case 'export': App.exportProject(); break;
      case 'import-file': document.getElementById('importFile').click(); break;
      case 'reset-empty':
        if (confirm('Apagar tudo e começar com um projeto vazio? (Exporte antes se quiser guardar.)')) { Store.resetEmpty(); E.search = { q: '', loading: false, results: null, error: '' }; E.tab = 'channels'; rerender(); }
        break;
      case 'reset-demo':
        if (confirm('Substituir o projeto atual pelo exemplo?')) { Store.resetDemo(); E.tab = 'channels'; rerender(); }
        break;
      case 'clear-demo':
        Store.update(() => { Store.clearDemo(true); Store.fixOrphans(); }, { toolbar: true });
        rerender();
        App.toast('Exemplo removido. Agora preencha o seu canal e crie seus vídeos.', 'ok');
        break;
    }
  }

  function bind() {
    root.addEventListener('click', onClick);
    root.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.bind) applyBind(el, false);
      else if (el.dataset.ago) applyAgo(el.dataset.id);
    });
    root.addEventListener('change', e => {
      const el = e.target;
      if (el.dataset.upload) { handleUpload(el); return; }
      if (el.dataset.actChange === 'phone') {
        const [w, h] = el.value.split('x').map(Number);
        Store.update(s => { s.settings.phoneWidth = w; s.settings.phoneHeight = h; }, { layout: true });
        return;
      }
      if (el.dataset.bind && (el.dataset.rerender || el.tagName === 'SELECT')) applyBind(el, true);
      if (el.dataset.bind && (el.dataset.type === 'count' || el.dataset.type === 'duration') && el.tagName === 'INPUT') {
        // normaliza o texto depois de sair do campo ("15 mil" → "15.000")
        const v = readValue(el);
        el.value = el.dataset.type === 'duration' ? U.fmtDuration(v) : U.fmtInt(v);
      }
    });
    root.addEventListener('submit', e => {
      const f = e.target.closest('[data-form]');
      if (!f) return;
      e.preventDefault();
      if (f.dataset.form === 'search') doSearch(f.q.value);
      else if (f.dataset.form === 'apikey') {
        API.setKey(f.key.value);
        rerender();
        App.toast(f.key.value.trim() ? 'Chave salva neste navegador. Já pode buscar canais!' : 'Chave removida.', 'ok');
      } else if (f.dataset.form === 'vlink') { addByLink(f.url.value); f.url.value = ''; }
    });

    // arrastar para reordenar
    let dragId = null;
    root.addEventListener('dragstart', e => {
      const it = e.target.closest('.v-item');
      if (!it) return;
      dragId = it.dataset.id;
      it.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', dragId); } catch (err) { /* ok */ }
    });
    root.addEventListener('dragend', () => {
      dragId = null;
      root.querySelectorAll('.v-item').forEach(x => x.classList.remove('dragging', 'drop-before', 'drop-after'));
    });
    root.addEventListener('dragover', e => {
      const zone = e.target.closest('[data-dropthumb]');
      if (zone && hasFiles(e)) { e.preventDefault(); zone.classList.add('dragover'); return; }
      const it = e.target.closest('.v-item');
      if (!dragId || !it || it.dataset.id === dragId) return;
      e.preventDefault();
      const r = it.getBoundingClientRect();
      const after = e.clientY > r.top + r.height / 2;
      root.querySelectorAll('.v-item').forEach(x => x.classList.remove('drop-before', 'drop-after'));
      it.classList.add(after ? 'drop-after' : 'drop-before');
    });
    root.addEventListener('dragleave', e => {
      const zone = e.target.closest('[data-dropthumb]');
      if (zone) zone.classList.remove('dragover');
    });
    root.addEventListener('drop', e => {
      const zone = e.target.closest('[data-dropthumb]');
      if (zone && hasFiles(e)) {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('dragover');
        const f = Array.from(e.dataTransfer.files).find(x => /^image\//.test(x.type));
        if (f) E.setThumb(zone.dataset.dropthumb, f).catch(err => App.toast(err.message, 'err'));
        return;
      }
      const it = e.target.closest('.v-item');
      if (!dragId || !it) return;
      e.preventDefault();
      const after = it.classList.contains('drop-after');
      const moving = dragId;
      Store.update(st => {
        const from = st.videos.findIndex(v => v.id === moving);
        const [v] = st.videos.splice(from, 1);
        let to = st.videos.findIndex(x => x.id === it.dataset.id);
        if (after) to += 1;
        st.videos.splice(to, 0, v);
      });
      rerender();
    });
  }

  function hasFiles(e) {
    const t = e.dataTransfer && e.dataTransfer.types;
    return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0;
  }

  window.Editor = E;
})();
