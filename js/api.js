/* LuxViewer — busca de canais e vídeos (YouTube Data API v3). */
(function () {
  'use strict';

  const BASE = 'https://www.googleapis.com/youtube/v3/';
  const LS_KEY = 'luxviewer.apiKey';

  const ERRORS = {
    quotaExceeded: 'A cota diária dessa chave da API acabou. Tente de novo amanhã ou use outra chave (aba Projeto).',
    dailyLimitExceeded: 'A cota diária dessa chave da API acabou. Tente de novo amanhã ou use outra chave (aba Projeto).',
    keyInvalid: 'A chave da API é inválida. Confira a chave na aba Projeto.',
    keyExpired: 'A chave da API expirou. Gere uma nova no Google Cloud.',
    accessNotConfigured: 'A "YouTube Data API v3" não está ativada no projeto dessa chave (Google Cloud → APIs e serviços → Biblioteca).',
    ipRefererBlocked: 'Essa chave não permite este site. No Google Cloud, adicione o endereço do site nas restrições da chave.',
    forbidden: 'Acesso negado pela API do YouTube.',
    channelNotFound: 'Canal não encontrado.',
    videoNotFound: 'Vídeo não encontrado.',
  };

  function friendly(reason, message, status) {
    if (reason && ERRORS[reason]) return ERRORS[reason];
    if (/API key not valid/i.test(message || '')) return ERRORS.keyInvalid;
    if (/referer|referrer/i.test(message || '')) return ERRORS.ipRefererBlocked;
    if (/has not been used|is disabled/i.test(message || '')) return ERRORS.accessNotConfigured;
    return 'Erro da API do YouTube' + (status ? ' (' + status + ')' : '') + (message ? ': ' + message : '.');
  }

  function bestThumb(t) {
    if (!t) return '';
    const o = t.maxres || t.standard || t.high || t.medium || t.default;
    return o ? o.url : '';
  }

  function videoThumb(id, thumbs, isShort) {
    if (isShort) {
      return { thumb: 'https://i.ytimg.com/vi/' + id + '/oardefault.jpg', fb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' };
    }
    if (thumbs && thumbs.maxres) return { thumb: thumbs.maxres.url, fb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' };
    return { thumb: 'https://i.ytimg.com/vi/' + id + '/hq720.jpg', fb: [bestThumb(thumbs), 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'].filter(Boolean).join('|') };
  }

  function toVideo(item, isShort) {
    const sn = item.snippet || {}, cd = item.contentDetails || {}, st = item.statistics || {}, ls = item.liveStreamingDetails || {};
    const live = sn.liveBroadcastContent === 'live';
    const upcoming = sn.liveBroadcastContent === 'upcoming';
    const t = videoThumb(item.id, sn.thumbnails, isShort);
    return {
      ytId: item.id,
      title: sn.title || '',
      description: sn.description || '',
      thumb: t.thumb,
      thumbFb: t.fb,
      duration: U.parseDuration(cd.duration || ''),
      views: +st.viewCount || 0,
      likes: +st.likeCount || 0,
      comments: +st.commentCount || 0,
      publishedAt: Date.parse(ls.actualStartTime || sn.publishedAt) || Date.now(),
      kind: isShort ? 'short' : live ? 'live' : upcoming ? 'premiere' : 'video',
      liveViewers: +ls.concurrentViewers || 0,
      premiereAt: upcoming ? (Date.parse(ls.scheduledStartTime) || Date.now() + 3600e3) : Date.now() + 3 * 3600e3,
      waiting: 0,
      wasLive: !live && !!ls.actualEndTime,
      music: sn.categoryId === '10',
      progress: 0,
    };
  }

  const API = {
    getKey() {
      const own = (localStorage.getItem(LS_KEY) || '').trim();
      const cfg = ((window.LUXVIEWER_CONFIG || {}).youtubeApiKey || '').trim();
      return own || cfg;
    },
    userKey() { return localStorage.getItem(LS_KEY) || ''; },
    configKey() { return ((window.LUXVIEWER_CONFIG || {}).youtubeApiKey || '').trim(); },
    setKey(k) { k && k.trim() ? localStorage.setItem(LS_KEY, k.trim()) : localStorage.removeItem(LS_KEY); },
    hasKey() { return !!this.getKey(); },

    async call(endpoint, params) {
      const key = this.getKey();
      if (!key) { const e = new Error('Configure uma chave da API do YouTube na aba Projeto para buscar canais.'); e.code = 'NO_KEY'; throw e; }
      const qs = new URLSearchParams(Object.assign({}, params, { key }));
      let res;
      try { res = await fetch(BASE + endpoint + '?' + qs.toString()); }
      catch (e) { const er = new Error('Sem conexão com a API do YouTube. Verifique sua internet.'); er.code = 'NETWORK'; throw er; }
      let data = null;
      try { data = await res.json(); } catch (e) { /* sem corpo */ }
      if (!res.ok) {
        const err = data && data.error;
        const reason = err && err.errors && err.errors[0] && err.errors[0].reason;
        const e = new Error(friendly(reason, err && err.message, res.status));
        e.code = reason || res.status;
        throw e;
      }
      return data || {};
    },

    /** Entende: nome, @handle, link do canal (/@x, /channel/UC.., /user/x, /c/x), link de vídeo ou ID UC... */
    parseInput(raw) {
      const s = String(raw || '').trim();
      if (!s) return null;
      if (/^https?:\/\//i.test(s) || /(^|\.)(youtube\.com|youtu\.be)\//i.test(s)) {
        let u = null;
        try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); } catch (e) { u = null; }
        if (u) {
          const host = u.hostname.replace(/^(www|m|music)\./, '');
          const parts = u.pathname.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } });
          if (host === 'youtu.be' && parts[0]) return { type: 'video', value: parts[0] };
          if (u.searchParams.get('v')) return { type: 'video', value: u.searchParams.get('v') };
          if ((parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'embed') && parts[1]) return { type: 'video', value: parts[1] };
          if (parts[0] && parts[0][0] === '@') return { type: 'handle', value: parts[0] };
          if (parts[0] === 'channel' && parts[1]) return { type: 'id', value: parts[1] };
          if (parts[0] === 'user' && parts[1]) return { type: 'username', value: parts[1] };
          if (parts[0] === 'c' && parts[1]) return { type: 'search', value: parts[1] };
          if (parts[0]) return { type: 'search', value: parts[0] };
        }
      }
      if (/^@\S+$/.test(s)) return { type: 'handle', value: s };
      if (/^UC[\w-]{22}$/.test(s)) return { type: 'id', value: s };
      return { type: 'search', value: s };
    },

    /** Resultado: lista de { ytId, name, handle, avatar, subscribers, videoCount } */
    async findChannels(input) {
      const p = this.parseInput(input);
      if (!p) return [];
      let ids = [];
      if (p.type === 'handle') {
        const d = await this.call('channels', { part: 'id', forHandle: p.value });
        ids = (d.items || []).map(i => i.id);
        if (!ids.length) return this.searchChannels(p.value.replace(/^@/, ''));
      } else if (p.type === 'id') {
        ids = [p.value];
      } else if (p.type === 'username') {
        const d = await this.call('channels', { part: 'id', forUsername: p.value });
        ids = (d.items || []).map(i => i.id);
        if (!ids.length) return this.searchChannels(p.value);
      } else if (p.type === 'video') {
        const d = await this.call('videos', { part: 'snippet', id: p.value });
        ids = (d.items || []).map(i => i.snippet && i.snippet.channelId).filter(Boolean);
      } else {
        return this.searchChannels(p.value);
      }
      return this.channelSummaries(ids);
    },

    async searchChannels(q) {
      const d = await this.call('search', { part: 'snippet', type: 'channel', q, maxResults: 8, regionCode: 'BR', relevanceLanguage: 'pt' });
      const ids = (d.items || []).map(i => (i.id && i.id.channelId) || (i.snippet && i.snippet.channelId)).filter(Boolean);
      return this.channelSummaries(ids);
    },

    async channelSummaries(ids) {
      ids = Array.from(new Set(ids)).slice(0, 50);
      if (!ids.length) return [];
      const d = await this.call('channels', { part: 'snippet,statistics', id: ids.join(','), maxResults: 50 });
      const map = new Map((d.items || []).map(i => [i.id, i]));
      return ids.map(id => map.get(id)).filter(Boolean).map(i => ({
        ytId: i.id,
        name: (i.snippet && i.snippet.title) || '',
        handle: (i.snippet && i.snippet.customUrl) || '',
        avatar: bestThumb(i.snippet && i.snippet.thumbnails),
        subscribers: +(i.statistics && i.statistics.subscriberCount) || 0,
        videoCount: +(i.statistics && i.statistics.videoCount) || 0,
      }));
    },

    async playlistIds(playlistId, max) {
      if (!playlistId || max <= 0) return [];
      const d = await this.call('playlistItems', { part: 'contentDetails', playlistId, maxResults: Math.min(50, max) });
      return (d.items || []).map(i => i.contentDetails && i.contentDetails.videoId).filter(Boolean);
    },

    async videoDetails(ids) {
      const out = [];
      for (let i = 0; i < ids.length; i += 50) {
        const d = await this.call('videos', { part: 'snippet,contentDetails,statistics,liveStreamingDetails', id: ids.slice(i, i + 50).join(','), maxResults: 50 });
        out.push.apply(out, d.items || []);
      }
      return out;
    },

    /** Baixa tudo de um canal: dados, foto, banner, vídeos recentes e Shorts. */
    async fetchChannel(ytId, opts) {
      opts = Object.assign({ maxVideos: 30, maxShorts: 12 }, opts || {});
      const d = await this.call('channels', { part: 'snippet,statistics,brandingSettings,contentDetails', id: ytId });
      const it = d.items && d.items[0];
      if (!it) throw new Error(ERRORS.channelNotFound);
      const sn = it.snippet || {}, stats = it.statistics || {};
      const bannerUrl = it.brandingSettings && it.brandingSettings.image && it.brandingSettings.image.bannerExternalUrl;
      const channel = {
        ytId,
        name: sn.title || '',
        handle: sn.customUrl || '',
        description: sn.description || '',
        avatar: bestThumb(sn.thumbnails),
        banner: bannerUrl ? bannerUrl + '=w2120-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj' : '',
        subscribers: +stats.subscriberCount || 0,
        videoCount: +stats.videoCount || 0,
      };
      const uploads = it.contentDetails && it.contentDetails.relatedPlaylists && it.contentDetails.relatedPlaylists.uploads;
      const tail = ytId.slice(2);
      let longIds = null, shortIds = [], usedUploads = false;
      // Playlists "escondidas" do YouTube: UULF = só vídeos longos, UUSH = só Shorts
      try { longIds = await this.playlistIds('UULF' + tail, opts.maxVideos); } catch (e) { longIds = null; }
      if (opts.maxShorts) { try { shortIds = await this.playlistIds('UUSH' + tail, opts.maxShorts); } catch (e) { shortIds = []; } }
      if (!longIds || (!longIds.length && !shortIds.length)) {
        try { longIds = await this.playlistIds(uploads, opts.maxVideos + opts.maxShorts); usedUploads = true; } catch (e) { longIds = []; }
      }
      const shortSet = new Set(shortIds);
      const all = Array.from(new Set(longIds.concat(shortIds)));
      const items = await this.videoDetails(all);
      const videos = items.map(item => {
        const isShort = shortSet.has(item.id) || (usedUploads && U.parseDuration((item.contentDetails || {}).duration) <= 60 && (item.snippet || {}).liveBroadcastContent === 'none');
        return toVideo(item, isShort);
      });
      // garante a ordem: mais recentes primeiro
      videos.sort((a, b) => b.publishedAt - a.publishedAt);
      return { channel, videos };
    },

    /** Um vídeo só (link). Com chave: dados completos. */
    async fetchVideo(videoId) {
      const items = await this.videoDetails([videoId]);
      if (!items.length) throw new Error(ERRORS.videoNotFound);
      return { video: toVideo(items[0], false), channelYtId: items[0].snippet && items[0].snippet.channelId };
    },
  };

  window.API = API;
})();
