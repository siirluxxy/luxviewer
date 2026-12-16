/* LuxViewer — estado do projeto + salvamento automático (IndexedDB). */
(function () {
  'use strict';

  const DB_NAME = 'luxviewer', DB_STORE = 'kv', KEY = 'project';
  const VERSION = 1;
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB indisponível'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(DB_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }
  async function idbGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const r = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(key);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async function idbSet(key, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  // ------------------------------------------------------------ padrões
  const DEFAULT_CHIPS = ['Tudo', 'Música', 'Mixes', 'Ao vivo', 'Música brasileira', 'Rap', 'Funk', 'Sertanejo', 'Pop', 'Podcasts', 'Jogos', 'Enviados recentemente', 'Assistidos', 'Novidades para você'];
  const DEFAULT_TABS = ['Início', 'Inscrições', 'Música', 'Ao vivo', 'Podcasts', 'Jogos', 'Notícias'];

  function defaultSettings() {
    return {
      device: 'desktop',        // desktop | mobile | both
      page: 'home',             // home | subscriptions | channel | watch | search
      theme: 'dark',            // dark | light
      uiStyle: 'new',           // new (layout atual) | classic
      desktopWidth: 1920,
      desktopZoom: 'fit',       // fit | 100
      columns: 0,               // 0 = automático
      phoneWidth: 412,
      phoneHeight: 915,
      phoneFrame: true,
      mobileFont: 'roboto',     // roboto | serif
      statusTime: '',           // vazio = hora atual
      battery: 78,
      premium: true,
      country: 'BR',
      notifications: '9+',
      profileAvatar: '',        // vazio = foto do "meu canal"
      showShorts: true,
      shortsAfterRow: 1,
      chips: DEFAULT_CHIPS.slice(),
      chipIndex: 0,
      mobileTabs: DEFAULT_TABS.slice(),
      channelTab: 'home',       // home | videos | shorts
      channelSort: 'recent',    // recent | popular | oldest
      channelPageId: null,      // null = meu canal
      watchVideoId: null,
      searchQuery: '',
      subscribed: false,
      tint: true,
    };
  }

  function blankChannel(over) {
    return Object.assign({
      id: U.uid('c'), ytId: null, name: 'Novo canal', handle: '@novocanal', avatar: '', banner: '',
      subscribers: 0, videoCount: 0, badge: 'none', description: '', link: '', moreLinks: 0, hasNew: false,
    }, over || {});
  }
  function blankVideo(over) {
    return Object.assign({
      id: U.uid('v'), ytId: null, channelId: null, title: '', description: '', thumb: '', thumbFb: '',
      duration: 225, views: 0, likes: 0, comments: 0, publishedAt: Date.now() - 60e3, kind: 'video',
      liveViewers: 0, premiereAt: Date.now() + 3 * 3600e3, waiting: 0, wasLive: false, music: false, progress: 0,
    }, over || {});
  }

  function demoState() {
    const now = Date.now(), M = 60e3, H = 3600e3, D = 86400e3;
    const ch = (id, name, handle, letter, c1, c2, subs, count, badge, extra) => blankChannel(Object.assign({
      id, name, handle, avatar: U.placeholderAvatar(letter, c1, c2), subscribers: subs, videoCount: count, badge,
    }, extra || {}));
    const main = ch('c_main', 'Seu Canal', '@seucanal', 'S', '#7c3aed', '#ec4899', 128000, 87, 'music', {
      banner: U.placeholderBanner('SEU CANAL', '#4c1d95', '#be185d'),
      description: 'Escreva aqui a descrição do seu canal ✨ Música nova toda sexta!',
      link: 'Spotify', moreLinks: 2, hasNew: true,
    });
    const A = ch('c_a', 'Batalha da Praça', '@batalhadapraca', 'B', '#f97316', '#dc2626', 2340000, 1240, 'verified', { hasNew: true });
    const B = ch('c_b', 'Lo-fi da Madrugada', '@lofidamadrugada', 'L', '#0ea5e9', '#312e81', 512000, 310, 'music');
    const C = ch('c_c', 'React Nação', '@reactnacao', 'R', '#22c55e', '#065f46', 1870000, 2050, 'verified', { hasNew: true });
    const Dd = ch('c_d', 'Acústico na Laje', '@acusticonalaje', 'A', '#f59e0b', '#92400e', 89400, 156, 'none');

    const v = (channelId, title, thumb, over) => blankVideo(Object.assign({ channelId, title, thumb }, over));
    const T = U.placeholderThumb;
    const videos = [
      v('c_main', 'MEU NOVO CLIPE — Nome da Música (Clipe Oficial)', T({ t1: 'NOVO', t2: 'CLIPE', emoji: '🎬', c1: '#7c3aed', c2: '#ec4899' }), { duration: 222, views: 1523, publishedAt: now - 15 * M, music: true, description: 'Clipe oficial de "Nome da Música". Ouça nas plataformas!' }),
      v('c_a', 'BATALHA DE RIMA — Final eletrizante 🔥 (Edição #142)', T({ t1: 'FINAL', t2: 'ÉPICA', emoji: '🔥', c1: '#f97316', c2: '#7f1d1d' }), { duration: 1107, views: 486000, publishedAt: now - 1 * D - 3 * H }),
      v('c_b', 'lo-fi pra estudar e relaxar 📚 (1 hora)', T({ t1: 'LO-FI', t2: 'PRA ESTUDAR', emoji: '🌙', c1: '#0ea5e9', c2: '#312e81', accent: '#a5f3fc' }), { duration: 3731, views: 2100000, publishedAt: now - 22 * D, music: true }),
      v('c_c', 'REAGINDO AOS CLIPES MAIS ASSISTIDOS DO ANO', T({ t1: 'REAGI', t2: 'AOS HITS', emoji: '😱', c1: '#22c55e', c2: '#064e3b' }), { duration: 1445, views: 732000, publishedAt: now - 13 * H }),
      v('c_main', 'Nome da Música (Visualizer Oficial)', T({ t1: 'VISUALIZER', t2: 'OFICIAL', emoji: '🎧', c1: '#1e293b', c2: '#6366f1', accent: '#c4b5fd' }), { duration: 178, views: 48200, publishedAt: now - 15 * D, music: true }),
      v('c_d', 'AO VIVO: Roda de violão com convidados 🎸', T({ t1: 'AO VIVO', t2: 'NA LAJE', emoji: '🎸', c1: '#f59e0b', c2: '#7c2d12' }), { kind: 'live', liveViewers: 1240, publishedAt: now - 50 * M }),
      v('c_a', 'Os 10 MELHORES versos de 2026', T({ t1: 'TOP 10', t2: 'VERSOS', emoji: '🏆', c1: '#eab308', c2: '#7c2d12' }), { duration: 940, views: 1240000, publishedAt: now - 64 * D }),
      v('c_main', 'Bastidores do clipe (o que ninguém viu)', T({ t1: 'BASTIDORES', t2: 'DO CLIPE', emoji: '🎥', c1: '#be185d', c2: '#4c1d95' }), { duration: 676, views: 22900, publishedAt: now - 33 * D }),
      v('c_c', 'Produtor reage ao meu beat?!', T({ t1: 'ELE', t2: 'GOSTOU?', emoji: '🎹', c1: '#14b8a6', c2: '#1e3a8a' }), { duration: 1192, views: 268000, publishedAt: now - 5 * D }),
      v('c_main', 'Nome da Música — Acústico (Ao vivo no estúdio)', T({ t1: 'ACÚSTICO', t2: 'AO VIVO', emoji: '🎙️', c1: '#a16207', c2: '#1c1917' }), { duration: 261, views: 15800, publishedAt: now - 95 * D, music: true }),
      v('c_b', 'Playlist chuva + piano 🌧️ pra dormir', T({ t1: 'CHUVA', t2: '+ PIANO', emoji: '🌧️', c1: '#334155', c2: '#0f172a', accent: '#93c5fd' }), { duration: 10800, views: 5600000, publishedAt: now - 400 * D, music: true }),
      v('c_d', 'Cantando com fãs na rua (deu ruim?)', T({ t1: 'NA RUA', t2: 'COM FÃS', emoji: '🎤', c1: '#db2777', c2: '#f59e0b' }), { duration: 788, views: 94000, publishedAt: now - 4 * D }),
      // shorts
      v('c_main', 'O refrão novo que não sai da cabeça 🎶 #shorts', T({ t1: 'REFRÃO', t2: 'NOVO', emoji: '🎶', c1: '#9333ea', c2: '#db2777', vertical: true }), { kind: 'short', duration: 32, views: 312000, publishedAt: now - 2 * D }),
      v('c_a', 'Rima de improviso em 10 segundos', T({ t1: '10', t2: 'SEGUNDOS', emoji: '🔥', c1: '#ea580c', c2: '#7f1d1d', vertical: true }), { kind: 'short', duration: 15, views: 1800000, publishedAt: now - 6 * D }),
      v('c_c', 'Reação ao drop 😳', T({ t1: 'O DROP', t2: '😳', emoji: '🎧', c1: '#16a34a', c2: '#14532d', vertical: true }), { kind: 'short', duration: 24, views: 640000, publishedAt: now - 3 * D }),
      v('c_main', 'Gravando o clipe — parte 1', T({ t1: 'GRAVANDO', t2: 'PARTE 1', emoji: '🎬', c1: '#0f766e', c2: '#4c1d95', vertical: true }), { kind: 'short', duration: 41, views: 41000, publishedAt: now - 9 * D }),
      v('c_b', 'pov: 3h da manhã', T({ t1: 'POV:', t2: '3H DA MANHÃ', emoji: '🌙', c1: '#1d4ed8', c2: '#0f172a', vertical: true }), { kind: 'short', duration: 19, views: 2300000, publishedAt: now - 12 * D }),
      v('c_d', 'Violão + voz no pôr do sol', T({ t1: 'VIOLÃO', t2: '+ VOZ', emoji: '🎸', c1: '#f59e0b', c2: '#be123c', vertical: true }), { kind: 'short', duration: 37, views: 96000, publishedAt: now - 1 * D }),
    ];
    // marca tudo que é exemplo, para sumir quando a pessoa importar o canal dela
    [main, A, B, C, Dd].forEach(c => { c.demo = true; });
    videos.forEach(x => { x.demo = true; });
    return {
      version: VERSION,
      isDemo: true,
      mainChannelId: 'c_main',
      channels: [main, A, B, C, Dd],
      videos,
      images: {},
      settings: defaultSettings(),
    };
  }

  function emptyState() {
    const main = blankChannel({ id: 'c_main', name: 'Seu Canal', handle: '@seucanal', avatar: U.placeholderAvatar('S', '#7c3aed', '#ec4899'), badge: 'none' });
    return { version: VERSION, isDemo: false, mainChannelId: main.id, channels: [main], videos: [], images: {}, settings: defaultSettings() };
  }

  // Garante que um projeto antigo/importado tenha todos os campos
  function migrate(st) {
    if (!st || typeof st !== 'object' || !Array.isArray(st.channels) || !Array.isArray(st.videos)) return null;
    st.version = VERSION;
    st.images = st.images && typeof st.images === 'object' ? st.images : {};
    st.settings = Object.assign(defaultSettings(), st.settings || {});
    if (!Array.isArray(st.settings.chips) || !st.settings.chips.length) st.settings.chips = DEFAULT_CHIPS.slice();
    if (!Array.isArray(st.settings.mobileTabs) || !st.settings.mobileTabs.length) st.settings.mobileTabs = DEFAULT_TABS.slice();
    st.channels = st.channels.filter(c => c && c.id).map(c => blankChannel(c));
    if (!st.channels.length) st.channels.push(blankChannel({ id: 'c_main', name: 'Seu Canal', handle: '@seucanal' }));
    const ids = new Set(st.channels.map(c => c.id));
    st.videos = st.videos.filter(v => v && v.id).map(v => blankVideo(v));
    st.videos.forEach(v => { if (!ids.has(v.channelId)) v.channelId = st.channels[0].id; });
    if (!ids.has(st.mainChannelId)) st.mainChannelId = st.channels[0].id;
    return st;
  }

  // ------------------------------------------------------------ store
  const blobUrls = {};
  let saveTimer = 0;
  let persistOk = true;

  const Store = {
    state: null,
    selectedId: null,
    listeners: [],
    persistOk: () => persistOk,

    on(fn) { this.listeners.push(fn); },
    emit(info) { const i = info || {}; this.listeners.forEach(fn => fn(i)); },
    /** Altera o estado. info: { panel: true } re-renderiza o editor; { toolbar: true } a barra. */
    update(fn, info) {
      fn(this.state);
      this.emit(info);
      this.scheduleSave();
    },
    scheduleSave() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => this.save(), 450);
    },
    async save() {
      clearTimeout(saveTimer);
      cleanupImages(this.state);
      try { await idbSet(KEY, this.state); persistOk = true; }
      catch (e) { persistOk = false; console.warn('LuxViewer: não foi possível salvar', e); }
    },
    async load() {
      let st = null;
      try { st = await idbGet(KEY); } catch (e) { persistOk = false; }
      this.state = migrate(st) || demoState();
      return this.state;
    },
    replace(st) {
      Object.keys(blobUrls).forEach(k => { URL.revokeObjectURL(blobUrls[k]); delete blobUrls[k]; });
      this.state = st;
      this.selectedId = null;
      this.emit({ panel: true, toolbar: true, layout: true });
      this.save();
    },
    resetDemo() { const keep = this.state.settings; const st = demoState(); st.settings = Object.assign(st.settings, { device: keep.device, theme: keep.theme }); this.replace(st); },
    resetEmpty() { const keep = this.state.settings; const st = emptyState(); st.settings = Object.assign(st.settings, { device: keep.device, theme: keep.theme }); this.replace(st); },

    // ---- leitura
    channel(id) { return this.state.channels.find(c => c.id === id) || null; },
    main() { return this.channel(this.state.mainChannelId) || this.state.channels[0] || null; },
    video(id) { return this.state.videos.find(v => v.id === id) || null; },

    // ---- imagens enviadas (ficam salvas dentro do projeto)
    addImage(dataURL) {
      const id = U.uid('img');
      this.state.images[id] = dataURL;
      return 'img:' + id;
    },
    imgSrc(ref) {
      if (!ref) return '';
      if (ref.indexOf('img:') !== 0) return ref;
      const id = ref.slice(4);
      if (blobUrls[id]) return blobUrls[id];
      const data = this.state.images[id];
      if (!data) return '';
      try { blobUrls[id] = URL.createObjectURL(U.dataURLtoBlob(data)); }
      catch (e) { blobUrls[id] = data; }
      return blobUrls[id];
    },

    // ---- vídeos
    addVideo(v, index) {
      const arr = this.state.videos;
      const i = index == null ? 0 : U.clamp(index, 0, arr.length);
      arr.splice(i, 0, v);
      return v;
    },
    removeVideo(id) {
      this.state.videos = this.state.videos.filter(v => v.id !== id);
      if (this.selectedId === id) this.selectedId = null;
      if (this.state.settings.watchVideoId === id) this.state.settings.watchVideoId = null;
    },
    moveVideo(id, toIndex) {
      const arr = this.state.videos;
      const from = arr.findIndex(v => v.id === id);
      if (from < 0) return;
      const [v] = arr.splice(from, 1);
      arr.splice(U.clamp(toIndex, 0, arr.length), 0, v);
    },
    // move dentro da lista filtrada (ex.: só vídeos longos) mantendo a ordem dos outros
    moveWithin(id, delta, filterFn) {
      const arr = this.state.videos;
      const list = arr.filter(filterFn);
      const pos = list.findIndex(v => v.id === id);
      const target = list[pos + delta];
      if (pos < 0 || !target) return false;
      const a = arr.findIndex(v => v.id === id), b = arr.findIndex(v => v.id === target.id);
      [arr[a], arr[b]] = [arr[b], arr[a]];
      return true;
    },

    // ---- exemplo
    hasDemo() { return this.state.channels.some(c => c.demo) || this.state.videos.some(v => v.demo); },
    // Tira os canais e vídeos de exemplo. Os vídeos que a pessoa criou ficam.
    // keepMain: mantém o canal principal de exemplo (para editar à mão, sem chave da API)
    clearDemo(keepMain) {
      const st = this.state;
      const mainId = st.mainChannelId;
      st.videos = st.videos.filter(v => !v.demo);
      st.channels = st.channels.filter(c => !c.demo || (keepMain && c.id === mainId));
      st.isDemo = false;
      Object.assign(st.settings, { channelPageId: null, watchVideoId: null, searchQuery: '' });
      if (this.selectedId && !this.video(this.selectedId)) this.selectedId = null;
    },
    // vídeos que ficaram sem canal vão para o canal principal
    fixOrphans() {
      const st = this.state;
      const ids = new Set(st.channels.map(c => c.id));
      if (!ids.has(st.mainChannelId) && st.channels[0]) st.mainChannelId = st.channels[0].id;
      st.videos.forEach(v => { if (!ids.has(v.channelId)) v.channelId = st.mainChannelId; });
    },

    // ---- canais
    removeChannel(id) {
      const st = this.state;
      st.channels = st.channels.filter(c => c.id !== id);
      st.videos = st.videos.filter(v => v.channelId !== id);
      if (!st.channels.length) st.channels.push(blankChannel({ id: U.uid('c'), name: 'Seu Canal', handle: '@seucanal' }));
      if (st.mainChannelId === id) st.mainChannelId = st.channels[0].id;
      if (st.settings.channelPageId === id) st.settings.channelPageId = null;
      if (this.selectedId && !this.video(this.selectedId)) this.selectedId = null;
    },

    blankChannel, blankVideo,

    exportJSON() {
      cleanupImages(this.state);
      return JSON.stringify({ app: 'LuxViewer', version: VERSION, exportedAt: new Date().toISOString(), state: this.state });
    },
    importJSON(text) {
      let data;
      try { data = JSON.parse(text); } catch (e) { throw new Error('Arquivo inválido (não é um JSON).'); }
      const st = migrate(data && data.state ? data.state : data);
      if (!st) throw new Error('Esse arquivo não parece ser um projeto do LuxViewer.');
      st.isDemo = false;
      this.replace(st);
    },
  };

  // Apaga imagens enviadas que não são mais usadas
  function cleanupImages(st) {
    if (!st || !st.images) return;
    const used = new Set();
    const mark = ref => { if (ref && ref.indexOf('img:') === 0) used.add(ref.slice(4)); };
    st.channels.forEach(c => { mark(c.avatar); mark(c.banner); });
    st.videos.forEach(v => mark(v.thumb));
    mark(st.settings.profileAvatar);
    Object.keys(st.images).forEach(id => {
      if (!used.has(id)) {
        delete st.images[id];
        if (blobUrls[id]) { URL.revokeObjectURL(blobUrls[id]); delete blobUrls[id]; }
      }
    });
  }

  window.addEventListener('beforeunload', () => { if (Store.state) { clearTimeout(saveTimer); Store.save(); } });
  window.Store = Store;
})();
