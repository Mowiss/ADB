let uid=0;
function dialSVG(label,ico,col,isStat){
  const id='arc'+(++uid);
  const arc=isStat?'M33 20.6 A48 48 0 0 1 108 58':'M14 76 A48 48 0 0 0 106 76';
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <circle class="ring tr" cx="60" cy="60" r="38"/>
    <path id="${id}" d="${arc}" fill="none"/>
    <text class="arc-lbl fade"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${label}</textPath></text>
    <g transform="translate(${isStat?6:12} ${isStat?8:6})" class="ico" style="stroke:${col}">${ico}</g></svg>`;
}
const COUNTERS=[
  {k:'pv',label:'Points de Vie',col:'var(--danger)',ico:'<path class="tr" d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>'},
  {k:'pc',label:'Points de Charge',col:'#a0642b',ico:'<path class="tr" d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path class="tr" d="M4 8l8 4 8-4M12 12v8"/>'},
  {k:'pa',label:'Points d\'Action',col:'var(--c-for)',ico:'<path class="tr" d="M13.5 3L5 13.5h6L10 21l8.5-11h-6z"/>'},
  {k:'pp',label:'Points d\'Armure',col:'var(--c-res)',ico:'<path class="tr" d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>'},
  {k:'pt',label:'Points de Tourment',col:'var(--c-per)',ico:'<path class="tr" d="M12.80 12.00 L12.94 12.17 L13.04 12.39 L13.09 12.65 L13.08 12.94 L12.99 13.24 L12.82 13.54 L12.58 13.81 L12.27 14.04 L11.89 14.22 L11.46 14.31 L10.99 14.32 L10.50 14.24 L10.02 14.05 L9.56 13.75 L9.14 13.35 L8.79 12.86 L8.53 12.28 L8.38 11.64 L8.35 10.96 L8.46 10.25 L8.70 9.55 L9.08 8.89 L9.60 8.28 L10.25 7.77 L11.00 7.37 L11.84 7.11 L12.74 7.00 L13.68 7.07 L14.61 7.31 L15.51 7.73 L16.34 8.32 L17.06 9.08 L17.65 9.98 L18.08 11.00 L18.31 12.11 L18.35 13.27 L18.16 14.44 L17.76 15.59 L17.14 16.67 L16.32 17.64 L15.31 18.46 L14.15 19.10 L12.86 19.53 L11.49 19.72 L10.08 19.65 L8.67 19.33 L7.33 18.74 L6.08 17.91 L4.99 16.84 L4.09 15.58 L3.43 14.14 L3.03 12.58 L2.91 10.95 L3.09 9.29 L3.58 7.67 L4.37 6.14 L5.44 4.75 L6.76 3.56"/>'},
  {k:'pe',label:'Points d\'Éveil',col:'var(--c-dex)',ico:'<path class="tr" d="M12 5a3 3 0 0 0-5.6 1.4A3 3 0 0 0 4 10.5a3 3 0 0 0 .8 4.8A3 3 0 0 0 7.5 19.5 3 3 0 0 0 12 18z"/><path class="tr" d="M12 5a3 3 0 0 1 5.6 1.4A3 3 0 0 1 20 10.5a3 3 0 0 1-.8 4.8 3 3 0 0 1-2.7 4.2A3 3 0 0 1 12 18z"/><path class="tr" d="M12 5v13M8 9.5c1.2 0 2 .6 2 1.6M16 9.5c-1.2 0-2 .6-2 1.6M8.6 14.6c1 0 1.6-.6 1.6-1.6M15.4 14.6c-1 0-1.6-.6-1.6-1.6"/>'}
];
const IC={
  book:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 7h7M8 10.5h5"/>',
  folder:'<path d="M3 6.5V19h18V8.5h-9l-2-2z"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01" stroke-width="2.6"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4v3"/>',
  box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  shield:'<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>',
  burst:'<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  chev:'<path d="M6 9l6 6 6-6"/>',
  sword:'<path d="M2.5 7.5h16.5v3.2H11.4l-1 2.1c-.3.6-.9.9-1.5.9h-.4l-1 4.8H4.2l1.7-7H2.5z"/><path d="M19 8.6h2.2M9.6 10.7v1.8"/>',
  gun:'<path d="M1.6 10.6l3.4-1.9h17.5v2.2H14l-1.3 1.6H9.6l-.9 2.3H6.6l.6-2.3H5.3L2 14.6z"/><path d="M11 12.5l.5 3.2h1.6l-.4-3.2M8.5 8.7V7h5.5v1.7M20.5 8.7V7.6"/>',
  armor:'<path d="M8 3l4 2 4-2 4 3-2 4v10H6V10L4 6z"/><path d="M12 5v15"/>',
  bag:'<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  /* icônes dessinées par Momo (DZDQ.dxf) */
  x_energy1:'<g transform="translate(3.21 3.26) scale(0.739)" stroke-width="1.69"><path d="M7.64 6.72L7.57 6.54L20.41 1.52M20.85 1.35L21.16 1.23L21.89 3.1L14.52 5.98M8.26 15.1L6.76 15.69L3.84 8.2L13.86 4.29L16.78 11.78L11.91 13.68M6.8 7.95L12.42 5.76L14.23 10.41L8.62 12.6ZM4.67 10.33L4.05 11.95L3.2 12.63L3.56 17.64L5.55 21.66L8.19 22.72L12.37 19.9L9.79 17.3M10.86 13.13L10.41 15.24L11.22 16.25L9.88 15.49L9.63 13.23M20.85 1.35L20.17 0.93L20.41 1.52M4.23 8.05L3.93 7.28L4.71 6.97L5.32 7.31L5.42 7.58M4.63 10.22L2.99 9.65L1.07 10.4L1.23 10.8L2.58 10.28L4.07 11.93M20.22 9.63L16.44 16.48L19.94 16.56L17.93 22.67L22.72 15.43L19.5 14.95Z"/><circle cx="10.41" cy="15.24" r="2.16"/></g>',
  x_energy2:'<g transform="translate(2.13 2.11) scale(0.831)" stroke-width="1.50"><path d="M9.31 10.23L16 4.78L18.61 7.98L11.92 13.44ZM7.68 13.3L4.17 9L14.5 0.57L18.87 5.93L17.71 6.88M11.02 12.33L8.95 14.03M14.99 1.18L15.51 0.76L17.36 3.02L16.84 3.45M17.4 4.13L17.75 3.84L18.69 4.99L18.33 5.28M5.36 10.46L3.78 13.31L1.56 15.12L2.26 17.44L6.44 16.14M2.89 17.25L3.15 18.15L3.97 19.94L5.19 21.65L6.62 22.92L7.2 23.22L10.58 19L8.85 18.19L7.44 17.15L7.26 16.57M3.6 11.95L1.84 13M1.84 13L1.89 13.6M1.89 13.6L3.33 13.02M3.33 13.02L3.5 13.54M4.46 12.08L3.6 11.95M6.54 13.67L6.97 15.15L7.98 15.71L7.58 14.95L7.87 13.33M19.69 10.09L15.9 16.93L19.4 17.01L17.39 23.12L22.18 15.88L18.96 15.4Z"/><circle cx="7.58" cy="14.95" r="1.65"/></g>',
  x_fire1:'<g transform="translate(3.51 3.49) scale(0.725)" stroke-width="1.72"><path d="M7.87 6.64L7.8 6.45L20.64 1.44M21.08 1.27L21.38 1.15L22.11 3.02L14.75 5.9M8.49 15.02L6.99 15.61L4.07 8.12L14.09 4.21L17.01 11.69L12.13 13.6M7.03 7.87L12.64 5.68L14.46 10.32L8.84 12.52ZM4.9 10.25L4.28 11.87L3.43 12.54L3.78 17.55L5.77 21.58L8.41 22.63L12.6 19.82L10.01 17.22M11.09 13.05L10.64 15.16L11.45 16.17L10.1 15.41L9.85 13.15M21.08 1.27L20.39 0.84L20.64 1.44M4.45 7.97L4.15 7.2L4.94 6.89L5.54 7.23L5.65 7.5M4.85 10.14L3.22 9.57L1.3 10.32L1.45 10.72L2.8 10.2L4.29 11.85M18.16 16.08L21.62 16.08L21.62 21.08L18.16 21.08ZM18.16 21.3L21.63 21.3L21.63 21.88L18.16 21.88ZM21.62 16.08L21.57 15.69L21.45 15.33L21.24 15L20.97 14.73L20.64 14.52L20.28 14.39L19.89 14.35L19.51 14.39L19.14 14.52L18.81 14.73L18.54 15L18.34 15.33L18.21 15.69L18.16 16.08M21.46 21.08L21.46 21.3M18.29 21.3L18.29 21.08"/><circle cx="10.64" cy="15.16" r="2.16"/></g>',
  x_book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8.5 7.5h7M8.5 11h5"/>',
  x_gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  x_bomb:'<circle cx="10.5" cy="14" r="7"/><path d="M15.2 8.8l2-2M16.4 5.6l1.2 1.2"/><path d="M17.6 6.4c.8-1.6 2.2-2.2 3.4-1.6"/><path d="M20.5 2.5v1.2M22.6 4.6h-1.2M21.9 2.9l-.8.8"/><path d="M7 12.2a3.6 3.6 0 0 1 2.4-2.1"/>',
  x_fire2:'<g transform="translate(3.34 3.24) scale(0.737)" stroke-width="1.70"><path d="M7.77 13.3L4.26 9L14.59 0.57L18.96 5.93L17.8 6.88M9.4 10.23L16.09 4.78L18.7 7.98L12.02 13.43ZM11.12 12.33L9.04 14.02M15.09 1.18L15.61 0.75L17.46 3.02L16.93 3.45M17.49 4.13L17.84 3.84L18.78 4.99L18.43 5.28M5.45 10.46L3.88 13.3L1.65 15.12L2.35 17.44L6.53 16.14M2.98 17.24L3.25 18.15L4.06 19.93L5.28 21.64L6.71 22.92L7.3 23.22L10.68 19L8.94 18.18L7.53 17.14L7.35 16.57M3.69 11.95L1.94 13M1.94 13L1.99 13.6M1.99 13.6L3.42 13.02M3.42 13.02L3.59 13.54M4.55 12.08L3.69 11.95M6.63 13.67L7.06 15.15L8.07 15.7L7.67 14.95L7.97 13.32M18.4 15.95L21.85 15.95L21.85 20.95L18.4 20.95ZM18.4 21.17L21.86 21.17L21.86 21.75L18.4 21.75ZM21.85 15.95L21.81 15.57L21.68 15.2L21.47 14.87L21.2 14.6L20.87 14.39L20.51 14.27L20.12 14.22L19.74 14.27L19.37 14.39L19.05 14.6L18.77 14.87L18.57 15.2L18.44 15.57L18.4 15.95M21.69 20.95L21.69 21.17M18.52 21.17L18.52 20.95"/><circle cx="7.67" cy="14.95" r="1.65"/></g>',
  x_melee1:'<g transform="translate(1.90 1.85) scale(0.848)" stroke-width="1.47"><path d="M5.82 11.62L13 18.17L12.44 18.78L5.26 12.23ZM20.2 2.94L11.17 16.51M9.23 15.85L5.67 19.76M20.2 2.94L7.5 13.16M8.33 15.03L4.79 18.91M20.2 2.94L11.24 12.75"/><circle cx="4.64" cy="19.94" r="1.04"/></g>',
  x_melee2:'<g transform="translate(3.26 3.10) scale(0.728)" stroke-width="1.72"><path d="M12.82 0.92L22.98 10.63L16.13 17.79L5.97 8.08ZM16.86 4.78L17.47 4.14L19.74 6.3L19.12 6.95M12.27 14.11L3.28 23.51L1.01 21.34L10.01 11.94M10.24 16.23L7.11 14.97M6.16 15.96L8.8 17.74M7.52 19.07L5.12 17.04M3.91 18.31L5.52 21.17M4.66 22.07L1.94 20.37M1.61 20.72L3.8 22.97"/><circle cx="16.65" cy="7.26" r="0.76"/><circle cx="12.39" cy="11.71" r="0.82"/></g>',
  x_drug:'<g transform="translate(1.35 0.97) scale(0.894)" stroke-width="1.40"><path d="M19.88 9.77L15.61 15.23L8.21 9.44L12.49 3.98L12.63 3.8L12.79 3.63L12.95 3.47L13.12 3.31L13.3 3.17L13.49 3.03L13.68 2.9L13.88 2.78L14.08 2.68L14.29 2.58L14.5 2.49L14.72 2.41L14.94 2.35L15.16 2.29L15.39 2.25L15.62 2.21L15.85 2.19L16.08 2.18L16.31 2.18L16.54 2.19L16.77 2.22L17 2.25L17.22 2.29L17.45 2.35L17.67 2.42L17.88 2.5L18.1 2.59L18.3 2.68L18.51 2.79L18.71 2.91L18.9 3.04L19.08 3.18L19.26 3.33L19.43 3.48L19.59 3.64L19.75 3.81L19.89 3.99L20.03 4.18L20.16 4.37L20.28 4.57L20.39 4.77L20.48 4.98L20.57 5.19L20.65 5.41L20.71 5.63L20.77 5.86L20.82 6.08L20.85 6.31L20.87 6.54L20.88 6.77L20.88 7L20.87 7.23L20.85 7.46L20.81 7.69L20.77 7.92L20.71 8.14L20.64 8.36L20.56 8.58L20.48 8.79L20.38 9L20.27 9.2L20.15 9.4L20.02 9.59Z" fill="currentColor" stroke="none" opacity=".45"/><path d="M3.93 14.9L12.49 3.98M19.88 9.77L11.33 20.69M19.88 9.77L20.26 9.22L20.55 8.62L20.75 7.98L20.86 7.32L20.88 6.65L20.8 5.98L20.62 5.33L20.36 4.72L20.01 4.14L19.58 3.63L19.08 3.18L18.53 2.8L17.92 2.51L17.28 2.31L16.62 2.2L15.95 2.18L15.29 2.27L14.64 2.44L14.02 2.71L13.45 3.06L12.94 3.48L12.49 3.98M3.93 14.9L3.56 15.45L3.27 16.06L3.06 16.7L2.95 17.36L2.94 18.03L3.02 18.69L3.19 19.34L3.46 19.96L3.81 20.53L4.24 21.04L4.73 21.49L5.29 21.87L5.89 22.16L6.53 22.36L7.19 22.47L7.86 22.49L8.53 22.41L9.18 22.23L9.79 21.97L10.36 21.62L10.88 21.19L11.33 20.69M8.21 9.44L15.61 15.23"/></g>',
  x_armor:'<g transform="translate(0.75 0.67) scale(0.928)" stroke-width="1.35"><path d="M14.97 4.37L17.42 4.37M17.42 10.12L17.42 20.05L6.83 20.05L6.83 10.12M6.83 4.37L9.28 4.37M6.83 10.12L4.47 11.78L1.76 7.94L6.83 4.37M12.12 7.22L12.62 7.17L13.1 7.04L13.55 6.83L13.95 6.55L14.3 6.2L14.59 5.79L14.8 5.34L14.92 4.86L14.97 4.37M9.28 4.37L9.32 4.86L9.45 5.34L9.66 5.79L9.94 6.2L10.3 6.55L10.7 6.83L11.15 7.04L11.63 7.17L12.12 7.22M12.12 7.22L12.12 20.05M17.42 10.12L19.77 11.78L22.48 7.94L17.42 4.37"/></g>',
  grid4:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  knife:'<path d="M20 4c-3.5.3-7.5 3-10 6.5l3.5 3.5C17 11.5 19.7 7.5 20 4z"/><path d="M8.7 11.8l3.5 3.5M10.4 13.6l-6.4 6.4"/>',
  greatsword:'<path d="M20.5 3.5l-.6 3.4-9.6 9.6-2.8-2.8 9.6-9.6z"/><path d="M5.6 11.8l6.6 6.6M8.9 15.1l-5.4 5.4"/>',
  ray1:'<path d="M2.5 8.8h9.3v4.4H9l-1 5.3H5.3l1-5.3H2.5z"/><circle cx="14.6" cy="11" r="2.7"/><path d="M19.6 9.4l1.9-1M20 11h2.2M19.6 12.6l1.9 1"/>',
  ray2:'<path d="M1.5 9h11v4H8.8l-1 4.2H5.4l.9-4.2H3.2L1.5 14.5z"/><path d="M4.5 9V7.3h5.5V9"/><circle cx="15.3" cy="11" r="2.6"/><path d="M20 9.4l1.9-1M20.4 11h2.1M20 12.6l1.9 1"/>',
  medkit:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4.8h6V7M12 10.5v6M9 13.5h6"/>',
  pill:'<path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/>',
  misc:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>',
  dna:'<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8.5 7h7M8.5 17h7M10 12h4"/>',
  star:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'
};
const svgI=(k,col,sw=1.7)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${col||'currentColor'}" style="color:${col||'currentColor'}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const ITEM_TYPES={
  melee1:{label:'Corps à corps 1 main',hint:'Couteau, matraque, lame…',ico:'x_melee1',col:'#d23b3b',w:'melee',h:1},
  melee2:{label:'Corps à corps 2 mains',hint:'Batte, grande lame… occupe les deux mains.',ico:'x_melee2',col:'#d23b3b',w:'melee',h:2},
  fire1:{label:'Arme à feu 1 main',hint:'Pistolet, revolver…',ico:'x_fire1',col:'#e07b1a',w:'fire',h:1},
  fire2:{label:'Arme à feu 2 mains',hint:'Fusil, mitrailleuse… occupe les deux mains.',ico:'x_fire2',col:'#e07b1a',w:'fire',h:2},
  energy1:{label:'Arme à énergie 1 main',hint:'Pistolet laser, plasma…',ico:'x_energy1',col:'#16a0c8',w:'energy',h:1},
  energy2:{label:'Arme à énergie 2 mains',hint:'Fusil à énergie… occupe les deux mains.',ico:'x_energy2',col:'#16a0c8',w:'energy',h:2},
  armor:{label:'Armure',hint:'Ajoute des PP, se porte sur une zone.',ico:'x_armor',col:'#4c5bd4'},
  care:{label:'Soin',hint:'Bandage, sérum, attelle…',ico:'medkit',col:'#e0558f',cat:'care'},
  drug:{label:'Drogue / stimulant',hint:'Effet ponctuel, pèse sur la charge.',ico:'x_drug',col:'#9a4fc9',cat:'drug'},
  book:{label:'Livre',hint:'Un texte à lire, avec sa couverture.',ico:'x_book',col:'#3a63b8',cat:'book'},
  misc:{label:'Divers',hint:'Objet transporté, pèse sur la charge.',ico:'misc',col:'#8a6040'},
  backpack:{label:'Sac',hint:'Ajoute de la capacité de charge (PC+).',ico:'bag',col:'#6f8a2a'}
};
const CYB_TYPES={
  cybernetic:{label:'Cybernétique',hint:'Implant ou prothèse.',ico:'chip',col:'#5b6b80'},
  mutation:{label:'Mutation',hint:'Transformation du corps.',ico:'dna',col:'var(--c-cha)'},
  particularity:{label:'Particularité',hint:'Trait, talent, défaut.',ico:'star',col:'var(--c-for)'}
};
const typeKey=it=>isWeapon(it)?(['melee','fire','energy'].includes(it.cat)?it.cat:'fire')+((it.hands||1)===2?'2':'1'):(it.itemType==='misc'&&['care','drug','book'].includes(it.cat)?it.cat:it.itemType);

function buildStatic(){
  $('f-race').innerHTML=Object.keys(RACES).map(r=>`<option value="${r}">${RACE_LABEL[r]}</option>`).join('');
  $('counters').innerHTML=COUNTERS.map(c=>`<div class="dial" id="d-${c.k}">${dialSVG(c.label,c.ico,c.col,false)}
     <div class="center-v fade"><div class="big" id="v-${c.k}"></div>${
       ['pv','pt','pe'].includes(c.k)?`<div class="pm"><button type="button" data-pm="${c.k}" data-d="-1" title="Retirer 1">−</button><button type="button" data-pm="${c.k}" data-d="1" title="Ajouter 1">+</button></div>`:`<div class="calc" id="c-${c.k}"></div>`}</div></div>`).join('');
  $('stats').innerHTML=STATS.map(s=>{const I=STAT_INFO[s];return `<div class="dial stat" id="s-${s}">${dialSVG(I.name.toUpperCase(),I.ico.replace(/<(path|circle)/g,'<$1 class="tr"'),I.col,true)}
     <div class="center-v fade"><input class="big statin" type="text" inputmode="numeric" maxlength="2" id="sc-${s}" aria-label="${I.name}"><div class="big eff" id="sv-${s}"></div>
       <button class="rollb" type="button" data-roll="${s}" title="Lancer ${I.name}" aria-label="Lancer ${I.name}">${svgI('dice')}</button></div>
     <div class="base fade" id="sb-${s}"></div></div>`;}).join('');
  // zones du corps
  buildZones();
  // le masque des mains ne touche que la silhouette : le cercle et le carré restent entiers
  { const v=document.querySelector('.vit'), g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('class','vit');
    [...v.children].filter(e=>e.tagName==='circle'||e.tagName==='rect').forEach(e=>g.appendChild(e)); v.before(g); v.setAttribute('mask','url(#handmask)'); v.id='vitbody';
    SIL_BASE={body:v.innerHTML,zones:ZONE_GEO,armor:ARMOR_PATH}; }
  ['#zones','#armor'].forEach(q=>document.querySelector(q).setAttribute('mask','url(#handmask)'));
  document.querySelectorAll('svg.ttl text').forEach(t=>{ const s=t.textContent; t.innerHTML=[...s].map(ch=>`<tspan>${ch===' '?'&#160;':esc(ch)}</tspan>`).join(''); });
}
function buildZones(){
  $('zones').innerHTML=ZONES.map(z=>{const g=ZONE_GEO[z];
    return g.el==='ellipse'?`<ellipse class="zone" data-zone="${z}" cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}"/>`:`<polygon class="zone" data-zone="${z}" points="${g.pts}"/>`;}).join('');
  $('clips').innerHTML=ZONES.map((z,i)=>`<clipPath id="clip-${i}"><polygon points="${ZONE_GEO[z].clip}"/></clipPath>`).join('')
    +ARM_Z.slice(0,4).map((a,i)=>`<clipPath id="clipa-${i}">${ARM_PARTS[a].map(z=>`<polygon points="${ZONE_GEO[z].clip}"/>`).join('')}</clipPath>`).join('')
    +`<clipPath id="clip-wrist"><rect x="${HFX().w[0]}" y="-50" width="${HFX().w[1]-HFX().w[0]}" height="1100"/></clipPath><clipPath id="clipy-all"><rect x="-50" y="-50" width="1010" height="1090"/></clipPath><clipPath id="clipy-b"><rect x="-50" y="-50" width="1010" height="${ANKLE+50}"/></clipPath><clipPath id="clipy-p"><rect x="-50" y="${ANKLE}" width="1010" height="300"/></clipPath>`;
}
// silhouette de la race (Elfe : oreilles…) ; zones, os et contour d'armure suivent
/* poings fermés par race : masque de la main ouverte, poing (dessin humain) recalé sur le poignet [x,y] avec une échelle sx,sy ; w = poignets (fin de l'armure) */
/* j = extrémités du trait de peau de l'avant-bras à la coupure du masque : petit raccord jusqu'à l'ouverture du poing ; noSkin = pas de contour (droïde) */
const HAND_FX={humain:{w:[158,752]}, droide:{w:[158,752],noSkin:true},
  troll:{w:[131,769],G:{m:[24,250,107,115],wr:[125,304.3],s:[1.75,2.3],j:[131,279.2,329.4]},D:{m:[769,250,117,115],wr:[775,304.3],s:[1.75,2.3],j:[769,278.6,330.1]}}};
const HFX=()=>HAND_FX[curSil]||HAND_FX.humain;
function applyHands(){ const H=HFX();
  ['G','D'].forEach(k=>{ const mk=$('mk-'+k), f=$('fist-'+k), c=H[k];
    if(!mk.dataset.m) { mk.dataset.m=[mk.getAttribute('x'),mk.getAttribute('y'),mk.getAttribute('width'),mk.getAttribute('height')].join(','); f.dataset.t=f.getAttribute('transform')||''; }
    const m=c?c.m:mk.dataset.m.split(',');
    ['x','y','width','height'].forEach((a,i)=>mk.setAttribute(a,m[i]));
    if(!c){ f.dataset.t?f.setAttribute('transform',f.dataset.t):f.removeAttribute('transform'); f.style.removeProperty('--fk'); const j=f.querySelector('.fj'); if(j) j.remove(); return; }
    const [sx,sy]=c.s,[wx,wy]=c.wr; f.style.setProperty('--fk',(sx+sy)/2);
    f.setAttribute('transform',k==='G'?`matrix(${sx} 0 0 ${sy} ${wx-154*sx} ${wy-308.35*sy})`:`matrix(${-sx} 0 0 ${sy} ${wx+154*sx} ${wy-308.35*sy})`);
    // raccord : du bord du trait de peau (coordonnées race) à l'ouverture du poing (154,298.4)/(154,318.3) dans le repère du poing
    if(c.j){ const iy=y=>308.35+(y-wy)/sy; let j=f.querySelector('.fj'); if(!j){ j=document.createElementNS('http://www.w3.org/2000/svg','path'); j.setAttribute('class','fo fj'); f.appendChild(j); }
      const jx=(154+Math.abs(c.j[0]-wx)/sx).toFixed(2);   // bord du masque, côté avant-bras
      j.setAttribute('d',`M${jx} ${iy(c.j[1]).toFixed(2)}L154 298.4M${jx} ${iy(c.j[2]).toFixed(2)}L154 318.3`); } }); 
  document.getElementById('fists').classList.toggle('noskin',!!H.noSkin); }
function applySilhouette(race){ const k=SILS[race]?race:'humain'; if(k===curSil||!SIL_BASE) return; curSil=k;
  const S=k==='humain'?SIL_BASE:SILS[k]; $('vitbody').innerHTML=S.body; ZONE_GEO=S.zones; ARMOR_PATH=S.armor; applyHands(); buildZones(); }
/* Fiche imprimable (A4) : construite à la demande puis imprimée ; « Enregistrer au format PDF » dans la fenêtre d'impression */
function printSheet(){
  const D=derive(C), e=esc, R=RACES[C.race];
  // copie de la silhouette avec des identifiants à part (masques, découpes)
  let fig=$('body').outerHTML.replace(/\sid="([^"]+)"/g,' id="$1-p"').replace(/url\(#([^)]+)\)/g,'url(#$1-p)').replace(/href="#([^"]+)"/g,'href="#$1-p"');
  const zoneOf=it=>isWeapon(it)?(handsOf(it).length===2?'Deux mains':handsOf(it)[0]||'—'):(it.zone==='Combi'?'Combinaison':it.zone==='Équip'?'Équipement':it.zone||'—');
  const rowI=it=>{ const T=ITEM_TYPES[typeKey(it)]||ITEM_TYPES.misc, w=isWeapon(it), d=diceOf(it);
    return `<tr><td><b>${e(it.name||'Sans nom')}</b><br><small>${T.label}</small></td><td>${e(it.itemType==='backpack'?'—':zoneOf(it))}</td><td>${e(it.stat||'—')}</td><td>${w&&it.stat?`${d.total} D`:+it.diceBonus?`${+it.diceBonus>0?'+':''}${+it.diceBonus} D`:'—'}</td><td>${w?(it.successThreshold||8)+'+':'—'}</td><td>${+it.weight?(it.itemType==='backpack'?'+':'−')+it.weight:'—'}</td><td>${it.itemType==='armor'?(+it.armorPoints||0):'—'}</td><td>${w&&it.bastosCost&&it.bastosCost!=='-'?e(it.bastosCost):'—'}</td><td>${e(it.specialAbility||'')}</td></tr>`; }, rowsI=C.inventory.map(rowI).join('');
  const rowsC=C.cybernetics.map(c=>{ const T=CYB_TYPES[c.type]||CYB_TYPES.particularity, d=diceOf(c);
    return `<tr><td><b>${e(c.name||'Sans nom')}</b><br><small>${T.label}</small></td><td>${e(c.bodyPart||'Non placée')}</td><td>${e(c.stat||'—')}</td><td>${c.stat?`${d.total} D`:'—'}</td><td>${c.stat?(c.successThreshold||8)+'+':'—'}</td><td>${c.type==='cybernetic'&&+c.weight?'−'+c.weight:'—'}</td><td>${e(c.ability||'')}</td></tr>`; }).join('');
  const fx=fxBubbles().sort((a,b)=>(b.k==='race')-(a.k==='race')).map(b=>`<li${b.k==='race'?' class="ps-race"':''}><b>${e(b.name)}</b> <small>${e(b.sub)}</small>${b.desc?` — ${e(b.desc)}`:''}</li>`).join('');
  const stats=STATS.map(s=>{ const I=STAT_INFO[s], base=C.stats[s]||0, v=D.r[s]; return `<div class="ps-stat"><span>${I.name}</span><b>${v}</b>${v!==base?`<small>base ${base}</small>`:''}</div>`; }).join('');
  const ctr=[['Points de Vie',`${C.pv} / ${D.pvMax}`],['Points de Charge',`${D.pc} / ${D.pcMax}`],['Points d\'Action',D.pa],['Points d\'Armure',D.pp],['Points de Tourment',C.pt],['Points d\'Éveil',C.pe]]
    .map(([k,v])=>`<div class="ps-stat"><span>${k}</span><b>${v}</b></div>`).join('');
  const nI=C.inventory.length, nC=C.cybernetics.length, rI=Math.max(nI,11), rC=Math.max(nC+1,5,18-rI);   /* tout tient sur un recto : identité, stats, inventaire, améliorations */
  const blank=(n,c)=>Array.from({length:Math.max(0,n)},()=>`<tr class="ps-blank">${'<td></td>'.repeat(c)}</tr>`).join('');   /* lignes vides à remplir au crayon */
  const cg=a=>'<colgroup>'+a.map(w=>`<col style="width:${w}%">`).join('')+'</colgroup>', COLI=cg([24,10,7,8,7,6,6,8,24]), COLC=cg([24,13,7,8,8,7,33]);
  const BK=C.bankInventory||[], bankRows=BK.map(rowI).join('')+blank(Math.max(4,30-BK.length),9);
  const CUP='<svg viewBox="0 0 24 24" fill="none" stroke="#8a6a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg>';
  const fame=(C.fame||[]).filter(f=>!(C.fameGone||[]).includes(f.id)).slice().sort((a,b)=>a.at-b.at).map(f=>`<div class="ps-ft"><div class="ps-fi">${f.img?`<img src="${f.img}" alt="">`:CUP}</div><div class="ps-fx2"><small>${new Date(f.at).toLocaleDateString('fr-FR')}</small><b>${e(f.title||'')}</b>${f.desc?`<p>${e(f.desc)}</p>`:''}${f.pe?`<i>${f.pe} PE</i>`:''}</div></div>`).join('');
  const notes=(C.notes||[]).filter(n=>(n.title&&n.title!=='Nouvelle entrée')||n.content).map(n=>`<div class="ps-note"><b>${e(n.title||'')}</b>${n.mjId?' <small>Maître du destin</small>':''}<p>${e(n.content||'')}</p></div>`).join('');
  $('printsheet').innerHTML=`<div class="ps">
    <header class="ps-head"><div class="ps-photo">${C.photo?`<img src="${C.photo}" alt=""${C.photoCrop?` style="position:absolute;left:${-C.photoCrop.l*100}%;top:${-C.photoCrop.t*100}%;width:${C.photoCrop.w*100}%;height:${C.photoCrop.h*100}%;object-fit:fill"`:''}>`:''}</div><div><div class="ps-brand">ALDEBARAN</div><h1>${e(C.name||'Sans nom')}</h1><div class="ps-sub">${e(RACE_LABEL[C.race]||'')}${C.sexe?'':''}</div></div>
      <div class="ps-money"><span>Bastos</span><b>${(+C.bastos||0).toLocaleString('fr-FR')} ₿</b></div></header>
    <div class="ps-top"><div class="ps-left"><h2>Statistiques</h2><div class="ps-grid">${stats}</div><h2>Décompte</h2><div class="ps-grid">${ctr}</div>
      </div><div class="ps-fig">${fig}</div></div>
    <h2>Inventaire</h2>${rowsI?`<table class="ps-t ps-ti">${COLI}<thead><tr><th>Objet</th><th>Zone</th><th>Stat</th><th>Dés</th><th>Seuil</th><th>PC</th><th>PP</th><th>₿</th><th>Effets &amp; description</th></tr></thead><tbody>${rowsI}${blank(rI-nI,9)}</tbody></table>`:`<table class="ps-t ps-ti">${COLI}<thead><tr><th>Objet</th><th>Zone</th><th>Stat</th><th>Dés</th><th>Seuil</th><th>PC</th><th>PP</th><th>₿</th><th>Effets &amp; description</th></tr></thead><tbody>${blank(rI,9)}</tbody></table>`}
    <h2>Améliorations</h2><table class="ps-t ps-ti">${COLC}<thead><tr><th>Amélioration</th><th>Zone</th><th>Stat</th><th>Dés</th><th>Seuil</th><th>PC</th><th>Effets &amp; description</th></tr></thead><tbody><tr class="ps-racer"><td><b>${e(R.name)}</b><br><small>Trait racial · ${e(RACE_LABEL[C.race]||'')}</small></td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>${e(R.desc)}</td></tr>${rowsC}${blank(rC-nC-1,7)}</tbody></table>
    <h2 class="ps-fh">Banque</h2><div class="ps-bk"><span>Bastos au coffre</span><b>${(+C.bankBastos||0)?(+C.bankBastos).toLocaleString('fr-FR')+' ₿':''}</b></div>
    <table class="ps-t ps-ti">${COLI}<thead><tr><th>Objet au coffre</th><th>Zone</th><th>Stat</th><th>Dés</th><th>Seuil</th><th>PC</th><th>PP</th><th>₿</th><th>Effets &amp; description</th></tr></thead><tbody>${bankRows}</tbody></table>
    ${notes?`<h2 class="ps-fh">Notes</h2>${notes}`:''}
    ${fame?`<h2 class="ps-fh">Succès</h2><div class="ps-fame">${fame}</div>`:''}
    <footer>Fiche imprimée le ${new Date().toLocaleDateString('fr-FR')}</footer></div>`;
  const go=()=>{ try{ window.print(); }catch(err){ toast("L'impression n'est pas disponible ici."); } };
  if(!fame){ go(); return; }
  const P=[...$('printsheet').querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{ i.onload=i.onerror=r; })).filter(Boolean)
    ;
  Promise.race([Promise.all(P),new Promise(r=>setTimeout(r,2500))]).then(go);
}
/* le nom du personnage alterne entre le français et son écriture narakéenne */
const Duploye = (() => {
  // t: l=ligne (a=angle, l=longueur) · a=arc (a=tangente de départ, s=balayage, r=rayon) · o=cercle (r)
  // d:1 = signe pointé ; tailles en unités (1 = longueur du P)
  const DEF_SIGNS = [
    {id:'P', lab:'P', g:'Consonnes', ex:'pa', t:'l', a:90, l:1, k:'p', u:0x1BC02},
    {id:'T', lab:'T', g:'Consonnes', ex:'ta', t:'l', a:0, l:1, k:'t', u:0x1BC03},
    {id:'F', lab:'F', g:'Consonnes', ex:'fa, ph', t:'l', a:60, l:1.05, k:'f', u:0x1BC04},
    {id:'K', lab:'K', g:'Consonnes', ex:'ca, qu, k', t:'l', a:120, l:1.05, k:'k', u:0x1BC05},
    {id:'L', lab:'L', g:'Consonnes', ex:'la', t:'l', a:-45, l:1.3, k:'l', u:0x1BC06},
    {id:'B', lab:'B', g:'Consonnes', ex:'ba', t:'l', a:90, l:2, k:'b', u:0x1BC07},
    {id:'D', lab:'D', g:'Consonnes', ex:'da', t:'l', a:0, l:2, k:'d', u:0x1BC08},
    {id:'V', lab:'V', g:'Consonnes', ex:'va', t:'l', a:60, l:2.1, k:'v', u:0x1BC09},
    {id:'G', lab:'G', g:'Consonnes', ex:'ga, gu', t:'l', a:120, l:2.1, k:'g', u:0x1BC0A},
    {id:'R', lab:'R', g:'Consonnes', ex:'ra', t:'l', a:-45, l:2.6, k:'r', u:0x1BC0B},
    {id:'M', lab:'M', g:'Arcs', ex:'ma', t:'a', a:180, s:-180, r:.62, k:'m', u:0x1BC19},
    {id:'N', lab:'N', g:'Arcs', ex:'na', t:'a', a:0, s:180, r:.62, k:'n', u:0x1BC1A},
    {id:'CH', lab:'CH', g:'Arcs', ex:'chat', t:'a', a:-90, s:180, r:.7, k:'c', u:0x1BC1B},
    {id:'S', lab:'S', g:'Arcs', ex:'sa, ce, ç', t:'a', a:90, s:-180, r:.7, k:'s', u:0x1BC1C},
    {id:'GN', lab:'GN', g:'Arcs', ex:'agneau', t:'a', a:0, s:180, r:.62, d:1, k:'h', u:0x1BC22},
    {id:'JH', lab:'J', g:'Arcs', ex:'ja, ge', t:'a', a:-90, s:180, r:.7, d:1, k:'j', u:0x1BC23},
    {id:'Z', lab:'Z', g:'Arcs', ex:'za, rose', t:'a', a:90, s:-180, r:.7, d:1, k:'z', u:0x1BC25},
    {id:'A', lab:'A', g:'Voyelles', ex:'a, à', t:'o', r:.2, k:'a', u:0x1BC41},
    {id:'O', lab:'O', g:'Voyelles', ex:'o, au, eau', t:'o', r:.3, k:'o', u:0x1BC44},
    {id:'OU', lab:'OU', g:'Voyelles', ex:'ou', t:'o', r:.3, d:1, k:'w', u:0x1BC5B},
    {id:'I', lab:'I', g:'Voyelles', ex:'i, y', t:'a', a:180, s:-180, r:.17, k:'i', u:0x1BC46},
    {id:'E', lab:'É', g:'Voyelles', ex:'é, è, ai', t:'a', a:90, s:-180, r:.2, k:'e', u:0x1BC47},
    {id:'U', lab:'U', g:'Voyelles', ex:'u', t:'a', a:90, s:-90, r:.5, k:'u', u:0x1BC51},
    {id:'EU', lab:'EU', g:'Voyelles', ex:'eu, œu, e', t:'a', a:0, s:-90, r:.5, k:'y', u:0x1BC52},
    {id:'AN', lab:'AN', g:'Nasales', ex:'an, en', t:'a', a:-90, s:90, r:.3, k:'1', u:0x1BC64},
    {id:'ON', lab:'ON', g:'Nasales', ex:'on', t:'a', a:0, s:-90, r:.3, k:'2', u:0x1BC62},
    {id:'IN', lab:'IN', g:'Nasales', ex:'in, ain', t:'a', a:0, s:90, r:.3, k:'3', u:0x1BC63},
    {id:'UN', lab:'UN', g:'Nasales', ex:'un', t:'a', a:90, s:-90, r:.3, k:'4', u:0x1BC61},
  ];
  const N = (id, lab, g, ex, c, k) => ({id, lab, g, ex, t:'p', c, k});
  const NARA_SIGNS = [
    N('P','P','Lames','pa','r .3 -1; r .3 1','p'),
    N('T','T','Lames','ta','r .3 1; r .3 -1','t'),
    N('K','K','Lames','ca, qu','r .12 -1.5; r .45 1.5','k'),
    N('B','B','Lames','ba','r .3 -1; t -90 .35; r .3 1','b'),
    N('D','D','Lames','da','r .3 1; t 90 .35; r .3 -1','d'),
    N('G','G','Lames','ga, gu','r .12 -1.5; t -60 .35; r .45 1.5','g'),
    N('F','F','Croissants','fa, ph','c .3 -1.3 .6 0','f'),
    N('S','S','Croissants','sa, ce','c .3 1.3 .6 0','s'),
    N('CH','CH','Croissants','chat','c .2 -1.1 .4 0; c .2 1.1 .4 0','c'),
    N('V','V','Croissants','va','c 0 -.65 .3 -.65; t -90 .35; c .3 0 .3 .65','v'),
    N('Z','Z','Croissants','za, rose','c 0 .65 .3 .65; t 90 .35; c .3 0 .3 -.65','z'),
    N('JH','J','Croissants','ja, ge','c .2 -1.1 .4 0; c .2 1.1 .4 0; t -40 .35','j'),
    N('L','L','Boucles','la','r .15 0; a 0 -360 .3; r .45 0','l'),   /* sortie allongée : le signe suivant part après la boucle, pas dessus */
    N('R','R','Boucles','ra','r .15 0; a 0 360 .3; r .45 0','r'),
    N('M','M','Boucles','ma','r .1 -1.1; a -80 330 .16; r .12 1.1','m'),
    N('N','N','Boucles','na','r .1 1.1; a 80 -330 .16; r .12 -1.1','n'),
    N('GN','GN','Boucles','agneau','r .1 1.1; a 80 -330 .16; r .12 -1.1; d -90 .45','h'),
    N('A','A','Voyelles','a, à','r .16 0; d -90 .5; r .16 0','a'),
    N('E','É','Voyelles','é, è, ai','r .16 0; d 90 .5; r .16 0','e'),
    N('I','I','Voyelles','i, y','r .16 0; t -90 .5; r .16 0','i'),
    N('U','U','Voyelles','u','r .16 0; t 90 .5; r .16 0','u'),
    N('EU','EU','Voyelles','eu, e','r .16 0; d -90 .5; d 90 .5; r .16 0','y'),
    N('O','O','Voyelles','o, au','r .16 0; o .14 -90 .62; r .16 0','o'),
    N('OU','OU','Voyelles','ou','r .16 0; o .14 90 .62; r .16 0','w'),
    N('AN','AN','Nasales','an, en','r .16 0; t -65 .5; t -115 .5; r .16 0','1'),
    N('ON','ON','Nasales','on','r .16 0; o .14 -90 .62; d -90 .62; r .16 0','2'),
    N('IN','IN','Nasales','in, ain','r .16 0; t -90 .5; d -90 .78; r .16 0','3'),
    N('UN','UN','Nasales','un','r .16 0; t 65 .5; t 115 .5; r .16 0','4'),
  ];
  const ALPHABETS = {nara:{nom:'Narakéen', signs:NARA_SIGNS}, duploye:{nom:'Duployé', signs:DEF_SIGNS}};
  let SIGNS = NARA_SIGNS.map(s => ({...s}));
  let SG = {};
  const reindex = () => { SG = {}; SIGNS.forEach(s => SG[s.id] = s); };
  reindex();
  const VOWELS = new Set(['A','O','OU','I','E','EU','U','AN','ON','IN','UN']);

  /* ---------- Phonétique française → codes ---------- */
  const VW = 'aeiouyàâäéèêëîïôöûùüœæ';
  const isV = ch => !!ch && VW.includes(ch);
  const S_ = str => new Set(str.split(' '));
  const EXC = {
    'est':'E','et':'E','es':'E','les':'L E','des':'D E','mes':'M E','tes':'T E','ses':'S E','ces':'S E','ai':'E',
    'eu':'U','eus':'U','eut':'U','eût':'U','femme':'F A M','femmes':'F A M','monsieur':'M EU S I EU','messieurs':'M E S I EU',
    'oignon':'O GN ON','pays':'P E I','fils':'F I S','tous':'T OU','ville':'V I L','villes':'V I L','mille':'M I L',
    'tranquille':'T R AN K I L','village':'V I L A JH','villages':'V I L A JH','hier':'I E R','million':'M I L I ON','millions':'M I L I ON','milliard':'M I L I A R','milliards':'M I L I A R','narakéen':'N A R A K E IN','narakéens':'N A R A K E IN','narakéenne':'N A R A K E E N','narakéennes':'N A R A K E E N','août':'OU T',
    'examen':'E G Z A M IN','sept':'S E T','huit':'U I T','dix':'D I S','six':'S I S','cinq':'S IN K','neuf':'N EU F',
    'vingt':'V IN','vingts':'V IN','cent':'S AN','cents':'S AN','second':'S EU G ON','seconde':'S EU G ON D',
    'secondes':'S EU G ON D','temps':'T AN','corps':'K O R','sens':'S AN S','fait':'F E','faits':'F E',
    'faisons':'F EU Z ON','faisait':'F EU Z E','faisaient':'F EU Z E','faisant':'F EU Z AN','oui':'OU I',
    'ennui':'AN N U I','ennemi':'E N M I','ennemis':'E N M I','automne':'O T O N','clef':'K L E','nez':'N E',
    'chez':'CH E','christ':'K R I S T','écho':'E K O','orchestre':'O R K E S T R','chœur':'K EU R','chorale':'K O R A L',
    "aujourd'hui":'O JH OU R D U I','sud':'S U D','ouest':'OU E S T','net':'N E T','but':'B U T','bus':'B U S',
    'os':'O S','ours':'OU R S','mars':'M A R S','plus':'P L U','œil':'EU I','oeil':'EU I','yeux':'I EU',
    'solennel':'S O L A N E L','emmener':'AN M EU N E','eh':'E','ah':'A','oh':'O','un':'UN','une':'U N','qu':'K',
    'fusil':'F U Z I','gentil':'JH AN T I','outil':'OU T I','persil':'P E R S I','sourcil':'S OU R S I',
    'tabac':'T A B A','estomac':'E S T O M A','porc':'P O R','donc':'D ON K','doigt':'D OU A','doigts':'D OU A',
    'respect':'R E S P E','aspect':'A S P E','instinct':'IN S T IN','album':'A L B O M','maximum':'M A K S I M O M',
    'minimum':'M I N I M O M','parfum':'P A R F UN','femme':'F A M','sixième':'S I Z I E M','deuxième':'D EU Z I E M',
    'second':'S EU G ON','monsieur':'M EU S I EU','pied':'P I E','pieds':'P I E',
  };
  const KEEP_SX = S_('bus os ours mars tennis bonus virus cactus sens hélas as jadis oasis maïs atlas iris express fils lys index lynx thorax box fax ibis lotus campus autobus rhinocéros albatros vis métis tournevis gratis biceps bis ananas plexus terminus');
  const KEEP_T = S_('net but brut chut dot mat rapt transit zut scout internet déficit granit test contact direct correct exact intact compact strict district tact toast compost ouest est huit sept');
  const KEEP_D = S_('sud david bled raid stand');
  const KEEP_P = S_('cap cep stop top slip hip hop rap ketchup handicap gap scalp');
  const KEEP_ER = S_('mer fer hier cher fier amer hiver enfer cancer super laser poster revolver éther master leader hamburger bitter cuiller ver');
  const ENT_KEEP = S_('content parent président différent souvent présent accident argent comment client lent vent dent cent talent absent urgent évident excellent intelligent prudent récent violent patient agent serpent gent moment sergent incident adolescent innocent décent ardent résident équivalent permanent précédent accent continent couvent torrent régent compétent fréquent apparent transparent conscient coefficient orient occident dissident confident indifférent impatient insolent opulent succulent turbulent fervent adjacent latent pertinent éminent imminent parlement gouvernement événement élément segment ciment sent ment');
  let LEXSET = new Set();
  let USER = {}; // mot → "CODES ESPACÉS"

  function endings(w) {
    if (w.length > 2 && /[sx]$/.test(w) && !KEEP_SX.has(w)) w = w.slice(0, -1);
    if (/aient$/.test(w)) return w.slice(0, -5) + 'è';
    if (/[vt]ient$/.test(w) && !ENT_KEEP.has(w)) return w.slice(0, -1);
    if (/ient$/.test(w) && ENT_KEEP.has(w)) return w.slice(0, -4) + 'ian';
    if (/ent$/.test(w) && w.length >= 5 && !ENT_KEEP.has(w) && LEXSET.has(w.slice(0, -2))) return w.slice(0, -2);
    if (/ez$/.test(w) && w.length > 2) return w.slice(0, -2) + 'é';
    if (/er$/.test(w) && w.length >= 4 && !KEEP_ER.has(w)) return w.slice(0, -2) + 'é';
    if (/ed$/.test(w) && w.length >= 3) return w.slice(0, -2) + 'é';
    if (/et$/.test(w) && w.length >= 3 && !KEEP_T.has(w)) return w.slice(0, -2) + 'è';
    if (/t$/.test(w) && !KEEP_T.has(w)) return w.slice(0, -1);
    if (/d$/.test(w) && !KEEP_D.has(w)) return w.slice(0, -1);
    if (/p$/.test(w) && !KEEP_P.has(w)) return w.slice(0, -1);
    if (/[nur]g$/.test(w)) return w.slice(0, -1);
    if (/nc$/.test(w)) return w.slice(0, -1);
    if (/z$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function core(s) {
    const out = [], n = s.length; let i = 0;
    const P = (...c) => out.push(...c);
    const nasal = j => { const c = s[j]; if (c !== 'n' && c !== 'm') return false; const d = s[j + 1];
      if (d === undefined) return true; return !(isV(d) || d === 'n' || d === 'm' || d === 'h'); };
    const soft = ch => !!ch && 'eiyéèêëîï'.includes(ch);
    const CM = {p:'P',b:'B',t:'T',d:'D',f:'F',v:'V',l:'L',r:'R',m:'M',n:'N'};
    while (i < n) {
      const c = s[i], c1 = s[i + 1] || '', c2 = s[i + 2] || '', prev = s[i - 1] || '';
      const at = x => s.startsWith(x, i);
      if (at('eau')) { P('O'); i += 3; continue; }
      if (at('aill')) { P('A','I'); i += 4; continue; }
      if (at('ail') && i + 3 === n) { P('A','I'); i += 3; continue; }
      if (at('eill')) { P('E','I'); i += 4; continue; }
      if (at('eil') && i + 3 === n) { P('E','I'); i += 3; continue; }
      if (at('ueill') || at('euill')) { P('EU','I'); i += 5; continue; }
      if ((at('ueil') || at('euil')) && i + 4 === n) { P('EU','I'); i += 4; continue; }
      if (at('ouill')) { P('OU','I'); i += 5; continue; }
      if ((at('ain') || at('aim') || at('ein') || at('eim')) && nasal(i + 2)) { P('IN'); i += 3; continue; }
      if (at('ay') && isV(c2)) { P('E','I'); i += 2; continue; }
      if (at('ai') || at('aî') || at('ei') || at('eî') || at('ay') || at('ey')) { P('E'); i += 2; continue; }
      if (at('au')) { P('O'); i += 2; continue; }
      if (at('oin') && nasal(i + 2)) { P('OU','IN'); i += 3; continue; }
      if (at('oy') && isV(c2)) { P('OU','A','I'); i += 2; continue; }
      if (at('oi') || at('oî')) { P('OU','A'); i += 2; continue; }
      if (at('ou') || at('où') || at('oû')) { P('OU'); i += 2; continue; }
      if (at('œu') || at('eu') || at('eû')) { P('EU'); i += 2; continue; }
      if (c === 'œ') { P('EU'); i++; continue; }
      if (at('ienc')) { P('I','AN'); i += 3; continue; }
      if (at('ien') && nasal(i + 2)) { P('I','IN'); i += 3; continue; }
      if ((at('an') || at('am') || at('en') || at('em')) && nasal(i + 1)) { P('AN'); i += 2; continue; }
      if ((at('on') || at('om')) && nasal(i + 1)) { P('ON'); i += 2; continue; }
      if ((at('in') || at('im') || at('yn') || at('ym') || at('în')) && nasal(i + 1)) { P('IN'); i += 2; continue; }
      if ((at('un') || at('um')) && nasal(i + 1)) { P('UN'); i += 2; continue; }
      if (at('ill')) { if (i === 0) P('I','L'); else if (isV(prev)) P('I'); else P('I','I'); i += 3; continue; }
      if (at('il') && i + 2 === n && isV(prev)) { P('I'); i += 2; continue; }
      if (at('ch')) { P(c2 === 'r' || c2 === 'l' ? 'K' : 'CH'); i += 2; continue; }
      if (at('ph')) { P('F'); i += 2; continue; }
      if (at('th')) { P('T'); i += 2; continue; }
      if (at('gn')) { P('GN'); i += 2; continue; }
      if (at('qu')) { P('K'); i += 2; continue; }
      if (at('gu') && soft(c2)) { P('G'); i += 2; continue; }
      if (at('ge') && 'aoâôu'.includes(c2) && c2) { P('JH'); i += 2; continue; }
      if (c === 'g') { P(soft(c1) ? 'JH' : 'G'); i += c1 === 'g' ? 2 : 1; continue; }
      if (at('sc') && soft(c2)) { P('S'); i += 2; continue; }
      if (at('ss')) { P('S'); i += 2; continue; }
      if (c === 's') { P(isV(prev) && isV(c1) ? 'Z' : 'S'); i++; continue; }
      if (at('cc') && soft(c2)) { P('K','S'); i += 2; continue; }
      if (at('ck') || at('cc')) { P('K'); i += 2; continue; }
      if (c === 'c') { P(soft(c1) ? 'S' : 'K'); i++; continue; }
      if (c === 'ç') { P('S'); i++; continue; }
      if (c === 'x') { if (i === 1 && prev === 'e' && isV(c1)) P('G','Z'); else P('K','S'); i++; continue; }
      if (at('tion') && i > 0 && prev !== 's' && prev !== 'x') { P('S','I','ON'); i += 4; continue; }
      if (c === 'h') { i++; continue; }
      if (c === 'w') { P('OU'); i++; continue; }
      if (c === 'j') { P('JH'); i++; continue; }
      if (c === 'z') { P('Z'); i++; continue; }
      if (c === 'k' || c === 'q') { P('K'); i++; continue; }
      if (CM[c]) { P(CM[c]); i += c1 === c ? 2 : 1; continue; }
      if ('éèêë'.includes(c)) { P('E'); i++; continue; }
      if (c === 'e') {
        if (i === n - 1) { P('@'); i++; continue; }
        const a = s[i + 1], b = s[i + 2], cons = ch => !!ch && !isV(ch);
        if (a === 'x') { P('E'); i++; continue; }
        if (cons(a) && i + 2 === n) { P('E'); i++; continue; }
        if (cons(a) && cons(b)) {
          const pr = a + b;
          if (['ch','ph','th','gn'].includes(pr) || ((b === 'r' || b === 'l') && a !== b && 'pbtdfvgkc'.includes(a))) P('@'); else P('E');
          i++; continue;
        }
        P('@'); i++; continue;
      }
      if ('aàâä'.includes(c)) { P('A'); i++; continue; }
      if ('oôö'.includes(c)) { P('O'); i++; continue; }
      if ('iîïy'.includes(c)) { P('I'); i++; continue; }
      if ('uûùü'.includes(c)) { P('U'); i++; continue; }
      i++;
    }
    return out;
  }

  const PREF = {l:['L'], d:['D'], j:['JH'], m:['M'], t:['T'], s:['S'], c:['S'], n:['N'], qu:['K'],
    jusqu:['JH','U','S','K'], lorsqu:['L','O','R','S','K'], puisqu:['P','U','I','S','K'], quelqu:['K','E','L','K']};
  const cache = new Map();

  function phon(word) {
    let w = word.toLowerCase().replace(/’/g, "'");
    if (USER[w]) return USER[w].split(/\s+/).filter(Boolean);
    if (cache.has(w)) return cache.get(w).slice();
    let res;
    if (EXC[w]) res = EXC[w].split(' ');
    else if (w.includes('-')) res = w.split('-').filter(Boolean).flatMap(p => phon(p));
    else {
      const m = w.match(/^(l|d|j|m|t|s|c|n|qu|jusqu|lorsqu|puisqu|quelqu)'(.+)$/);
      if (m) res = [...PREF[m[1]], ...phon(m[2])];
      else {
        const raw = core(endings(w.replace(/'/g, '')));
        const hasV = raw.some(c => VOWELS.has(c));
        res = [];
        let used = false;
        raw.forEach(c => { if (c === '@') { if (!hasV && !used) { res.push('EU'); used = true; } } else res.push(c); });
      }
    }
    cache.set(w, res);
    return res.slice();
  }

  /* ---------- Lexique inversé ---------- */
  let ENTRIES = [], IDX = new Map();
  const EXTRA = {"c'est":5.5,"j'ai":19.5,"qu'il":29.5,"n'est":39.5,"d'un":59.5,"d'une":69.5,"qu'elle":89.5,"s'il":119.5,
    "c'était":159.5,"s'est":139.5,"l'un":149.5,"qu'on":179.5,"l'on":199.5,"n'a":219.5,"aujourd'hui":249.5,"l'a":259.5,
    "j'en":299.5,"m'a":329.5,"jusqu'à":349.5,"d'autres":399.5,"lorsqu'il":799.5};
  function buildLexicon(words) {
    LEXSET = new Set(words); cache.clear();
    const all = words.map((w, i) => [w, i]).concat(Object.entries(EXTRA)).concat(Object.keys(USER).map(w => [w, -1]));
    all.sort((a, b) => a[1] - b[1]);
    ENTRIES = []; IDX = new Map(); const seen = new Set();
    for (const [w, r] of all) {
      if (seen.has(w)) continue; seen.add(w);
      const k = phon(w).join(' '); if (!k) continue;
      ENTRIES.push({w, k, r});
      if (!IDX.has(k)) IDX.set(k, []); IDX.get(k).push(w);
    }
  }
  const SPELL = {P:'p',B:'b',T:'t',D:'d',F:'f',V:'v',K:'k',G:'g',L:'l',R:'r',M:'m',N:'n',GN:'gn',CH:'ch',JH:'j',S:'s',Z:'z',
    A:'a',O:'o',OU:'ou',I:'i',E:'é',EU:'eu',U:'u',AN:'an',ON:'on',IN:'in',UN:'un'};
  const spell = codes => codes.map(c => SPELL[c] || '').join('');
  function candidates(codes, max = 8) {
    const k = codes.join(' ');
    const exact = (IDX.get(k) || []).slice(0, max);
    const res = exact.map(w => ({w, exact: true}));
    if (res.length < max && k) {
      const pre = k + ' ';
      for (const e of ENTRIES) { if (res.length >= max) break; if (e.k.startsWith(pre) && !res.some(x => x.w === e.w)) res.push({w: e.w, exact: false}); }
    }
    return {exact: exact.length > 0, list: res, fallback: spell(codes)};
  }

  /* ---------- Géométrie ---------- */
  const parseCmds = c => String(c || '').split(/[;\n]/).map(p => p.trim().split(/\s+/)).filter(p => p[0]).map(p => [p[0].toLowerCase(), +p[1], +p[2], +p[3], +p[4]]);
  const rad = d => d * Math.PI / 180, dir = d => [Math.cos(rad(d)), Math.sin(rad(d))];
  const f = v => Math.round(v * 100) / 100;
  /* pas de signes qui se chevauchent : on dessine, on cherche une collision, on glisse une petite liaison avant le signe fautif, on recommence */
  function geom(codes, U) {
    const conn = {}; let g = geomCore(codes, U, conn);
    for (let it = 0; it < 10; it++) { const k = geomHit(g, U); if (k < 0) break; conn[k] = (conn[k] || 0) + 1; if (conn[k] > 4) break; g = geomCore(codes, U, conn); }
    return g;
  }
  function geomHit(g, U) {
    const P = g.parts, near = (a, b, t) => { for (const p of a) for (const q of b) if ((p[0]-q[0])**2 + (p[1]-q[1])**2 < t*t) return true; return false; };
    const keep = (pts, J, r) => pts.filter(p => Math.hypot(p[0]-J[0], p[1]-J[1]) > r);
    for (let a = 1; a < P.length; a++) {
      const A = P[a], J = A.pts[0];
      for (let b = 0; b < a; b++) { const B = P[b], adj = b === a - 1;
        const pa = keep(A.pts, J, adj ? .45*U : .2*U), pb = adj ? keep(B.pts, J, .45*U) : B.pts;
        if (near(pa, pb, .32*U)) return A.i; } }
    for (const C of g.circ) { const [cx, cy, r] = C.c;
      for (const Pp of P) { if (Pp.i === C.pv || Pp.i === C.nx) continue; if (Pp.pts.some(p => Math.hypot(p[0]-cx, p[1]-cy) < r + .3*U)) return C.nx != null ? C.nx : Pp.i; }
      for (const D of g.circ) if (D !== C && D.i > C.i) { const [dx, dy, dr] = D.c; if (Math.hypot(dx-cx, dy-cy) < r + dr + .1*U && Math.abs(D.i - C.i) > 1) return D.nx != null ? D.nx : -1; } }
    return -1;
  }
  function geomCore(codes, U, conn) {
    let x = 0, y = 0, d = 'M0 0';
    const items = [], pts = [[0, 0]], circles = [], dots = [], parts = [], circ = [];
    let ci = -1, sp = null; const sample = (x0, y0, x1, y1, n) => { for (let k = 0; k <= n; k++) sp.push([x0 + (x1-x0)*k/n, y0 + (y1-y0)*k/n]); };
    for (const c of codes) { ci++;
      const s = SG[c]; if (!s) continue;
      if (s.t === 'o') { items.push({s, circle: true, ci}); continue; }
      if (conn[ci]) { const L = .55 * U * conn[ci], nx = x + L * .94, ny = y - L * .34; d += ` L${f(nx)} ${f(ny)}`; pts.push([nx, ny]); x = nx; y = ny; }   /* liaison montante, comme une écriture cursive */
      sp = []; parts.push({i: ci, pts: sp});
      if (s.t === 'p') {
        const x0 = x, y0 = y; let ta = null, tb = null;
        for (const cm of parseCmds(s.c)) {
          const [op, A, B, C] = cm;
          if (op === 'l') { const [dx, dy] = dir(A), L = B * U; sample(x, y, x + dx * L, y + dy * L, 6); x += dx * L; y += dy * L; d += ` L${f(x)} ${f(y)}`; pts.push([x, y]); if (ta === null) ta = A; tb = A; }
          else if (op === 'a') {
            const r = C * U, cw = B > 0, [px, py] = dir(A + (cw ? 90 : -90)), cx = x + px * r, cy = y + py * r;
            const a0 = A + (cw ? -90 : 90), steps = Math.max(1, Math.ceil(Math.abs(B) / 90 - 1e-9));
            for (let k = 1; k <= steps; k++) { const ang = a0 + B * k / steps; x = cx + r * Math.cos(rad(ang)); y = cy + r * Math.sin(rad(ang)); d += ` A${f(r)} ${f(r)} 0 0 ${cw ? 1 : 0} ${f(x)} ${f(y)}`; }
            for (let k = 0; k <= 12; k++) { const ang = a0 + B * k / 12, q = [cx + r * Math.cos(rad(ang)), cy + r * Math.sin(rad(ang))]; pts.push(q); sp.push(q); }
            if (ta === null) ta = A; tb = A + B;
          }
          else if (op === 'r') { sample(x, y, x + A * U, y + B * U, 6); x += A * U; y += B * U; d += ` L${f(x)} ${f(y)}`; pts.push([x, y]); const an = Math.atan2(B, A) * 180 / Math.PI; if (ta === null) ta = an; tb = an; }
          else if (op === 'c') {
            const qx = x + A * U, qy = y + B * U, ex = x + C * U, ey = y + cm[4] * U;
            for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t, q = [u*u*x + 2*u*t*qx + t*t*ex, u*u*y + 2*u*t*qy + t*t*ey]; pts.push(q); sp.push(q); }
            d += ` Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`;
            const a1 = Math.atan2(qy - y, qx - x) * 180 / Math.PI, a2 = Math.atan2(ey - qy, ex - qx) * 180 / Math.PI;
            if (ta === null) ta = a1; tb = a2; x = ex; y = ey;
          }
          else if (op === 't') { const [dx, dy] = dir(A), L = B * U, ex = x + dx * L, ey = y + dy * L; sample(x, y, ex, ey, 5); d += ` L${f(ex)} ${f(ey)} L${f(x)} ${f(y)}`; pts.push([ex, ey]); }
          else if (op === 'o') { const r = A * U, an = isNaN(B) ? -90 : B, ds = isNaN(C) ? A : C, [dx, dy] = dir(an), c = [x + dx * ds * U, y + dy * ds * U]; circles.push([c[0], c[1], r]); pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]); }
          else if (op === 'd') { const [dx, dy] = dir(A), c = [x + dx * B * U, y + dy * B * U]; dots.push(c); pts.push(c); }
        }
        if (ta !== null) items.push({s, ci, x0, y0, x1: x, y1: y, ta, tb});
        continue;
      }
      if (s.t === 'l') {
        const [dx, dy] = dir(s.a), L = s.l * U, nx = x + dx * L, ny = y + dy * L;
        sample(x, y, nx, ny, Math.max(4, Math.round(s.l * 5))); d += ` L${f(nx)} ${f(ny)}`; pts.push([nx, ny]);
        items.push({s, ci, x0: x, y0: y, x1: nx, y1: ny, ta: s.a, tb: s.a}); x = nx; y = ny;
      } else {
        const r = s.r * U, cw = s.s > 0, [px, py] = dir(s.a + (cw ? 90 : -90)), cx = x + px * r, cy = y + py * r;
        const a0 = s.a + (cw ? -90 : 90), steps = Math.max(1, Math.ceil(Math.abs(s.s) / 90 - 1e-9));
        let ex = x, ey = y;
        for (let k = 1; k <= steps; k++) {
          const ang = a0 + s.s * k / steps; ex = cx + r * Math.cos(rad(ang)); ey = cy + r * Math.sin(rad(ang));
          d += ` A${f(r)} ${f(r)} 0 0 ${cw ? 1 : 0} ${f(ex)} ${f(ey)}`;
        }
        for (let k = 0; k <= 12; k++) { const ang = a0 + s.s * k / 12, q = [cx + r * Math.cos(rad(ang)), cy + r * Math.sin(rad(ang))]; pts.push(q); sp.push(q); }
        if (s.d) dots.push([cx, cy]);
        items.push({s, ci, x0: x, y0: y, x1: ex, y1: ey, ta: s.a, tb: s.a + s.s}); x = ex; y = ey;
      }
    }
    const strokes = items.filter(it => !it.circle);
    items.forEach((it, i) => {
      if (!it.circle) return;
      let pv = null, nx = null, stack = 0;
      for (let j = i - 1; j >= 0; j--) { if (!items[j].circle) { pv = items[j]; break; } stack++; }
      for (let j = i + 1; j < items.length; j++) if (!items[j].circle) { nx = items[j]; break; }
      const r = it.s.r * U; let P, o;
      if (pv && nx) {
        P = [pv.x1, pv.y1]; const a = dir(pv.tb), b = dir(nx.ta);
        o = [a[0] - b[0], a[1] - b[1]];
        if (Math.hypot(...o) < 0.15) o = [a[1], -a[0]];
      } else if (nx) { P = [nx.x0, nx.y0]; const b = dir(nx.ta); o = [-b[0], -b[1]]; }
      else if (pv) { P = [pv.x1, pv.y1]; const a = dir(pv.tb); o = [a[0], a[1]]; }
      else { P = [0, 0]; o = [0, -1]; }
      const m = Math.hypot(...o) || 1; o = [o[0] / m, o[1] / m];
      let off = r;
      for (let j = i - stack; j < i; j++) off += 2 * items[j].s.r * U;
      const c = [P[0] + o[0] * off, P[1] + o[1] * off];
      circles.push([c[0], c[1], r]); if (it.s.d) dots.push(c); circ.push({i: it.ci, c: [c[0], c[1], r], pv: pv && pv.ci, nx: nx && nx.ci});
      pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]);
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([a, b]) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); });
    return {d: d.length > 4 ? d : '', circles, dots, box: {x0, y0, x1, y1}, parts, circ};
  }
  function svgWord(codes, U, sw, color, pad = 4) {
    const g = geom(codes, U), b = g.box, w = b.x1 - b.x0 + pad * 2, h = b.y1 - b.y0 + pad * 2;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(b.x0 - pad)} ${f(b.y0 - pad)} ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}">` + inner(g, sw, color) + '</svg>';
  }
  function inner(g, sw, color) {
    let s = '';
    if (g.d) s += `<path d="${g.d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g.circles.forEach(([x, y, r]) => s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${color}" stroke-width="${sw}"/>`);
    g.dots.forEach(([x, y]) => s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(sw * .9, 1.4))}" fill="${color}"/>`);
    return s;
  }
  const unicode = codes => codes.map(c => SG[c] && SG[c].u ? String.fromCodePoint(SG[c].u) : '').join('');

  return {
    DEF_SIGNS, NARA_SIGNS, ALPHABETS, VOWELS, phon, geom, inner, svgWord, unicode, candidates, spell, buildLexicon,
    get signs() { return SIGNS; }, get SG() { return SG; },
    setSigns(arr) { const UP = {'r .15 0; a 0 360 .3; r .15 0':'r .15 0; a 0 360 .3; r .45 0','r .15 0; a 0 -360 .3; r .15 0':'r .15 0; a 0 -360 .3; r .45 0'}; SIGNS = arr.map(s => { const o = {...s}; if (UP[o.c]) o.c = UP[o.c]; return o; }); reindex(); },   /* anciennes boucles L/R enregistrées : sortie allongée */
    setUser(u) { USER = {...u}; cache.clear(); },
    get user() { return USER; },
    entriesCount: () => ENTRIES.length,
  };
})();
if (typeof module !== 'undefined') module.exports = Duploye;


/* ---------- chiffres et symboles narakéens (unités de U, ligne de base y = 0, vers le haut = négatif) ----------
   les chiffres ont tous un socle (trait sous la ligne) pour ne pas les confondre avec les lettres */
