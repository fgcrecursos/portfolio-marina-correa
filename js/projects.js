/* ═══════════════════════════════════════
   Marina Correa — Portfolio
   js/projects.js  —  capa de datos compartida
═══════════════════════════════════════ */

const MC_KEY = 'mc_projects_v2';

const MC_CAT_LABEL = {
  reel: 'Reel', campana: 'Campaña', educativo: 'Educativo', fotografia: 'Fotografía',
};

/* Proyectos iniciales (seed) */
const MC_DEFAULTS = [
  { id:'v1', type:'video', title:'Mindflix - Reel', meta:'Reel · Editado por Marina Correa', category:'reel', featured:true, visible:true, videoSrc:'videos/mindflix-reel.mp4', order:0, createdAt:1716800000000 },
  { id:'v2', type:'video', title:'Top catastrofes - Megatops', meta:'Narrativa · Reel · Editado por Marina Correa', category:'reel', featured:false, visible:true, videoSrc:'videos/top-catastrofes.mp4', order:1, createdAt:1716800000001 },
  { id:'v3', type:'video', title:'La teoría del internet muerto', meta:'Edición completa', category:'educativo', featured:false, visible:true, videoSrc:'videos/internet-muerto.mp4', order:2, createdAt:1716800000002 },
  { id:'v4', type:'video', title:'Winona Ryder - Reel biográfico', meta:'Reel biográfico', category:'reel', featured:false, visible:true, videoSrc:'videos/winona-reel.mp4', order:3, createdAt:1716800000003 },
  { id:'v5', type:'video', title:'CT Academy - Reel publicitario', meta:'Reel publicitario', category:'campana', featured:false, visible:true, videoSrc:'videos/ct-academy.mp4', order:4, createdAt:1716800000004 },
  { id:'v6', type:'video', title:'Mariposas - Enanitos Verdes Videoclip', meta:'Videoclip', category:'campana', featured:false, visible:true, videoSrc:'videos/mariposas.mp4', order:5, createdAt:1716800000005 },
  { id:'v7', type:'video', title:'Passporter - Reel publicitario', meta:'Reel publicitario', category:'campana', featured:false, visible:true, videoSrc:'videos/passporter.mp4', order:6, createdAt:1716800000006 },
  { id:'p1', type:'photo', title:'Sociales',            category:'fotografia', slug:'sociales',     visible:true, order:0, createdAt:1716800000007 },
  { id:'p2', type:'photo', title:'Campaña / Fotoproducto', category:'fotografia', slug:'campana',   visible:true, order:1, createdAt:1716800000008 },
  { id:'p3', type:'photo', title:'Retratos',            category:'fotografia', slug:'retratos',     visible:true, order:2, createdAt:1716800000009 },
  { id:'p4', type:'photo', title:'Periodística',        category:'fotografia', slug:'periodistica', visible:true, order:3, createdAt:1716800000010 },
  { id:'p5', type:'photo', title:'Conciertos',          category:'fotografia', slug:'conciertos',   visible:true, order:4, createdAt:1716800000011 },
  { id:'p6', type:'photo', title:'Animales',            category:'fotografia', slug:'animales',     visible:true, order:5, createdAt:1716800000012 },
];

function mcLoad() {
  try {
    const s = localStorage.getItem(MC_KEY);
    if (s) return JSON.parse(s);
    const defaults = MC_DEFAULTS.map(p => ({ ...p }));
    localStorage.setItem(MC_KEY, JSON.stringify(defaults));
    return defaults;
  } catch (e) {
    return MC_DEFAULTS.map(p => ({ ...p }));
  }
}

function mcSave(projects) {
  try {
    localStorage.setItem(MC_KEY, JSON.stringify(projects));
  } catch (e) {
    console.warn('Error al guardar proyectos:', e);
  }
}

function mcGenId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function mcEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
