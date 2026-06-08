/* ═══════════════════════════════════════
   Marina Correa — Portfolio
   js/projects.js  —  capa de datos compartida
═══════════════════════════════════════ */

const MC_KEY = 'mc_projects_v1';

const MC_CAT_LABEL = {
  reel: 'Reel', youtube: 'YouTube', campana: 'Campaña',
  educativo: 'Educativo', fotografia: 'Fotografía',
};

/* Proyectos iniciales (seed) */
const MC_DEFAULTS = [
  { id:'v1', type:'video', title:'Top catastrofes - Megatops', meta:'Narrativa · Reel · Editado por Marina Correa', category:'youtube', duration:'60 seg', featured:true, visible:true, link:'https://www.youtube.com/@mariicorrea6498', order:0, createdAt:1716800000000 },
  { id:'v2', type:'video', title:'La teoría del internet muerto', meta:'YouTube · Edición completa', category:'youtube', duration:'18 min', featured:false, visible:true, link:'', order:1, createdAt:1716800000001 },
  { id:'v3', type:'video', title:'Winona Ryder - Reel biográfico', meta:'Video · Reel biográfico', category:'reel', duration:'30 seg', featured:false, visible:true, link:'', order:2, createdAt:1716800000002 },
  { id:'v4', type:'video', title:'Mindflix - Trailer', meta:'YouTube · Trailer', category:'youtube', duration:'90 seg', featured:false, visible:true, link:'', order:3, createdAt:1716800000003 },
  { id:'v5', type:'video', title:'CT Academy - Reel publicitario', meta:'Video · Reel publicitario', category:'reel', duration:'45 seg', featured:false, visible:true, link:'', order:4, createdAt:1716800000004 },
  { id:'v6', type:'video', title:'Mariposas - Enanitos Verdes Videoclip', meta:'YouTube · Videoclip', category:'youtube', duration:'42 min', featured:false, visible:true, link:'', order:5, createdAt:1716800000005 },
  { id:'v7', type:'video', title:'Passporter - Reel publicitario', meta:'Video · Reel publicitario', category:'reel', duration:'15 seg', featured:false, visible:true, link:'', order:6, createdAt:1716800000006 },
  { id:'p1', type:'photo', title:'Retrato',   category:'fotografia', visible:true, imageData:null, order:0, createdAt:1716800000007 },
  { id:'p2', type:'photo', title:'Urbana',    category:'fotografia', visible:true, imageData:null, order:1, createdAt:1716800000008 },
  { id:'p3', type:'photo', title:'Editorial', category:'fotografia', visible:true, imageData:null, order:2, createdAt:1716800000009 },
  { id:'p4', type:'photo', title:'Producto',  category:'fotografia', visible:true, imageData:null, order:3, createdAt:1716800000010 },
  { id:'p5', type:'photo', title:'Evento',    category:'fotografia', visible:true, imageData:null, order:4, createdAt:1716800000011 },
  { id:'p6', type:'photo', title:'Paisaje',   category:'fotografia', visible:true, imageData:null, order:5, createdAt:1716800000012 },
  { id:'p7', type:'photo', title:'Lifestyle', category:'fotografia', visible:true, imageData:null, order:6, createdAt:1716800000013 },
  { id:'p8', type:'photo', title:'Retoque',   category:'Fotografía · Lightroom', visible:true, imageData:null, order:7, createdAt:1716800000014 },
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
