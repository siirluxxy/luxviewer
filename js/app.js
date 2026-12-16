/* LuxViewer — aplicação: barra de cima, palco da prévia, eventos e atalhos. */
(function () {
  'use strict';

  const App = {};
  const BEZEL = 11;
  let app, tb, stage, stageInner, frameD, frameM, scalerD, scalerM, ytD, ytM, phoneEl, toasts;
  let raf = 0, pendingFlash = null;

  App.init = async function () {
    app = document.getElementById('app');
    tb = document.getElementById('toolbar');
    stage = document.getElementById('stage');
    stageInner = document.getElementById('stageInner');
    toasts = document.getElementById('toasts');

    await Store.load();
    const s = Store.state.settings;
    if (window.innerWidth <= 900) {
      app.classList.add('no-panel');
      if (Store.state.isDemo) s.device = 'mobile';
    }
    syncFab();

    stageInner.innerHTML = `
      <div class="frame frame-d" id="frameD"><div class="scaler"><div class="yt dark" id="ytD"></div></div></div>
      <div class="frame frame-m" id="frameM"><div class="scaler"><div class="phone" id="phoneEl"><div class="yt dark" id="ytM"></div></div></div></div>`;
    frameD = document.getElementById('frameD');
    frameM = document.getElementById('frameM');
    scalerD = frameD.firstElementChild;
    scalerM = frameM.firstElementChild;
    ytD = document.getElementById('ytD');
    ytM = document.getElementById('ytM');
    phoneEl = document.getElementById('phoneEl');

    renderToolbar();
    Editor.init(document.getElementById('panel'));

    Store.on(info => {
      if (info.toolbar) renderToolbar();
      if (info.panel) Editor.render();
      if (info.layout) App.layout();
      App.renderPreview();
    });
    U.onTint(U.debounce(() => App.renderPreview(), 80));

    new ResizeObserver(() => App.layout()).observe(stage);
    bindToolbar();
    bindStage();
    bindGlobal();
    App.layout();
    doRender();
    // atualiza "há X minutos" e o relógio
    setInterval(() => App.renderPreview(), 60000);
  };

  // ================================================================= barra de cima
  function renderToolbar() {
    const s = Store.state.settings;
    const dev = (k, l, ic) => `<button type="button" class="${s.device === k ? 'on' : ''}" data-dev="${k}" title="${l}">${ic}<span>${l}</span></button>`;
    const pg = (k, l, ic) => `<button type="button" class="${s.page === k ? 'on' : ''}" data-page="${k}" title="${l}">${ic}<span>${l}</span></button>`;
    tb.innerHTML = `
      <div class="tb-brand">
        <span class="tb-mark"><svg viewBox="0 0 24 24"><path d="M8 5.14v13.72a.75.75 0 0 0 1.14.64l10.9-6.86a.75.75 0 0 0 0-1.28L9.14 4.5A.75.75 0 0 0 8 5.14z"/></svg></span>
        <span class="tb-name">LuxViewer<small>simulador de thumb e título</small></span>
      </div>
      <span class="tb-sep"></span>
      <div class="seg tb-device">${dev('desktop', 'PC', I.uiDesktop)}${dev('mobile', 'Celular', I.uiPhone)}${dev('both', 'Ambos', I.uiBoth)}</div>
      <div class="seg tb-pages">${pg('home', 'Início', I.home)}${pg('subscriptions', 'Inscrições', I.subs)}${pg('channel', 'Canal', I.uiUser)}${pg('watch', 'Vídeo', I.uiVideo)}${pg('search', 'Pesquisa', I.uiSearch)}</div>
      <div class="tb-right">
        <button type="button" class="ibtn" data-tb="theme" title="Tema claro / escuro">${s.theme === 'light' ? I.uiMoon : I.uiSun}</button>
        <button type="button" class="ibtn${app.classList.contains('no-panel') ? '' : ' on'}" data-tb="panel" title="Mostrar / ocultar painel (P)">${I.uiPanel}</button>
        <button type="button" class="ibtn hide-sm" data-tb="present" title="Modo apresentação — para tirar print (F)">${I.uiPresent}</button>
      </div>`;
  }

  function bindToolbar() {
    tb.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.dev) setDevice(b.dataset.dev);
      else if (b.dataset.page) goPage(b.dataset.page, true);
      else if (b.dataset.tb === 'theme') {
        Store.update(s => { s.settings.theme = s.settings.theme === 'light' ? 'dark' : 'light'; }, { toolbar: true });
        if (Editor.tab === 'layout') Editor.render();
      } else if (b.dataset.tb === 'panel') togglePanel();
      else if (b.dataset.tb === 'present') setPresent(true);
    });
    document.getElementById('fabEdit').addEventListener('click', () => togglePanel());
    document.getElementById('presentExit').addEventListener('click', () => setPresent(false));
  }

  function setDevice(d) {
    Store.update(s => { s.settings.device = d; }, { toolbar: true, layout: true });
  }
  function goPage(p, fromToolbar) {
    Store.update(st => {
      const s = st.settings;
      s.page = p;
      if (p === 'channel' && fromToolbar) s.channelPageId = null;
      if (p === 'search' && !s.searchQuery) s.searchQuery = (Store.main() && Store.main().name) || '';
    }, { toolbar: true });
  }
  function togglePanel(force) {
    const show = force != null ? force : app.classList.contains('no-panel');
    app.classList.toggle('no-panel', !show);
    syncFab();
    renderToolbar();
  }
  // no celular o botão flutuante alterna entre abrir o editor e voltar para a prévia
  function syncFab() {
    const fab = document.getElementById('fabEdit');
    if (fab) fab.textContent = app.classList.contains('no-panel') ? '✎ Editar' : '👁 Ver prévia';
  }
  function setPresent(on) {
    app.classList.toggle('presenting', on);
    try {
      if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch (e) { /* sem tela cheia */ }
    if (on) {
      const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      App.toast(touch ? 'Modo apresentação — tire o print pelo celular. Para sair, toque em “✕ Sair” lá em cima.'
        : 'Modo apresentação — aperte Esc para sair. Bom momento pra tirar print (Win + Shift + S).');
    }
  }

  // ================================================================= palco
  App.layout = function () {
    if (!Store.state || !frameD) return;
    const s = Store.state.settings;
    const dev = s.device;
    const r = stage.getBoundingClientRect();
    const small = window.innerWidth <= 900;
    const pad = small ? 12 : 22, gap = small ? 16 : 28;
    const availW = Math.max(160, r.width - pad * 2);
    const availH = Math.max(160, r.height - pad * 2);
    const W = s.desktopWidth;
    const pw = s.phoneWidth + (s.phoneFrame ? BEZEL * 2 : 0);
    const ph = s.phoneHeight + (s.phoneFrame ? BEZEL * 2 : 0);
    const fit = s.desktopZoom !== '100';

    frameD.style.display = dev === 'mobile' ? 'none' : '';
    frameM.style.display = dev === 'desktop' ? 'none' : '';
    phoneEl.classList.toggle('noframe', !s.phoneFrame);
    stage.classList.toggle('scroll', !fit && dev !== 'mobile');

    let dScale = 1, dH = 0, mScale = 1;
    if (dev === 'mobile') {
      mScale = Math.min(1, availH / ph, availW / pw);
    } else {
      if (dev === 'both') mScale = Math.min(1, availH / ph, (availW * 0.38) / pw);
      const dw = dev === 'both' ? availW - pw * mScale - gap : availW;
      dScale = fit ? Math.min(1, Math.max(0.1, dw / W)) : 1;
      dH = fit ? Math.min(availH / dScale, W * 0.72) : availH;
    }
    if (dev !== 'mobile') {
      frameD.style.width = Math.round(W * dScale) + 'px';
      frameD.style.height = Math.round(dH * dScale) + 'px';
      scalerD.style.transform = `scale(${dScale})`;
      ytD.style.width = W + 'px';
      ytD.style.height = Math.round(dH) + 'px';
    }
    if (dev !== 'desktop') {
      frameM.style.width = Math.round(pw * mScale) + 'px';
      frameM.style.height = Math.round(ph * mScale) + 'px';
      scalerM.style.transform = `scale(${mScale})`;
      ytM.style.width = s.phoneWidth + 'px';
      ytM.style.height = s.phoneHeight + 'px';
    }
    if (ytD.dataset.w !== String(W) || ytM.dataset.w !== s.phoneWidth + 'x' + s.phoneHeight) App.renderPreview();
  };

  App.renderPreview = function () {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; doRender(); });
  };

  function doRender() {
    const s = Store.state.settings;
    const ctx = R.ctx();
    const theme = s.theme === 'light' ? 'light' : 'dark';
    if (s.device !== 'mobile') {
      ytD.className = 'yt ' + theme;
      ytD.dataset.w = String(s.desktopWidth);
      swap(ytD, '.ytd-page', () => YTDesktop.render(ctx, s.desktopWidth));
    }
    if (s.device !== 'desktop') {
      ytM.className = 'yt ' + theme;
      ytM.dataset.w = s.phoneWidth + 'x' + s.phoneHeight;
      swap(ytM, '.ytm-scroll', () => YTMobile.render(ctx, s.phoneWidth, s.phoneHeight));
    }
    if (pendingFlash) {
      const id = pendingFlash;
      pendingFlash = null;
      stage.querySelectorAll(`[data-vid="${id}"]`).forEach(el => {
        el.classList.remove('flash');
        void el.offsetWidth;
        el.classList.add('flash');
        if (el.scrollIntoView && !inView(el)) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setTimeout(() => el.classList.remove('flash'), 1300);
      });
    }
  }

  // troca o HTML mantendo a rolagem e o que estiver sendo digitado na busca
  function swap(host, scrollSel, html) {
    const prev = host.querySelector(scrollSel);
    const key = prev && prev.dataset.scroll;
    const top = prev ? prev.scrollTop : 0;
    const active = document.activeElement;
    const typing = active && host.contains(active) && active.name === 'q' ? { v: active.value, s: active.selectionStart } : null;
    host.innerHTML = html();
    const now = host.querySelector(scrollSel);
    if (now && key && key === now.dataset.scroll) now.scrollTop = top;
    if (typing) {
      const inp = host.querySelector('input[name="q"]');
      if (inp) { inp.value = typing.v; inp.focus(); try { inp.setSelectionRange(typing.s, typing.s); } catch (e) { /* ok */ } }
    }
  }

  function inView(el) {
    const sc = el.closest('.ytd-page, .ytm-scroll');
    if (!sc) return true;
    const a = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
    return a.top >= b.top && a.bottom <= b.bottom;
  }

  App.flash = function (id) { pendingFlash = id; App.renderPreview(); };

  function selectVideo(id) {
    Editor.openVideo(id);
    App.flash(id);
    if (window.innerWidth <= 900) togglePanel(true);
  }

  function bindStage() {
    stage.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('input')) return;
      if (t.closest('[data-clear-search]')) { Store.update(s => { s.settings.searchQuery = ''; }); return; }
      const cnav = t.closest('[data-cnav]');
      if (cnav) {
        const id = cnav.dataset.cnav;
        Store.update(st => { st.settings.page = 'channel'; st.settings.channelPageId = id === st.mainChannelId ? null : id; }, { toolbar: true });
        return;
      }
      const nav = t.closest('[data-nav]');
      if (nav) { goPage(nav.dataset.nav, false); return; }
      const ctab = t.closest('[data-ctab]');
      if (ctab) { Store.update(s => { s.settings.channelTab = ctab.dataset.ctab; }); if (Editor.tab === 'layout') Editor.render(); return; }
      const csort = t.closest('[data-csort]');
      if (csort) { Store.update(s => { s.settings.channelSort = csort.dataset.csort; }); return; }
      const chip = t.closest('[data-chip]');
      if (chip) { Store.update(s => { s.settings.chipIndex = parseInt(chip.dataset.chip, 10) || 0; }); return; }
      const vid = t.closest('[data-vid]');
      if (vid) selectVideo(vid.dataset.vid);
    });
    stage.addEventListener('dblclick', e => {
      const vid = e.target.closest('[data-vid]');
      if (!vid) return;
      const v = Store.video(vid.dataset.vid);
      if (!v || v.kind === 'short') return;
      Store.update(s => { s.settings.watchVideoId = v.id; s.settings.page = 'watch'; }, { toolbar: true });
    });
    stage.addEventListener('submit', e => {
      const f = e.target.closest('[data-search]');
      if (!f) return;
      e.preventDefault();
      const q = (f.q && f.q.value || '').trim();
      Store.update(s => { s.settings.searchQuery = q; s.settings.page = 'search'; }, { toolbar: true });
      if (document.activeElement) document.activeElement.blur();
    });

    // soltar imagens na prévia
    let lastDrop = null;
    const clearDrop = () => { stage.classList.remove('dragover'); if (lastDrop) lastDrop.classList.remove('is-drop'); lastDrop = null; };
    stage.addEventListener('dragover', e => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      stage.classList.add('dragover');
      const card = e.target.closest('[data-vid]');
      const box = card && (card.classList.contains('yt-thumb') ? card : card.querySelector('.yt-thumb'));
      if (box !== lastDrop) { if (lastDrop) lastDrop.classList.remove('is-drop'); lastDrop = box; if (box) box.classList.add('is-drop'); }
    });
    stage.addEventListener('dragleave', e => { if (!e.relatedTarget || !stage.contains(e.relatedTarget)) clearDrop(); });
    stage.addEventListener('drop', async e => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      clearDrop();
      const file = Array.from(e.dataTransfer.files).find(f => /^image\//.test(f.type));
      if (!file) { App.toast('Solte um arquivo de imagem.', 'err'); return; }
      const card = e.target.closest('[data-vid]');
      try {
        if (card) {
          const id = card.dataset.vid;
          await Editor.setThumb(id, file);
          Editor.openVideo(id);
          App.flash(id);
          App.toast('Thumbnail trocada!', 'ok');
        } else {
          const v = Editor.newVideo('video', { title: 'Título do seu vídeo novo' });
          await Editor.setThumb(v.id, file);
          App.flash(v.id);
          App.toast('Vídeo novo criado com essa thumb — edite o título no painel.', 'ok');
        }
      } catch (err) { App.toast(err.message, 'err'); }
    });
  }

  function hasFiles(e) {
    const t = e.dataTransfer && e.dataTransfer.types;
    return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0;
  }
  function isTyping(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  }

  // ================================================================= global
  function bindGlobal() {
    // colar imagem (Ctrl+V) = thumb do vídeo selecionado (ou vídeo novo)
    document.addEventListener('paste', e => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const it = Array.from(items).find(i => i.kind === 'file' && /^image\//.test(i.type));
      if (!it) return;
      const file = it.getAsFile();
      if (!file) return;
      e.preventDefault();
      let id = Store.selectedId;
      if (!id || !Store.video(id)) id = Editor.newVideo('video', { title: 'Título do seu vídeo novo' }).id;
      Editor.setThumb(id, file).then(() => { App.toast('Thumbnail colada!', 'ok'); App.flash(id); }).catch(err => App.toast(err.message, 'err'));
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && app.classList.contains('presenting')) { setPresent(false); return; }
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'p') togglePanel();
      else if (k === 'f') setPresent(!app.classList.contains('presenting'));
      else if (k === '1') setDevice('desktop');
      else if (k === '2') setDevice('mobile');
      else if (k === '3') setDevice('both');
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && app.classList.contains('presenting')) app.classList.remove('presenting');
    });

    // thumbs do YouTube que não existem (ex.: maxresdefault) caem para a próxima opção
    document.addEventListener('error', e => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && img.dataset.fb) nextFallback(img);
    }, true);
    document.addEventListener('load', e => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && img.dataset.fb && /ytimg\.com/.test(img.currentSrc || img.src) && img.naturalWidth > 0 && img.naturalWidth <= 120) nextFallback(img);
    }, true);

    const input = document.getElementById('importFile');
    input.addEventListener('change', async () => {
      const f = input.files && input.files[0];
      if (!f) return;
      try { Store.importJSON(await f.text()); App.toast('Projeto aberto!', 'ok'); }
      catch (err) { App.toast(err.message, 'err'); }
      input.value = '';
    });
  }

  function nextFallback(img) {
    const list = (img.dataset.fb || '').split('|').filter(Boolean);
    const next = list.shift();
    if (list.length) img.dataset.fb = list.join('|'); else delete img.dataset.fb;
    if (!next) return;
    img.src = next;
    const vid = img.dataset.vthumb;
    if (vid) {
      const v = Store.video(vid);
      if (v && v.thumb !== next) { v.thumb = next; v.thumbFb = list.join('|'); Store.scheduleSave(); }
    }
  }

  // ================================================================= utilidades
  App.toast = function (msg, type) {
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = msg;
    toasts.appendChild(el);
    while (toasts.children.length > 3) toasts.firstElementChild.remove();
    setTimeout(() => {
      el.style.transition = 'opacity .3s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 320);
    }, type === 'err' ? 6000 : 3600);
  };

  App.exportProject = function () {
    const json = Store.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const main = Store.main();
    const slug = U.norm(main ? main.name : 'projeto').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'projeto';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'luxviewer-' + slug + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    App.toast('Projeto exportado. Para abrir de novo: aba Projeto → Abrir projeto.', 'ok');
  };

  window.App = App;
  document.addEventListener('DOMContentLoaded', () => {
    App.init().catch(err => {
      console.error(err);
      document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:auto 16px 16px;padding:14px;border-radius:10px;background:#3b0d0d;color:#fff;z-index:200">Erro ao iniciar o LuxViewer: ${U.esc(err.message)}</div>`);
    });
  });
})();
