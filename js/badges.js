/* ---------- kill icons, streaks, badges ---------- */
// Silhouettes on a 40x16 grid, drawn in the current text color.
const ICON={
  ar:'M2 6h22V4h4v2h10v2H28v1h-6l-1 5h-4l1-5h-5l-2 4H7l1-4H2z',
  smg:'M6 5h18v2h8v2h-8v1h-3v5h-4v-5h-4l-1 4H8l1-4H6z',
  sniper:'M1 7h14V5h-2V3h12v2h-3v2h17v1.5H22V10h-6l-2 4h-4l1-4H1z',
  shotgun:'M1 6h36v2h-9v2H17l-9 1-6 3z',
  lmg:'M1 5h24v1h13v2H25v1h-3v5h-8V9h-3l-1 4H6l1-4H1z',
  pistol:'M10 3h18v4H18l-1 2h-3l-1 5H8z',
  blade:'M3 8h10l2-3h2v2h14l6 2-6 1H17v2h-2l-2-2H3z',
  launcher:'M2 4h28l4-2v10l-4-2H22v5h-3v-5h-5v4h-3v-4H2z',
  bow:'M10 1c14 1 18 5 18 7s-4 6-18 7l-1-1c6-1 13-3 13-6s-7-5-13-6zM4 7.4h30V6l5 2-5 2V8.6H4z',
  chain:'M3 4h11v8H3zM6 7v2h5V7zM14 7h12v2H14zM26 4h11v8H26zM29 7v2h5V7z',
  spear:'M1 7h28V4l10 4-10 4V9H1z',
  bomb:'M10 5h18v10H10zM14 1h2v4h-2zM18 0h10v2h-8v3h-2z',
  blast:'M20 0l2 5 6-3-3 5 7 1-7 2 3 5-6-3-2 4-2-4-6 3 3-5-7-2 7-1-3-5 6 3z',
  bolt:'M22 0L12 9h6l-3 7 12-10h-7z',
  hook:'M18 0h4v9a5 5 0 0 1-10 0h3a2 2 0 0 0 4 0h-1z',
  storm:'M4 2h22v2H4zM10 7h24v2H10zM6 12h16v2H6z',
  titan:'M13 1h14v5h4v6h-4v3h-4v-4h-6v4h-4v-3H9V6h4z',
  skull:'M20 0a7 7 0 0 0-7 7c0 2 1 4 3 5v3h8v-3c2-1 3-3 3-5a7 7 0 0 0-7-7zM15.5 6h3v3h-3zM21.5 6h3v3h-3z',
  crown:'M9 14V3l6 5 5-7 5 7 6-5v11z',
  energy:'M2 6h14V4h7v2h3V5h2v1h2V5h2v1h6v4h-6v1h-2v-1h-2v1h-2v-1h-5l-1 4h-3l1-4h-5l-2 4H6l1-4H2z',
  gauntlet:'M6 4h6l2 2 2-2h6l2 4-2 5-4 2H10l-4-2-2-5 2-4zm3 3v4h3V7H9zm10 0v4h3V7h-3z',
  sawnoff:'M3 6h22v4H13l-3 2-5 3-2-2 3-4H3zM14 5h11v1H14z',
  flame:'M2 6h14v2h10l3-2 4 2-4 2-3-2H16v1h-2v4H9v-4H5l-1 3H2zM14 10h11v3H14z',
  minigun:'M2 4h11v2h10V4h15v1.5H23V7h15v1.5H23V10h15v1.5H23v-1H13v4H6v-4H2z',
  crossbow:'M10 2l4 4h14l4-4 2 2-5 4 5 4-2 2-4-4H14l-4 4-2-2 3-3H2V7h9L8 4z',
  lightning:'M2 6h18v1h6l3-3 2 2-4 2 4 2-2 2-3-3h-6v1h-5l-1 4h-3l1-4H6l-1 3H2z',
  ice:'M2 6h16v-1h10l2-2 2 2 2-1-1 3 1 3-2-1-2 2-2-2H18v-1h-5l-1 4h-3l1-4H5l-1 3H2z',
  minegun:'M2 6h12V4h8v2h12v5H22v1h-4l-1 3h-4l1-4H7l-1 3H2zM15 5h6v1h-6z',
  railgun:'M1 6h15V4h6v2h17v1.8H21v1.2h18V11H18l-1 4h-4l1-4H8l-2 4H2l1-4H1z',
  slugsg:'M1 6h15V5h18v1h5v2.5h-5V9H21v1.5h-6L8 12l-5 3-2-1 2-4H1z',
  autopistol:'M8 3h22v3.5h-4V7h-9l-1 2h-2l-2 7H8l2-7H7zM25 4h3v1.2h-3z',
  laser:'M2 6h16V4.5h5V6h5l4 1.2h6v1.6h-6L28 10h-9l-1 4h-3.5l1-4H8l-1.5 3.5H3l1-3.5H2zM20 7h7v1.5h-7z',
};
const GUNICON={ar:'ar',burst:'ar',smg:'smg',compact:'smg',sniper:'sniper',sniperL:'sniper',dmr:'sniper',shotgun:'shotgun',autosg:'shotgun',sawnoff:'sawnoff',lmg:'lmg',minigun:'minigun',pistol:'pistol',revolver:'pistol',at:'launcher',launcher:'launcher',bow:'bow',crossbow:'crossbow',spear:'spear',chain:'chain',energy:'energy',flame:'flame',lightning:'lightning',ice:'ice',minegun:'minegun',railgun:'railgun',slugsg:'slugsg',autopistol:'autopistol',laser:'laser'};
const icon=(k,label)=>`<svg class="ic" viewBox="0 0 40 16" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}><path fill="currentColor" fill-rule="evenodd" d="${ICON[k]||ICON.blast}"/></svg>`;
// Square 24x24 chunky SVG icons for powers, grenades, perks, classes, melees and shop items.
const UI_ICON={
  // Foot powers
  grapple:'M12 2l3 4h-2v6.2l4.2-3.2 2 2.4-6.2 4.8V21h-2v-4.8L4.8 11.4l2-2.4L11 12.2V6H9l3-4z',
  time:'M6 2h12v3l-4.2 5.2L18 15.5V22H6v-6.5l4.2-5.3L6 5V2zm3 2v.8l3 3.7 3-3.7V4H9zm0 16h6v-3.5l-3-3.7-3 3.7V20z',
  stim:'M14 2l-7 11h5l-2 9 8-12h-5l1-8z',
  pulse:'M12 2l2.5 7-2.5 5-2.5-5L12 2zm-6.5 6.5a8.5 8.5 0 0 0 0 11l1.7-1.7a6 6 0 0 1 0-7.6L5.5 8.5zm13 0l-1.7 1.7a6 6 0 0 1 0 7.6l1.7 1.7a8.5 8.5 0 0 0 0-11zM11 15h2v6h-2v-6z',
  phase:'M12 2l7 10-7 10-7-10 7-10zm0 4.2L8 12l4 5.8 4-5.8-4-5.8zM2 11h3v2H2v-2zm17 0h3v2h-3v-2z',
  holo:'M12 3a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 12 3zm-5 9.5c0-1.4 2.2-2.2 5-2.2s5 .8 5 2.2V14H7v-1.5zm0 3h10v1.5H7v-1.5zm1.5 3h7V20h-7v-1.5z',
  mine:'M8 4h8l4 4v8l-4 4H8l-4-4V8l4-4zm4 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM11 1h2v2.5h-2V1zm0 19.5h2V23h-2v-2.5zM1 11h2.5v2H1v-2zm19.5 0H23v2h-2.5v-2z',
  harpoon:'M19 3l2 2-3.5 3.5 2.5.5-5.5 5.5-1.2-3.2L6 18.6V21H3v-3h2.4l7.3-7.3-3.2-1.2L15 4l.5 2.5L19 3z',
  portal:'M12 2c-4.4 0-7.5 4.3-7.5 10S7.6 22 12 22s7.5-4.3 7.5-10S16.4 2 12 2zm0 3c2.5 0 4.5 3 4.5 7s-2 7-4.5 7-4.5-3-4.5-7 2-7 4.5-7zm0 3.2c-1.1 0-2 1.7-2 3.8s.9 3.8 2 3.8 2-1.7 2-3.8-.9-3.8-2-3.8z',
  titan:'M7 3h10l2 3v5l-2 2v8h-3.5v-5h-3v5H7v-8l-2-2V6l2-3zm1.5 5v2.2h7V8h-7z',
  // Grenades
  frag:'M10 2h5v2h-2v1.5h2l1.5 2v2H7.5v-2L9 5.5h2V4h-1V2zm-3 9h10v3.5l-2 3.5h-6l-2-3.5V11zm2 8.5h6V21H9v-1.5zM17 5h3v3h-2V7h-1V5z',
  smoke:'M8 10h8v11H8V10zm1.5-2h5V9.5h-5V8zM7 6a3 3 0 0 1 3-3 3.5 3.5 0 0 1 6.5 1A2.5 2.5 0 0 1 18 8H7a2 2 0 0 1 0-2z',
  flash:'M12 1l1.8 4.2L18 3l-2.2 4.2L20 9l-4.2 1.8L18 15l-4.2-2.2L12 17l-1.8-4.2L6 15l2.2-4.2L4 9l4.2-1.8L6 3l4.2 2.2L12 1zm-3 16.5h6V22H9v-4.5z',
  emp:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm1 1.5l-4.5 6.2h3.2L10.8 18l4.7-6.5h-3.3L13 6.5z',
  grav:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.6a7.4 7.4 0 1 1 0 14.8 7.4 7.4 0 0 1 0-14.8zm0 2.6a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 2.3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  // Titan bar
  dash:'M3 5l7 7-7 7v-4l3-3-3-3V5zm9 0l7 7-7 7v-4l3-3-3-3V5z',
  rocket:'M7 3l3 4v7H4V7l3-4zm10 4l3 4v7h-6v-7l3-4zM5 16h4v4H5v-4zm10 4h4v2h-4v-2z',
  firewall:'M12 2c2 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-5.5 3-7 .3 2 1.2 3 2 3-1-2.5-.8-5 0-7zM5 13c0 2.8 1.4 5 3.2 6.2C5.2 18.8 3 16.4 3 13c0-1.8.8-3.4 2-4.5V13zm14-4.5c1.2 1.1 2 2.7 2 4.5 0 3.4-2.2 5.8-5.2 6.2 1.8-1.2 3.2-3.4 3.2-6.2V8.5z',
  cluster:'M12 2l3 4v4H9V6l3-4zM4 13l3 3-1.5 4L2 18l2-5zm16 0l2 5-3.5 2L17 16l3-3zm-8 1l2.5 5h-5L12 14z',
  wave:'M3 16c2.5-6 6-9 9-9s6.5 3 9 9l-2.8 1.2C16.4 13 14.2 11 12 11s-4.4 2-6.2 6.2L3 16zm3.5-8.5L12 3l5.5 4.5-1.5 1.8L12 6.2 8 9.3 6.5 7.5z',
  shield:'M12 2l8 3.5V12c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V5.5L12 2zm0 3.2L7 7.4V12c0 3.4 2.1 6 5 7.1 2.9-1.1 5-3.7 5-7.1V7.4l-5-2.2z',
  slam:'M13 2L6 12h5l-2 10 9-11h-5l3-9h-3zM3 18h4v2.5H3V18zm14 0h4v2.5h-4V18z',
  core:'M12 1l2.8 5.2L20 5l-1.2 5.2L23 13l-5.2 2.2L19 20.5l-5.2-1.2L12 23l-1.8-3.7L5 20.5l1.2-5.3L1 13l4.2-2.8L4 5l5.2 1.2L12 1zm0 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  esmoke:'M6 15a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 17 6.5a3.5 3.5 0 0 1 1 6.8V15H6zm6.5-1l-3.5 5.2h2.6L10.5 23l4.5-6h-2.8L12.5 14z',
  eject:'M12 3l8 9h-5v5H9v-5H4l8-9zM5 19h14v2.5H5V19z',
  // Looter perks (10)
  dmg:'M12 2c2 2.5 4 5.2 4 8v10H8V10c0-2.8 2-5.5 4-8zm-2 10v6h4v-6h-4zM5 12l2-3v6l-2-3zm14 0l-2-3v6l2-3z',
  rate:'M4 6h10l3 3-3 3H4V6zm2 7h10l3 3-3 3H6v-6zM15 3h5l2 2-2 2h-5V3z',
  load:'M12 3a9 9 0 0 1 8.5 6H18a6.5 6.5 0 1 0-1.3 6.5l2 1.8A9 9 0 1 1 12 3zm6 1v5h-5l5-5z',
  spd:'M14 3l4 3-3.5 5H20l-2 4h-6l-2.5 5H5l4-7.5L5.5 9 9 6l3 2.5L14 3z',
  arm:'M6 3h12l2 4v6c0 4.2-3.2 7.2-8 8.5-4.8-1.3-8-4.3-8-8.5V7l2-4zm2 4v5c0 2.5 1.8 4.4 4 5.4 2.2-1 4-2.9 4-5.4V7H8z',
  heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z',
  head:'M11 2h2v3.2A6.8 6.8 0 0 1 18.8 11H22v2h-3.2A6.8 6.8 0 0 1 13 18.8V22h-2v-3.2A6.8 6.8 0 0 1 5.2 13H2v-2h3.2A6.8 6.8 0 0 1 11 5.2V2zm1 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
  cd:'M12 3a9 9 0 1 0 9 9h-2.5A6.5 6.5 0 1 1 12 5.5V8l4.5-3.5L12 1v2zm-1 5h2v4.6l3.2 2-1.2 1.8L11 13.8V8z',
  luck:'M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z',
  life:'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11zm-1-10.5v3h2v-3h2.5l-3.5-3.5-3.5 3.5H11z',
  // Pilot classes (8)
  pc0:'M12 2l2.4 5.5L20 8.2l-4.2 3.8 1.2 5.6L12 14.8 7 17.6l1.2-5.6L4 8.2l5.6-.7L12 2zM6 19h12v2.5H6V19z',
  pc1:'M6 3c7 1 10 5 10 9s-3 8-10 9l-1-2c5-.8 8-3.6 8-7s-3-6.2-8-7L6 3zm-3 8h15V9l4 3-4 3v-2H3v-2z',
  pc2:'M4 18L17 5l-2-1 6-2-2 6-1-2L5 19l-1-1zm8-4l6 2v4c0 1.8-1.5 3-3 3.5-1.5-.5-3-1.7-3-3.5v-6z',
  pc3:'M12 2l3 5 5-2-2 5 4 2-4 2 2 5-5-2-3 5-3-5-5 2 2-5-4-2 4-2-2-5 5 2 3-5zm0 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  pc4:'M12 2l7 6-1 10-6 4-6-4-1-10 7-6zm-4.5 8.5l4.5 2 4.5-2-1 2.5-3.5 1.5L8.5 13l-1-2.5z',
  pc5:'M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2zm-2 5.5v3.5H6.5v3H10v3.5h4V14h3.5v-3H14V7.5h-4z',
  pc6:'M8 5a4 4 0 0 1 3.8 2.8h.4A4 4 0 1 1 16 13h-1.2a2 2 0 1 0 0-4H16a2 2 0 0 0-1.7 1h-4.6A2 2 0 0 0 8 9a2 2 0 1 0 0 4h1.2v2H8a4 4 0 1 1 0-10zm4 9h2v5h2.5L12 22.5 7.5 19H10v-5h2z',
  pc7:'M4 4l5 1-1.5 1.5 4.5 4.5 4.5-4.5L15 5l5-1-1 5-1.5-1.5L13.4 11.6V18h2.6l-4 4-4-4h2.6v-6.4L6.5 7.5 5 9 4 4z',
  // Titan classes (6)
  tc0:'M4 5h4v4H4V5zm5 0h10l2 3v7l-2 2v4h-3v-4h-4v4H9v-4l-2-2V8l2-3zm1.5 4.5v2.2h7V9.5h-7z',
  tc1:'M6 3h3v3h6V3h3v4l2 2v7l-3 3v3H7v-3l-3-3V9l2-2V3zm2 7v4h2v-4H8zm3 0v4h2v-4h-2zm3 0v4h2v-4h-2z',
  tc2:'M5 2h2v7h2l3-3h3l3 3v7l-3 2v4h-6v-4l-2-2V2H5zm7 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  tc3:'M11 2h2l1.5 4.5L19 9v6l-4 3v3H9v-3l-4-3V9l4.5-2.5L11 2zm-3 9v2h3v3h2v-3h3v-2H8z',
  tc4:'M3 5h18v9l-3 4v4h-4v-3h-4v3H6v-4l-3-4V5zm3.5 3.5v3h11v-3h-11zm2 5.5v2h7v-2h-7z',
  tc5:'M9 3h6l3 3.5V11l-2.5 2.5V17l2.5 4h-3.5L13 17h-2l-1.5 4H6l2.5-4v-3.5L6 11V6.5L9 3zm-.5 5v2.2h7V8h-7z',
  // Shop items & weapons
  vest:'M7 3h3l2 3 2-3h3l3 4-2 2v12H6V9L4 7l3-4zm2 7v8h6v-8H9z',
  kit:'M4 8h4v11H4V8zm6-2h4v13h-4V6zm6 2h4v11h-4V8zM5 5h2v2H5V5zm6-2h2v2h-2V3zm6 2h2v2h-2V5z',
  smg:'M4 9h12v2h5v2h-5v1h-2v5h-3v-5H8l-1 3H5l1-3H4V9z',
  shotgun:'M2 10h20v2.5h-6v2H9l-4 1-3 2.5V10z',
  ar:'M2 10h13V8h3v2h4v2h-5v1h-3l-1 5h-2.5l.8-5H8l-1.5 3.5H4.5L5.5 13H2v-3z',
  sniper:'M1 11h8V9H8V7.5h7V9h-1v2h9v1.5h-9v1.5h-3.5l-1.5 4H6.5l1-4H1V11z',
  bow:'M6 3c7 1 10 5 10 9s-3 8-10 9l-1-2c5-.8 8-3.6 8-7s-3-6.2-8-7L6 3zm-3 8h15V9l4 3-4 3v-2H3v-2z',
  chain:'M2 8h7v8H2V8zm2 2.5v3h3v-3H4zM9 11h6v2H9v-2zm6-3h7v8h-7V8zm2 2.5v3h3v-3h-3z',
  launcher:'M2 8h16l4-2v12l-4-2h-5v4h-3v-4H7v3H4v-3H2V8z',
  energy:'M2 9h9V7h4v2h2V8h1.5v1H20V8h1.5v1H23v5h-1.5v1H20v-1h-1.5v1H17v-1h-3l-.8 4h-2.4l.7-4H8l-1.5 3.5H4.2L5.5 14H2V9z',
  // Melees (10)
  me0:'M18 3l3 3-9 9-2-2 8-10zM8 14l2 2-5 5-2-2 5-5z',
  me1:'M20 2l2 2-11 12-3-3L20 2zM6 14l4 4-2 2-1.5-1.5L4 21l-1-1 2.5-2.5L4 16l2-2z',
  me2:'M11 3h10v6h-4v12h-3V9h-3V3zM5 4h5v4H5V4z',
  me3:'M11 3h2v18h-2V3zm2 1c4.5 0 7.5 2 8 5.5-.5 3.5-3.5 5.5-8 5.5V4zM5 6h5v6H5l2-3-2-3z',
  me4:'M19 2l3 3-10 10-3-3L19 2zM7 13l4 4-4 4-4-4 4-4z',
  me5:'M6 3h12l2 3v9c0 3.5-3 6-8 7-5-1-8-3.5-8-7V6l2-3zm3 4v4h6V7H9z',
  me6:'M20 2c-2 4-5.5 8.5-10 12.5l-1.5-1.5C13 9 16.5 5 18.5 1.5L20 2zM6.5 13.5l4 4-1.2 1.2-1.3-1.3L4.5 21 3 19.5 6.5 16l-1.2-1.2 1.2-1.3z',
  me7:'M20 2c-2 4-5.5 8.5-10 12.5l-1.5-1.5C13 9 16.5 5 18.5 1.5L20 2zM6.5 13.5l4 4-1.2 1.2-1.3-1.3L4.5 21 3 19.5 6.5 16l-1.2-1.2 1.2-1.3zM8 3l-3 5h2.5L6 12l4-5.5H7.5L8 3z',
  me8:'M20 2l2 2-9 10-3-3 10-9zM7 10l7 7-1.8 1.8-2.2-2.2L6.5 20l-2.5-2.5 3.4-3.5-2.2-2.2L7 10z',
  me9:'M7 5h2.5v5H10V4h2.5v6h.5V4.5H15.5V10h.5V6H18.5v7.5c0 3.2-2.2 5.5-5.5 6.5H9.5C6.8 19 5 16.8 5 14V9.5h2V5zm1.5 9.5v2h7v-2h-7z',
  // Elemental gauntlets
  gauntlet:'M4 6h3v5h.5V5H10v6h.5V6.5H13V14c0 3-1.8 5-4.5 6H7c-2.2-1-3.5-3-3.5-5.5V8H4V6zm11 2h2.5v4h.5V6h2.5v6h.5V8.5H23V15c0 2.8-1.5 4.6-4 5.5h-1.5c-2.5-.9-4-2.7-4-5.5V10H15V8z',
  gfire:'M12 2c2.2 3.8 5.5 6 5.5 10.5A5.5 5.5 0 0 1 6.5 12.5c0-3 2-5.5 3.2-7 .3 2 1.2 3 2.3 3-1-2.5-.8-4.5 0-6.5z',
  gfrost:'M11 2h2v5.2l3.6-2.1 1 1.7-3.6 2.1 4.5 2.6-1 1.7-4.5-2.6v4.8l3.6 2.1-1 1.7-2.6-1.5V22h-2v-4.3l-2.6 1.5-1-1.7 3.6-2.1v-4.8l-4.5 2.6-1-1.7 4.5-2.6-3.6-2.1 1-1.7L11 7.2V2z',
  gsurge:'M12 2l2.6 5.6L21 8.5l-4.5 4.2 1.2 6.3L12 16l-5.7 3 1.2-6.3L3 8.5l6.4-.9L12 2zm0 6.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z',
};
const uiIcon=(k,cls)=>`<svg class="uic${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${UI_ICON[k]||UI_ICON.core}"/></svg>`;
// t = text on the medal, i = icon on the medal.
const BADGES={
  first:{n:'First blood',c:'#ff5148',i:'skull',d:'Get the first kill of a match'},
  head:{n:'Headshot',c:'#ffd24a',i:'skull',d:'Kill with a headshot'},
  x2:{n:'Double kill',c:'#5fa8e8',t:'2',d:'Two kills within 4 seconds of each other'},
  x3:{n:'Triple kill',c:'#9a7bff',t:'3',d:'Three kills in a chain'},
  x4:{n:'Quad kill',c:'#e06ad8',t:'4',d:'Four kills in a chain'},
  x5:{n:'Rampage',c:'#ff5148',t:'5+',d:'Five or more kills in a chain'},
  s5:{n:'On fire',c:'#ff8a3a',t:'5',d:'Five kills without dying'},
  s10:{n:'Unstoppable',c:'#ff5f3a',t:'10',d:'Ten kills without dying'},
  s15:{n:'Rift legend',c:'#e8b923',t:'15',d:'Fifteen kills without dying'},
  blade:{n:'Close quarters',c:'#9fd8ff',i:'blade',d:'Kill with a melee weapon'},
  back:{n:'Backstab',c:'#c0c8d0',i:'blade',d:'Kill with melee from behind'},
  long:{n:'Longshot',c:'#46c79a',i:'sniper',d:'Gun kill from 60 m or more'},
  close:{n:'Point blank',c:'#e8a05a',i:'shotgun',d:'Gun kill from under 4 m'},
  venge:{n:'Payback',c:'#ff9a8a',i:'skull',d:'Kill the last enemy who killed you'},
  titan:{n:'Iron giant',c:'#ffb04a',i:'titan',d:'Kill with your Titan'},
  tkill:{n:'Titan down',c:'#ff7a2e',i:'titan',d:'Destroy an enemy Titan'},
  hijack:{n:'Hijacker',c:'#5ff2e0',i:'titan',d:'Steal an enemy Titan'},
  term:{n:'Termination',c:'#ff5148',i:'blade',d:'Finish a Titan and its pilot with a Titan fist or sword'},
  plant:{n:'Planted',c:'#ffb02a',i:'bomb',d:'Plant the bomb'},
  defuse:{n:'Defused',c:'#3e8bff',i:'bomb',d:'Defuse the bomb'},
  boss:{n:'Boss down',c:'#ff4ad0',i:'crown',d:'Kill a looter boss'},
  win:{n:'Victory',c:'#e8b923',i:'crown',d:'Win a match'},
  clean:{n:'Flawless',c:'#5ff2e0',i:'crown',d:'Win a match without dying'},
};
const medal=b=>`<svg class="md" viewBox="0 0 48 52" aria-hidden="true"><path fill="${b.c}" d="M24 1l21 12v26L24 51 3 39V13z"/><path fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" d="M24 6l17 10v20L24 46 7 36V16z"/>${b.t?`<text x="24" y="34" text-anchor="middle" font-size="22" font-weight="700" fill="#14100a">${b.t}</text>`:`<g transform="translate(8 19.6) scale(.8)"><path fill="#14100a" fill-rule="evenodd" d="${ICON[b.i]}"/></g>`}</svg>`;
let firstBlood=true;
function award(id){const b=BADGES[id];S.badges[id]=(S.badges[id]|0)+1;P.mb[id]=(P.mb[id]|0)+1;
  if(state!=='play')return;const box=$('medals'),el=document.createElement('div');el.innerHTML=medal(b)+`<span>${b.n}</span>`;box.appendChild(el);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>el.remove(),2000)}
function resetBadges(){firstBlood=true;P.mb={};P.life=0;P.streak=0;P.lastKillT=-9;P.nem=null;$('medals').innerHTML='';$('killpop').innerHTML=''}
function killFeed(who,ic,victim,head,label){feed(`<b>${esc(who)}</b>${icon(ic,label||'eliminated')}${head?`<em>${icon('skull','headshot')}</em>`:''}<span>${esc(victim)}</span>`)}
function playerIcon(wname,tag){if(tag==='melee'||tag==='back')return 'blade';const w=WEAP[P.wi];if(P.titan||['Titanfall','Hijack','Guard fire'].includes(wname))return 'titan';if(w&&w.name===wname)return w.melee?'blade':w.gauntlet?'gauntlet':GUNICON[ARCH[w.arch].id];
  const gun=WEAP.find(x=>x.name===wname);if(gun)return gun.melee?'blade':gun.gauntlet?'gauntlet':GUNICON[ARCH[gun.arch].id];return {'Electric smoke':'bolt','Arc mine':'bolt',Grapple:'hook',Harpoon:'hook',EMP:'bolt','Fire bolt':'gauntlet','Frost bolt':'gauntlet','Thermal surge':'gauntlet'}[wname]||'blast'}
function onPlayerKill(b,head,ic,tag){
  const now=perf();P.streak=now-P.lastKillT<4?P.streak+1:1;P.lastKillT=now;P.life++;if(BOMB.on)pay('p',300);if(perk('heal')&&!P.dead)P.hp=Math.min(100,P.hp+12*perk('heal'));
  $('killpop').innerHTML=`<div>${icon(head?'skull':ic)}<span>${esc(b.name)}</span></div>`;clearTimeout(onPlayerKill.t);onPlayerKill.t=setTimeout(()=>$('killpop').innerHTML='',1600);
  if(firstBlood){firstBlood=false;award('first')}
  if(P.streak>1)award('x'+Math.min(5,P.streak));
  if(P.life===5||P.life===10||P.life===15)award('s'+P.life);
  if(P.nem===b){P.nem=null;award('venge')}
  if(b.boss)award('boss');
  if(tag)award(tag==='back'?'back':'blade');
  else if(P.titan||ic==='titan')award('titan');
  else{if(head)award('head');const d=hyp(b.p[0]-P.p[0],b.p[1]-P.p[1],b.p[2]-P.p[2]);if(Object.values(GUNICON).includes(ic)){if(d>=60)award('long');else if(d<4)award('close')}}}
const badgeRow=m=>Object.keys(BADGES).filter(k=>m[k]).map(k=>`<div title="${BADGES[k].d}">${medal(BADGES[k])}<span>${BADGES[k].n}</span><b>×${m[k]}</b></div>`).join('');
function renderBadges(){$('badges').innerHTML=Object.keys(BADGES).map(k=>{const n=S.badges[k]|0;return `<div class="${n?'':'off'}" title="${BADGES[k].d}">${medal(BADGES[k])}<span>${BADGES[k].n}</span><b>${n?'×'+n:'Locked'}</b></div>`}).join('')}
