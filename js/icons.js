/* LuxViewer — ícones (SVG). Desenhados no estilo dos ícones do YouTube. */
(function () {
  'use strict';

  // S = ícone de traço (outline), F = ícone preenchido
  const S = (inner, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const F = (inner) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${inner}</svg>`;

  const SHORTS_OUTER = 'M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.04-2 3.49.07 1.42.93 2.67 2.22 3.25.03.01 1.2.5 1.2.5L6 14.93c-1.83.97-2.53 3.24-1.56 5.07.97 1.83 3.24 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.04 1.99-3.49-.07-1.42-.94-2.68-2.23-3.25z';
  const SHORTS_INNER = 'M17.54 16.18l-8.5 4.5c-1.34.71-3.01.2-3.72-1.14-.71-1.34-.2-3.01 1.14-3.72l2.04-1.08v-1.21l-.69-.28-1.11-.46c-.99-.41-1.65-1.35-1.7-2.41-.05-1.06.52-2.06 1.46-2.56l8.5-4.5c1.34-.71 3.01-.2 3.72 1.14.71 1.34.2 3.01-1.14 3.72L15.5 9.26v1.21l1.8.74c.99.41 1.65 1.35 1.7 2.41.05 1.06-.52 2.06-1.46 2.56z';
  const PLAY_TRI = 'M10 14.65v-5.3L15 12l-5 2.65z';

  const LIKE = '<path d="M7.5 10.6V20H4.2v-9.4zM7.5 10.6l4.1-6.2c.38-.58 1.13-.79 1.76-.5.86.4 1.3 1.37 1.05 2.29l-.92 3.31h5.33c1.22 0 2.14 1.11 1.9 2.31l-1.25 6.4c-.2 1.04-1.1 1.79-2.16 1.79H7.5"/>';

  const I = {
    // ---------- masthead / navegação ----------
    menu: S('<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>'),
    search: S('<circle cx="10.4" cy="10.4" r="6.4"/><path d="M15.2 15.2 20.5 20.5"/>'),
    mic: S('<rect x="9" y="3.25" width="6" height="11" rx="3"/><path d="M5.75 11.25a6.25 6.25 0 0 0 12.5 0M12 17.5v3.25"/>'),
    bell: S('<path d="M12 3.6c-2.95 0-5.2 2.28-5.2 5.36v4.29L5 16.4v.85h14v-.85l-1.8-3.15V8.96c0-3.08-2.25-5.36-5.2-5.36z"/><path d="M9.9 19.5a2.1 2.1 0 0 0 4.2 0"/>'),
    plus: S('<path d="M12 4.5v15M4.5 12h15"/>'),
    keyboard: S('<rect x="2.75" y="6.25" width="18.5" height="11.5" rx="1.5"/><path d="M6.25 9.6h.5M9.5 9.6h.5M12.75 9.6h.5M16 9.6h.5M6.25 12.4h.5M9.5 12.4h.5M12.75 12.4h.5M16 12.4h.5M8 15h8"/>', 1.4),
    close: S('<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>'),
    moreVert: F('<circle cx="12" cy="5.6" r="1.55"/><circle cx="12" cy="12" r="1.55"/><circle cx="12" cy="18.4" r="1.55"/>'),
    moreHoriz: F('<circle cx="5.6" cy="12" r="1.55"/><circle cx="12" cy="12" r="1.55"/><circle cx="18.4" cy="12" r="1.55"/>'),
    chevronRight: S('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
    chevronLeft: S('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    chevronDown: S('<path d="M5.5 9.5 12 16l6.5-6.5"/>'),
    back: S('<path d="M20 12H4.5M10.5 5.5 4 12l6.5 6.5"/>'),

    home: S('<path d="M4.5 10.4 12 4l7.5 6.4V20h-5.25v-5.6h-4.5V20H4.5z"/>'),
    homeFill: F('<path d="M3.8 10.25 12 3.3l8.2 6.95V20.7h-6.05v-6.1h-4.3v6.1H3.8z"/>'),
    shorts: F(`<path fill-rule="evenodd" d="${SHORTS_OUTER} ${SHORTS_INNER}"/><path d="${PLAY_TRI}"/>`),
    shortsFill: F(`<path d="${SHORTS_OUTER}"/><path fill="var(--yt-bg,#0f0f0f)" d="${PLAY_TRI}"/>`),
    shortsLogo: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0033" d="${SHORTS_OUTER}"/><path fill="#fff" d="${PLAY_TRI}"/></svg>`,
    subs: S('<rect x="3.25" y="9" width="17.5" height="11.5" rx="1.5"/><path d="M6 6.25h12M8.25 3.5h7.5"/><path d="M10.5 12.25v5l4.25-2.5z"/>'),
    subsFill: F('<path d="M8.25 3h7.5v1.5h-7.5zM6 5.6h12v1.5H6zM4.75 8.4h14.5a1.5 1.5 0 0 1 1.5 1.5v9.6a1.5 1.5 0 0 1-1.5 1.5H4.75a1.5 1.5 0 0 1-1.5-1.5V9.9a1.5 1.5 0 0 1 1.5-1.5zm5.5 3.6v5.4l4.6-2.7z"/>'),
    you: S('<circle cx="12" cy="8.5" r="4"/><path d="M4.75 20.25c1.05-3.55 3.95-5.5 7.25-5.5s6.2 1.95 7.25 5.5"/>'),
    history: S('<path d="M3.75 12a8.25 8.25 0 1 0 2.5-5.9M3.75 4.75v3.75H7.5"/><path d="M12 7.75V12l3 1.9"/>'),
    playlists: S('<path d="M3.5 6.5h14.5M3.5 11.5h10M3.5 16.5h7"/><path d="M15 13.75v6.5l5.25-3.25z"/>'),
    yourVideos: S('<rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2"/><path d="M10 9v6l5-3z"/>'),
    watchLater: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.25v5l3.25 2"/>'),
    like: S(LIKE),
    dislike: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(180 12 12)">${LIKE}</g></svg>`,
    trending: S('<path d="M12 21c-3.9 0-6.75-2.7-6.75-6.4 0-3.55 2.55-5.5 3.9-7.6.55 1.7 1.4 2.6 2.4 3.05.1-3.05 1.55-5.45 3.7-7.05.1 3.55 4.5 6.15 4.5 11.4C19.75 18.2 16.2 21 12 21z"/>'),
    music: S('<path d="M9.5 17.5V5.75l10-2v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="15.25" r="2.5"/>'),
    gaming: S('<path d="M7.5 8.25h9c2.35 0 4.05 1.95 3.85 4.3l-.35 4.05c-.15 1.65-2.25 2.3-3.3 1L15 15.5H9l-1.7 2.1c-1.05 1.3-3.15.65-3.3-1L3.65 12.55C3.45 10.2 5.15 8.25 7.5 8.25z"/><path d="M8 10.75v3M6.5 12.25h3"/><circle cx="15.75" cy="11.5" r=".6"/><circle cx="17" cy="13.25" r=".6"/>'),
    podcast: S('<circle cx="12" cy="10" r="2.25"/><path d="M8.5 13.75a5 5 0 1 1 7 0M6 16.25a8.5 8.5 0 1 1 12 0"/><path d="M11 15.5h2l-.5 5h-1z"/>'),
    news: S('<rect x="3.25" y="4.25" width="14" height="15.5" rx="1.5"/><path d="M17.25 8.5h3.5v9.25a2 2 0 0 1-2 2H5M6.5 8h7.5M6.5 11.5h7.5M6.5 15h4.5"/>'),
    settings: S('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.55-2-3.45-2.4.95a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.45A7.5 7.5 0 0 0 7 6.45l-2.4-.95-2 3.45 2 1.55a7.6 7.6 0 0 0 0 3l-2 1.55 2 3.45 2.4-.95a7.5 7.5 0 0 0 2.6 1.5l.4 2.45h4l.4-2.45a7.5 7.5 0 0 0 2.6-1.5l2.4.95 2-3.45z"/>'),

    // ---------- conteúdo ----------
    check: F('<path d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5zm-1.95 14.4-4.3-4.2 1.4-1.4 2.9 2.83 6.8-6.78 1.4 1.4z"/>'),
    note: F('<path d="M12.25 3.5v9.85a3.75 3.75 0 1 0 1.75 3.15V7.25h4.25V3.5z"/>'),
    playOutline: S('<path d="M7.75 5.75v12.5L18.25 12z"/>', 2),
    play: F('<path d="M8 5.14v13.72a.75.75 0 0 0 1.14.64l10.9-6.86a.75.75 0 0 0 0-1.28L9.14 4.5A.75.75 0 0 0 8 5.14z"/>'),
    next: F('<path d="M5.5 5.9v12.2a.6.6 0 0 0 .92.5L15.5 12.5a.6.6 0 0 0 0-1L6.42 5.4a.6.6 0 0 0-.92.5zM16.5 5.5h2v13h-2z"/>'),
    volume: S('<path d="M4 9.5h3.5L12 5.25v13.5L7.5 14.5H4z"/><path d="M15.5 9a4.25 4.25 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
    cc: S('<rect x="3" y="5.25" width="18" height="13.5" rx="2"/><path d="M10.5 10.25a2.25 2.25 0 1 0 0 3.5M17 10.25a2.25 2.25 0 1 0 0 3.5"/>'),
    fullscreen: S('<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>'),
    theater: S('<rect x="2.75" y="6.25" width="18.5" height="11.5" rx="1.5"/>'),
    miniplayer: S('<rect x="2.75" y="5.25" width="18.5" height="13.5" rx="1.5"/><rect x="12" y="11.5" width="6.5" height="4.5" rx=".75" fill="currentColor"/>'),
    live: F('<path d="M7.76 16.24A5.98 5.98 0 0 1 6 12c0-1.66.67-3.16 1.76-4.24l1.42 1.42A3.96 3.96 0 0 0 8 12c0 1.1.45 2.1 1.17 2.83zm8.48 0A5.98 5.98 0 0 0 18 12c0-1.66-.67-3.16-1.76-4.24l-1.42 1.42C15.55 9.9 16 10.9 16 12c0 1.1-.45 2.1-1.17 2.83zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm8 2c0 2.21-.9 4.21-2.35 5.65l1.42 1.42A9.96 9.96 0 0 0 22 12c0-2.76-1.12-5.26-2.93-7.07l-1.42 1.42A7.97 7.97 0 0 1 20 12zM6.35 6.35 4.93 4.93A9.96 9.96 0 0 0 2 12c0 2.76 1.12 5.26 2.93 7.07l1.42-1.42A7.97 7.97 0 0 1 4 12c0-2.21.9-4.21 2.35-5.65z"/>'),
    comment: S('<path d="M4 4.75h16v11H10.25L5.75 19.5v-3.75H4z"/><path d="M8 9h8M8 12h5.25"/>'),
    bookmark: S('<path d="M6.5 3.75h11v16.5L12 16.4l-5.5 3.85z"/>'),
    share: S('<path d="M14 5.25 20.75 12 14 18.75v-3.9c-4.65 0-8.1 1.45-10.75 4.9.85-5.15 4.05-9.1 10.75-10.05z"/>'),
    download: S('<path d="M12 4.25v10.5M7.25 10.25 12 15l4.75-4.75M5 19.25h14"/>'),
    remix: S('<path d="M4 7.5h4.5c4.5 0 4.5 9 9 9H20M17 13.5l3 3-3 3M4 16.5h4.5M13.5 7.5H20M17 4.5l3 3-3 3"/>'),
    save: S('<path d="M3.5 6.5h12M3.5 11.5h12M3.5 16.5h7.5M16.5 14v6M13.5 17h6"/>'),
    link: S('<path d="M10 13.75a4 4 0 0 0 5.66.25l3.17-3.17a4 4 0 0 0-5.66-5.66L11.5 6.83"/><path d="M14 10.25a4 4 0 0 0-5.66-.25l-3.17 3.17a4 4 0 0 0 5.66 5.66l1.67-1.66"/>'),
    grid: F('<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>'),
    list: F('<path d="M4 5h4v4H4zm6 .75h10v2.5H10zM4 10h4v4H4zm6 .75h10v2.5H10zM4 15h4v4H4zm6 .75h10v2.5H10z"/>'),
    filter: S('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    sort: S('<path d="M4 7h16M7 12h10M10 17h4"/>'),
    compass: S('<circle cx="12" cy="12" r="8.75"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
    cast: S('<path d="M3.25 8.5V6.25c0-.83.67-1.5 1.5-1.5h14.5c.83 0 1.5.67 1.5 1.5v11.5c0 .83-.67 1.5-1.5 1.5H14"/><path d="M3.25 12a7.25 7.25 0 0 1 7.25 7.25M3.25 15.5a3.75 3.75 0 0 1 3.75 3.75"/><path d="M3.25 19.25h.01" stroke-width="2.4"/>'),
    messages: S('<path d="M3.25 4.25h11.5v8.25H8.5l-3.25 2.75V12.5h-2z"/><path d="M17.25 8.25h3.5v8.5h-2v2.75l-3.25-2.75H9.25v-1.6"/>'),
    createCircle: S('<circle cx="12" cy="12" r="9.25"/><path d="M12 7.6v8.8M7.6 12h8.8"/>', 1.8),
    camera: S('<rect x="2.75" y="6.25" width="13" height="11.5" rx="2"/><path d="m15.75 10.5 5.5-3.25v9.5l-5.5-3.25"/>'),

    // ---------- barra de status do celular ----------
    sWifi: F('<path d="M12 18.6 22.4 7.9C19.7 5.5 16.1 4 12 4S4.3 5.5 1.6 7.9z"/>'),
    sSignal: F('<path d="M2 21h3v-4H2zm5 0h3v-8H7zm5 0h3V9h-3zm5 0h3V4h-3z"/>'),

    // ---------- UI do editor ----------
    uiUser: S('<circle cx="12" cy="8.5" r="3.75"/><path d="M4.75 20c1-3.4 3.9-5.25 7.25-5.25S18.25 16.6 19.25 20"/>', 1.8),
    uiVideo: S('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10.25 9.25v5.5l4.5-2.75z"/>', 1.8),
    uiLayout: S('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>', 1.8),
    uiFolder: S('<path d="M3 6.75A1.75 1.75 0 0 1 4.75 5h4.1l2 2.25h8.4A1.75 1.75 0 0 1 21 9v8.25A1.75 1.75 0 0 1 19.25 19H4.75A1.75 1.75 0 0 1 3 17.25z"/>', 1.8),
    uiDesktop: S('<rect x="2.75" y="4" width="18.5" height="12.5" rx="1.75"/><path d="M8.5 20h7M12 16.5V20"/>', 1.8),
    uiPhone: S('<rect x="6.5" y="2.75" width="11" height="18.5" rx="2.5"/><path d="M10.75 18.25h2.5"/>', 1.8),
    uiBoth: S('<rect x="2" y="4.5" width="14" height="10" rx="1.5"/><path d="M5.5 18.5h6M8.5 14.5v4"/><rect x="16.5" y="8" width="5.5" height="11" rx="1.25"/>', 1.6),
    uiSun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.45 5.45l1.4 1.4M17.15 17.15l1.4 1.4M5.45 18.55l1.4-1.4M17.15 6.85l1.4-1.4"/>', 1.8),
    uiMoon: S('<path d="M20 14.5A8 8 0 0 1 9.5 4 8.25 8.25 0 1 0 20 14.5z"/>', 1.8),
    uiPanel: S('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9.5 4v16"/>', 1.8),
    uiPresent: S('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>', 1.8),
    uiTrash: S('<path d="M4.5 7h15M9.5 7V4.75h5V7M6.5 7l.85 12.25c.06.85.77 1.5 1.62 1.5h6.06c.85 0 1.56-.65 1.62-1.5L17.5 7M10 10.75v6M14 10.75v6"/>', 1.7),
    uiCopy: S('<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6A2 2 0 0 0 13.5 4H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>', 1.7),
    uiUp: S('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 1.8),
    uiDown: S('<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>', 1.8),
    uiTop: S('<path d="M5 4.5h14M12 20V9M6.5 14.5 12 9l5.5 5.5"/>', 1.8),
    uiImage: S('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.75"/><path d="m21 16-4.5-4.5L7 21"/>', 1.7),
    uiStar: S('<path d="m12 3.5 2.6 5.3 5.85.85-4.23 4.12 1 5.83L12 16.85 6.78 19.6l1-5.83-4.23-4.12 5.85-.85z"/>', 1.7),
    uiEdit: S('<path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', 1.7),
    uiDrag: F('<circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>'),
    uiShuffle: S('<path d="M3.5 7h3c5 0 6 10 11 10h3M17.5 14l3 3-3 3M3.5 17h3c1.6 0 2.7-1 3.6-2.4M13.9 9.4c.9-1.4 2-2.4 3.6-2.4h3M17.5 4l3 3-3 3"/>', 1.7),
    uiClock: S('<circle cx="12" cy="12" r="8.75"/><path d="M12 7.5V12l3 1.75"/>', 1.7),
    uiDownload: S('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>', 1.8),
    uiUpload: S('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 19.5h15"/>', 1.8),
    uiKey: S('<circle cx="8" cy="15" r="4.25"/><path d="m11 12 8.5-8.5M16.5 6.5l2.5 2.5M14.5 8.5l2 2"/>', 1.7),
    uiHelp: S('<circle cx="12" cy="12" r="8.75"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.25c-.75.35-1.2.9-1.2 1.75v.35M12 16.75h.01"/>', 1.8),
    uiSearch: S('<circle cx="10.5" cy="10.5" r="6.25"/><path d="m15.25 15.25 4.75 4.75"/>', 1.9),
    uiPlus: S('<path d="M12 5v14M5 12h14"/>', 2),
    uiRefresh: S('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.25h-4.25"/>', 1.8),
  };

  // Logo (ícone de play) — desenhado à mão, parecido com o original
  I.ytLogo = '<svg class="yt-logo-ic" viewBox="0 0 28.6 20" aria-hidden="true"><path fill="#FF0033" d="M27.97 3.12A3.58 3.58 0 0 0 25.45.6C23.22 0 14.29 0 14.29 0S5.35 0 3.12.6A3.58 3.58 0 0 0 .6 3.12C0 5.35 0 10 0 10s0 4.65.6 6.88a3.58 3.58 0 0 0 2.52 2.52C5.35 20 14.29 20 14.29 20s8.93 0 11.16-.6a3.58 3.58 0 0 0 2.52-2.52c.6-2.23.6-6.88.6-6.88s0-4.65-.6-6.88z"/><path fill="#fff" d="M11.43 14.29 18.85 10l-7.42-4.29z"/></svg>';

  window.I = I;
})();
