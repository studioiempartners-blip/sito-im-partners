/* I&M Partners · scena 3D della home (Three.js), sullo schema del video:
   oggetto centrale (la "&" d'oro), tessere-icona luminose in orbita, raggi di luce,
   una tessera in primo piano per ogni area. Lo scroll sceglie lo stato, damp() ci arriva. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, Path, Color,
  ExtrudeGeometry, MeshPhysicalMaterial, MeshBasicMaterial, DirectionalLight,
  PMREMGenerator, AgXToneMapping, MathUtils, Box3, Vector3, SRGBColorSpace,
  PlaneGeometry, CanvasTexture, Sprite, SpriteMaterial, AdditiveBlending, ShaderMaterial,
  BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Vector2, Raycaster, CylinderGeometry, TorusGeometry, BoxGeometry, SphereGeometry, LineDashedMaterial, Line
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import AMP from './amp-data.js';
import SYM from './sym-data.js';
import IM from './im-data.js';

const doc = document, root = doc.documentElement;
const GEO = '"Urbanist", "Helvetica Neue", Arial, sans-serif';

// icone (viewBox 48): 0-4 le aree, 5 calendario, 6 calcolatrice, 7 messaggio, 8 percentuale, 9 incarico
const ICONS = [
  ['M12 6h18l8 8v28H12z', 'M30 6v8h8M18 22h14M18 29h14M18 36h8'],
  ['M6 18 24 7l18 11M8 41h32M10 18h28', 'M14 22v15M24 22v15M34 22v15'],
  ['M8 8h32v32H8zM24 8v32M8 16h32', 'M13 23h6M13 29h6M29 23h6M29 29h6M29 35h6'],
  ['M41 24a17 17 0 1 1-34 0a17 17 0 1 1 34 0', 'M7 24h34M24 7c-9 9-9 25 0 34M24 7c9 9 9 25 0 34'],
  ['M24 8v32M14 40h20M8 16h32', 'M8 16 3 28h10zM40 16l-5 12h10z', 'M3 28a5 5 0 0 0 10 0M35 28a5 5 0 0 0 10 0'],
  ['M10 12h28v28H10zM10 20h28M17 8v8M31 8v8', 'M16 27h4M24 27h4M32 27h0.01M16 33h4M24 33h4'],
  ['M13 6h22v36H13zM17 11h14v7H17z', 'M18 25h0.01M24 25h0.01M30 25h0.01M18 31h0.01M24 31h0.01M30 31h0.01M18 37h0.01M24 37h0.01M30 37h0.01'],
  ['M8 10h32v22H22l-9 8v-8H8z', 'M15 19h18M15 25h12'],
  ['M12 36 36 12', 'M20 16a4 4 0 1 1-8 0a4 4 0 1 1 8 0M36 32a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
  ['M12 6h18l8 8v28H12z', 'M30 6v8h8M17 30l5 5 9-11']
];
// contenuto della tessera in primo piano (come la scheda "Brand identity" del video)
const CARDS = [
  { t: 'Fiscale', s: 'e tributario', a: ['24%', 'IRES'], b: ['22%', 'IVA ordinaria'] },
  { t: 'Societario', s: 'e straordinarie', a: ['S.r.l.', 'costituzioni'], b: ['M&A', 'operazioni'] },
  { t: 'Contabilità', s: 'e bilanci', a: ['OIC', 'principi'], b: ['XBRL', 'deposito'] },
  { t: 'Estero', s: 'e gestione societaria', a: ['UE', 'Intrastat'], b: ['RW', 'monitoraggio'] },
  { t: 'Crisi d’impresa', s: 'e sovraindebitamento', a: ['CCII', 'D.Lgs. 14/2019'], b: ['OCC', 'gestori iscritti'] },
  { t: 'Scadenze', s: 'e novità', a: ['F24', 'versamenti'], b: ['IVA', 'liquidazioni'] },
  { t: 'Strumenti', s: 'calcolatori', a: ['IRPEF', 'scaglioni 2026'], b: ['15%', 'forfettario'] },
  { t: 'Contatti', s: 'su appuntamento', a: ['Aversa', 'sede'], b: ['2', 'professionisti'] }
];


// anteprime delle tessere: cosa si vede cliccandole
const PREV = [
  { t: 'Fiscale e tributario', d: "Prima, durante e dopo la dichiarazione: imposte pianificate e adempimenti in ordine.", l: ['Dichiarazioni dei redditi', 'IVA e fatturazione elettronica', 'IRES, IRAP e imposte sostitutive'], m: ['Riferimenti', 'TUIR · D.P.R. 633/1972'], u: 'aree/fiscale-tributario/', c: 'Apri l’area' },
  { t: 'Societario e operazioni straordinarie', d: "Forma giuridica, regole tra soci, cessioni, fusioni e acquisizioni d’azienda.", l: ['Costituzione e statuti', 'Trasformazioni, fusioni e scissioni', 'Valutazioni e due diligence'], m: ['Riferimenti', 'Codice civile, artt. 2247 ss.'], u: 'aree/societario-operazioni-straordinarie/', c: 'Apri l’area' },
  { t: 'Contabilità e bilanci', d: "Numeri tenuti con metodo, per adempiere e per decidere.", l: ['Contabilità ordinaria e semplificata', 'Bilancio d’esercizio e deposito', 'Budget e controllo di gestione'], m: ['Riferimenti', 'Artt. 2423 ss. c.c. · OIC'], u: 'aree/contabilita-bilanci/', c: 'Apri l’area' },
  { t: 'Internazionalizzazione e gestione societaria', d: "Per chi opera con l’estero, per chi si trasferisce e per una società sempre in regola.", l: ['Residenza fiscale e doppie imposizioni', 'Scambi intracomunitari e Intrastat', 'Rientro in Italia e quadro RW'], m: ['Per chi', 'Imprese con l’estero, persone'], u: 'aree/internazionalizzazione-gestione-societaria/', c: 'Apri l’area' },
  { t: 'Crisi d’impresa e sovraindebitamento', d: "Strumenti di legge per ristrutturare i debiti, usati con metodo. Professionisti iscritti al registro dei gestori della crisi.", l: ['Prevenzione e adeguati assetti', 'Composizione negoziata', 'Concordato minore ed esdebitazione'], m: ['Riferimenti', 'D.Lgs. 14/2019 (CCII)'], u: 'aree/crisi-sovraindebitamento/', c: 'Apri l’area' },
  { t: 'Scadenze fiscali', d: "Il calendario del contribuente, ricalcolato ogni giorno sulla data di oggi.", l: [], m: ['Prossima scadenza', '…'], u: 'scadenze/', c: 'Vedi il calendario', next: 1 },
  { t: 'Strumenti di calcolo', d: "Due calcolatori per una prima stima. I dati restano nel tuo browser.", l: ['Calcolo IRPEF con gli scaglioni 2026', 'Simulatore del regime forfettario'], m: ['Costo', 'Gratuiti'], u: 'strumenti/', c: 'Apri gli strumenti' },
  { t: 'Contatti', d: "Lo studio riceve solo su appuntamento, in via Filippo Saporito 58 ad Aversa.", l: ['+39 331 700 7176', '+39 331 839 0268', 'studioiempartners@gmail.com'], m: ['Ricevimento', 'Su appuntamento'], u: 'contatti/', c: 'Scrivi allo studio' },
  { t: 'Novità fiscali', d: "Le novità normative che riguardano imprese e professionisti, aggiornate nei giorni feriali.", l: [], m: ['Aggiornamento', 'Giorni feriali'], u: 'scadenze/#novita', c: 'Leggi le novità' },
  { t: 'Il tuo incarico', d: "Il modo di lavorare con lo studio che hai scelto nella sezione Incarichi.", l: [], m: ['Durata', 'Annuale'], u: '#incarichi', c: 'Vedi gli incarichi' }
];
const ROOT = new URL('../', import.meta.url).href;
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function hasWebGL() { try { return !!doc.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }

function cnv(n) { const c = doc.createElement('canvas'); c.width = c.height = n; return c; }
function tex(c) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }
function drawIcon(g, paths, x, y, s, w) {
  g.save(); g.translate(x, y); g.scale(s / 48, s / 48);
  g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  paths.forEach((d) => g.stroke(new Path2D(d))); g.restore();
}
function iconTexture(paths) {
  const c = cnv(256), g = c.getContext('2d'); g.strokeStyle = '#fff';
  drawIcon(g, paths, 0, 0, 256, 1.7); return tex(c);
}
function frameTexture() {
  const c = cnv(256), g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.shadowColor = '#fff';
  g.shadowBlur = 18; g.lineWidth = 5; g.beginPath(); g.roundRect(22, 22, 212, 212, 40); g.stroke();
  g.shadowBlur = 0; g.lineWidth = 2.5; g.beginPath(); g.roundRect(22, 22, 212, 212, 40); g.stroke();
  return tex(c);
}
function radial(stops) {
  const c = cnv(128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, a]) => gr.addColorStop(o, `rgba(255,255,255,${a})`));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c);
}
function flareTexture() {
  const c = cnv(256), g = c.getContext('2d');
  let gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.08, 'rgba(255,240,210,.9)');
  gr.addColorStop(0.25, 'rgba(255,220,160,.18)'); gr.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  [[0, 1], [Math.PI / 2, 0.7], [Math.PI / 4, 0.25], [-Math.PI / 4, 0.25]].forEach(([a, k]) => {
    g.save(); g.translate(128, 128); g.rotate(a);
    gr = g.createLinearGradient(-128, 0, 128, 0);
    gr.addColorStop(0, 'rgba(255,230,190,0)'); gr.addColorStop(0.5, `rgba(255,240,215,${k})`); gr.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = gr; g.fillRect(-128, -1.5, 256, 3); g.restore();
  });
  return new CanvasTexture(c);
}
// scheda in primo piano: icona, titolo, due valori
function cardCanvas(paths, d, c) {
  c = c || cnv(512);
  const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512);
  g.fillStyle = '#d6b67a'; g.strokeStyle = '#e8cf9c';
  drawIcon(g, paths, 58, 60, 64, 2.2);
  g.fillStyle = '#f4efe6'; g.font = `500 44px ${GEO}`; g.textBaseline = 'alphabetic';
  g.fillText(d.t, 58, 190);
  g.fillStyle = 'rgba(236,230,218,.55)'; g.font = `400 26px ${GEO}`; g.fillText(d.s, 58, 228);
  g.strokeStyle = 'rgba(236,230,218,.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(58, 288); g.lineTo(454, 288); g.stroke();
  [[d.a, 58], [d.b, 268]].forEach(([v, x]) => {
    g.fillStyle = '#f4efe6'; g.font = `300 ${v[0].length > 5 ? 46 : 58}px ${GEO}`; g.fillText(v[0], x, 380);
    g.fillStyle = 'rgba(236,230,218,.5)'; g.font = `400 22px ${GEO}`; g.fillText(v[1], x, 420);
  });
  return c;
}

function start() {
  const canvas = doc.getElementById('stage');
  const PAGE = !doc.querySelector('.anc');
  if (!canvas || (PAGE && !doc.body.classList.contains('vs'))) return;
  const PT = +(doc.body.dataset.tile || -1);
  if (!hasWebGL()) { root.classList.add('no-webgl'); return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover)').matches;
  let mobile = innerWidth < 900;
  const useBloom = !mobile;
  const GOLD = new Color('#d9b878');

  // renderer, scena, ambiente
  const renderer = new WebGLRenderer({ canvas, antialias: !useBloom, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = AgXToneMapping; renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(); scene.background = new Color('#13131d');
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const camera = new PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 10);
  let composer = null;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(256, 256), 0.42, 0.4, 0.9));
    composer.addPass(new OutputPass());
  }

  // luci
  const key = new DirectionalLight('#fff3df', 2.1); key.position.set(-3, 4, 6); scene.add(key);
  const rim = new DirectionalLight('#8d9bd6', 0.9); rim.position.set(4, -2, -4); scene.add(rim);
  

  // fasci di luce dietro la "&"
  const rays = new Mesh(new PlaneGeometry(18, 18), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uI: { value: 0.4 }, uT: { value: 0 }, uC: { value: new Color('#f1cf8e') } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uI,uT;uniform vec3 uC;varying vec2 vUv;
      void main(){vec2 p=vUv-.5;float r=length(p);float a=atan(p.y,p.x);
      float k=pow(.5+.5*sin(a*9.+uT*.12),9.)+.9*pow(.5+.5*sin(a*14.-uT*.09+1.3),16.)+.5*pow(.5+.5*sin(a*5.+uT*.05+2.1),6.);
      float fall=smoothstep(.5,.02,r);float core=exp(-r*r*90.);
      float v=(k*.13*fall*fall+core*.3)*uI;gl_FragColor=vec4(uC*v,1.);}`
  }));
  rays.position.z = -2.6; scene.add(rays);

  // pulviscolo
  const N = mobile ? 260 : 600, pos = [];
  for (let i = 0; i < N; i++) pos.push((Math.random() - .5) * 18, (Math.random() - .5) * 10, (Math.random() - .5) * 8 - 1);
  const dg = new BufferGeometry(); dg.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const dust = new Points(dg, new PointsMaterial({ color: '#e9dcc0', size: 0.026, transparent: true, opacity: 0.5, depthWrite: false, blending: AdditiveBlending }));
  scene.add(dust);

  // la "&" d'oro
  const k = 1 / 1000;
  const shapes = AMP.s.map(({ o, h }) => {
    const s = new Shape(o.map((p) => ({ x: p[0] * k, y: p[1] * k })));
    s.holes = h.map((hh) => new Path(hh.map((p) => ({ x: p[0] * k, y: p[1] * k }))));
    return s;
  });
  const ampGeo = new ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: mobile ? 3 : 6, curveSegments: 4 });
  ampGeo.computeBoundingBox();
  const bb = ampGeo.boundingBox, ctr = bb.getCenter(new Vector3());
  ampGeo.translate(-ctr.x, -ctr.y, -ctr.z);
  const amp = new Mesh(ampGeo, new MeshPhysicalMaterial({ color: '#c9a86a', metalness: 1, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.16 }));
  // monogramma I&M come nel logo: I e M nel carattere condensato del marchio, la "&" d'oro in corsivo davanti
  const fit = 2.35 / (bb.max.y - bb.min.y); amp.scale.setScalar(fit);
  const letterMat = new MeshPhysicalMaterial({ color: '#a88a55', metalness: 1, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.75 });
  const letter = (ch) => {
    const shp = IM[ch].map(({ o, h }) => { const sh = new Shape(o.map((q) => ({ x: q[0] * k, y: q[1] * k }))); sh.holes = h.map((hh) => new Path(hh.map((q) => ({ x: q[0] * k, y: q[1] * k })))); return sh; });
    const g = new ExtrudeGeometry(shp, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.015, bevelSegments: mobile ? 2 : 4, curveSegments: 3 });
    g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new Vector3()), hh = b.max.y - b.min.y;
    g.translate(-c.x, -c.y, -c.z); g.scale(2.1 / hh, 2.1 / hh, 1);
    g.computeBoundingBox();
    return new Mesh(g, letterMat);
  };
  const mI = letter('I'), mM = letter('M');
  const wI = mI.geometry.boundingBox.max.x * 2, wM = mM.geometry.boundingBox.max.x * 2, wA = (bb.max.x - bb.min.x) * fit;
  // I | & sovrapposta | M, la "&" un po' più bassa e in primo piano come nel logo
  const gap = 0.08, ov = wA * 0.28, total = wI + gap + wA - ov * 2 + wM;
  mI.position.x = -total / 2 + wI / 2;
  amp.position.set(-total / 2 + wI + gap + wA / 2 - ov, -0.12, 0.22);
  mM.position.x = total / 2 - wM / 2;
  const MS = 0.52;   // grandezza del monogramma: più piccolo, più ordinato
  const mono = new Group(); mono.add(mI, amp, mM); mono.scale.setScalar(MS);
  const ampSpin = new Group(); ampSpin.add(mono);
  const ampRig = new Group(); ampRig.add(ampSpin); scene.add(ampRig);
  // il punto più alto della "&" (come il polpastrello del video): lì c'è il bagliore
  let top = AMP.s[0].o[0];
  AMP.s[0].o.forEach((p) => { if (p[1] > top[1]) top = p; });
  const flare = new Sprite(new SpriteMaterial({ map: flareTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, color: new Color(1.6, 1.4, 1.1) }));
  flare.position.set(((top[0] * k - ctr.x) * fit + amp.position.x) * MS, ((top[1] * k - ctr.y) * fit + amp.position.y + 0.02) * MS, 0.3);
  flare.scale.setScalar(1.0);
  ampSpin.add(flare);


  // ---- simboli 3D per area, in oro: girano su se stessi mentre orbitano ----
  const symMat = new MeshPhysicalMaterial({ color: '#d4b277', metalness: 1, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.12, emissive: '#2a1d08', emissiveIntensity: 1 });
  const glyph = (ch) => {
    const k2 = 1 / 1000;
    const shp = SYM[ch].map(({ o, h }) => {
      const sh = new Shape(o.map((q) => ({ x: q[0] * k2, y: q[1] * k2 })));
      sh.holes = h.map((hh) => new Path(hh.map((q) => ({ x: q[0] * k2, y: q[1] * k2 }))));
      return sh;
    });
    const g = new ExtrudeGeometry(shp, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 2, curveSegments: 3 });
    g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new Vector3()), hgt = Math.max(b.max.y - b.min.y, b.max.x - b.min.x);
    g.translate(-c.x, -c.y, -c.z); g.scale(1.05 / hgt, 1.05 / hgt, 1.6 / hgt);
    return new Mesh(g, symMat);
  };
  const part = (geo, x, y, z, rx, rz) => { const m = new Mesh(geo, symMat); m.position.set(x || 0, y || 0, z || 0); if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; return m; };
  function bars() {           // contabilità: istogramma con piano
    const g = new Group();
    [[-0.3, 0.38], [0, 0.66], [0.3, 0.94]].forEach(([x, h]) => g.add(part(new BoxGeometry(0.2, h, 0.2), x, -0.47 + h / 2)));
    g.add(part(new BoxGeometry(0.9, 0.04, 0.34), 0, -0.5));
    return g;
  }
  function globe() {          // internazionalizzazione: globo a meridiani e paralleli
    const g = new Group(), r = 0.5, tub = 0.022;
    for (let i = 0; i < 3; i++) { const m = part(new TorusGeometry(r, tub, 8, 48)); m.rotation.y = (i / 3) * Math.PI; g.add(m); }
    g.add(part(new TorusGeometry(r, tub, 8, 48), 0, 0, 0, Math.PI / 2));
    [0.28, -0.28].forEach((y) => g.add(part(new TorusGeometry(Math.sqrt(r * r - y * y), tub * 0.8, 8, 40), 0, y, 0, Math.PI / 2)));
    g.add(new Mesh(new SphereGeometry(r * 0.96, 24, 16), new MeshPhysicalMaterial({ color: '#14151f', roughness: 0.4, metalness: 0.2, transparent: true, opacity: 0.55 })));
    return g;
  }
  function scales() {         // crisi d'impresa: bilancia
    const g = new Group(), tin = new CylinderGeometry(0.012, 0.012, 0.36, 6);
    g.add(part(new CylinderGeometry(0.03, 0.03, 0.9, 10), 0, 0));
    g.add(part(new CylinderGeometry(0.2, 0.26, 0.06, 20), 0, -0.47));
    g.add(part(new BoxGeometry(0.98, 0.035, 0.035), 0, 0.4));
    g.add(part(new SphereGeometry(0.05, 12, 8), 0, 0.47));
    [-0.46, 0.46].forEach((x) => {
      g.add(part(tin, x - 0.07, 0.23, 0, 0, 0.2)); g.add(part(tin, x + 0.07, 0.23, 0, 0, -0.2));
      g.add(part(new CylinderGeometry(0.17, 0.11, 0.05, 20), x, 0.04));
    });
    return g;
  }
  function clock() {          // scadenze: orologio
    const g = new Group();
    g.add(part(new TorusGeometry(0.46, 0.045, 10, 48)));
    g.add(part(new BoxGeometry(0.05, 0.3, 0.04), 0, 0.13, 0.03));
    const m = part(new BoxGeometry(0.04, 0.24, 0.04), 0.085, -0.06, 0.03, 0, 1.0); g.add(m);
    g.add(part(new SphereGeometry(0.06, 12, 8), 0, 0, 0.04));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, q = i % 3 === 0; const t = part(new BoxGeometry(q ? 0.04 : 0.025, q ? 0.1 : 0.06, 0.03), Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0, 0, -a); g.add(t); }
    return g;
  }
  function doc3() {           // incarico: documento firmato con la spunta
    const g = new Group();
    const plate = new Mesh(new BoxGeometry(0.72, 0.94, 0.05), new MeshPhysicalMaterial({ color: '#1b1c2a', metalness: 0.3, roughness: 0.38, clearcoat: 0.6, envMapIntensity: 0.25 }));
    g.add(plate);
    const edge = new Mesh(new BoxGeometry(0.76, 0.98, 0.03), symMat); edge.position.z = -0.02; g.add(edge);
    [0.28, 0.14, 0].forEach((y, i) => g.add(part(new BoxGeometry(i === 2 ? 0.3 : 0.48, 0.035, 0.03), i === 2 ? -0.09 : 0, y, 0.04)));
    g.add(part(new BoxGeometry(0.07, 0.2, 0.05), -0.02, -0.25, 0.05, 0, 0.75));
    g.add(part(new BoxGeometry(0.07, 0.38, 0.05), 0.12, -0.19, 0.05, 0, -0.62));
    return g;
  }
  const SYMS = [() => glyph('%'), () => glyph('§'), bars, globe, scales, clock, () => glyph('÷'), () => glyph('@'), () => glyph('€'), doc3];
  const hitGeo = new SphereGeometry(0.62, 10, 8), hitMat = new MeshBasicMaterial({ visible: false });
  // tessere
  const body = new RoundedBoxGeometry(1, 1, 0.24, 4, 0.16);
  const bodyMat = new MeshPhysicalMaterial({ color: '#15161f', metalness: 0.15, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.18 });
  const frameTex = frameTexture(), haloTex = radial([[0, 1], [0.25, 0.35], [1, 0]]);
  const face = new PlaneGeometry(1, 1);
  const cardCanv = [];
  const tiles = ICONS.map((paths, j) => {
    const g = new Group(), card = new Group(); g.add(card);
    const cardBody = new Mesh(body, bodyMat); card.add(cardBody);
    const iconMat = new MeshBasicMaterial({ map: iconTexture(paths), transparent: true, depthWrite: false, toneMapped: false, color: GOLD.clone(), opacity: 0 });
    const icon = new Mesh(face, iconMat); icon.scale.setScalar(0.56); icon.position.z = 0.125; card.add(icon);
    const sym = new Group(); g.add(sym);
    if (SYMS[j]) sym.add(SYMS[j]());
    const sMat = symMat.clone(); sym.traverse((o) => { if (o.isMesh && o.material === symMat) o.material = sMat; });
    const bm = new Mesh(hitGeo, hitMat); g.add(bm);           // area sensibile per tocco e clic
    let cardMat = null;
    if (j < 8 || j === 9) {
      const c = cardCanvas(paths, CARDS[j] || { t: 'Assistenza', s: 'continuativa', a: ['12', 'mesi'], b: ['1', 'referente'] });
      cardCanv[j] = c;
      cardMat = new MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, opacity: 0 });
      const cf = new Mesh(face, cardMat); cf.scale.setScalar(0.94); cf.position.z = 0.127; card.add(cf);
    }
    const frameMat = new MeshBasicMaterial({ map: frameTex, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, color: GOLD.clone() });
    const frame = new Mesh(face, frameMat); frame.position.z = 0.128; card.add(frame);
    const haloMat = new SpriteMaterial({ map: haloTex, blending: AdditiveBlending, depthWrite: false, transparent: true, color: GOLD.clone(), opacity: 0.1 });
    const halo = new Sprite(haloMat); halo.scale.setScalar(2.3); halo.position.z = -0.15; g.add(halo);
    const ph = Math.random() * 6.28;
    scene.add(g);
    return { g, card, sym, sMat, ph, bm, j, iconMat, cardMat, frameMat, haloMat, hov: 0, focus: 0, a0: (Math.min(j, 8) / 9) * Math.PI * 2, jit: Math.sin(j * 1.7), extra: j === 9 };
  });
  // i caratteri arrivano dopo: ridisegna le schede quando Urbanist è pronta
  const redraw = () => tiles.forEach((t, j) => { if (cardCanv[j] && j < 8) { cardCanvas(ICONS[j], CARDS[j], cardCanv[j]); t.cardMat.map.needsUpdate = true; } });
  if (doc.fonts) doc.fonts.load(`300 40px ${GEO}`).then(redraw, () => {}), doc.fonts.ready.then(redraw);
  // tessera dell'incarico scelto
  function planCard(d) {
    const j = 9; cardCanvas(ICONS[9], { t: d.n.split(' ')[0], s: d.n.split(' ').slice(1).join(' ') || 'singola', a: [d.v, 'durata'], b: ['1', 'referente'] }, cardCanv[j]);
    tiles[j].cardMat.map.needsUpdate = true;
    PREV[9].t = d.n; PREV[9].m = ['Durata', d.v];
  }
  planCard({ n: 'Assistenza continuativa', v: 'Annuale' });
  doc.addEventListener('imp:piano', (e) => planCard(e.detail));


  // ---- anelli d'orbita tecnici: tratteggiati, con punti luminosi che scorrono ----
  const ringPts = (fn) => { const a = []; for (let i = 0; i <= 160; i++) { const t = (i / 160) * Math.PI * 2; a.push(...fn(t)); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(a, 3)); return g; };
  const ringA = new Line(ringPts((t) => [Math.cos(t), Math.sin(t), Math.sin(t)]), new LineDashedMaterial({ color: '#d6b67a', dashSize: 0.03, gapSize: 0.025, transparent: true, opacity: 0.45, toneMapped: false }));
  const ringB = new Line(ringPts((t) => [Math.cos(t), -Math.sin(t) * 0.35, Math.sin(t)]), new LineDashedMaterial({ color: '#ece6da', dashSize: 0.012, gapSize: 0.03, transparent: true, opacity: 0.3, toneMapped: false }));
  ringA.computeLineDistances(); ringB.computeLineDistances();
  scene.add(ringA, ringB);
  const nodeMat = new SpriteMaterial({ map: radial([[0, 1], [0.2, 0.6], [1, 0]]), blending: AdditiveBlending, depthWrite: false, transparent: true, color: new Color(1.4, 1.2, 0.85) });
  const nodes = [0, 2.1, 4.2].map(() => { const n = new Sprite(nodeMat); n.scale.setScalar(0.16); scene.add(n); return n; });
  // stati: 0 titolo, 1-5 aree, 6 incarichi, 7 contatti, 8 chiusura, V vetrina
  // ax/ay in frazioni di mezza larghezza/altezza visibile; f = tessera in primo piano; sh = velo sul testo; chip = etichetta scadenza
  const A = (ax, ay, as, rot, rays, ring, f, sh, chip) => ({ ax, ay, as, rot, rays, ring, f, sh, chip });
  let K, V, FX, FY;
  function states() {
    if (PAGE) {
      const P = mobile ? A(-0.12, 0.6, 0.36, -0.3, 0.75, 1.0, PT, 1, 0) : A(0.6, -0.06, 0.74, -0.3, 0.6, 1.0, PT, 1, 0);
      K = [P]; V = P; FX = mobile ? [1.75, 0] : [-1.75, 0]; FY = mobile ? [0.05, 0] : [0.55, 0];
      return;
    }
    if (!mobile) {
      V = A(0, 0.02, 0.95, 0, 0.6, 1.05, -1, 0, 0);
      K = [
        A(0, -0.3, 0.92, -0.2, 0.8, 1.05, -1, 0, 1),
        A(0.3, -0.12, 0.98, -0.45, 1, 1.05, 0, 1, 1),
        A(0.3, -0.12, 0.98, 0.35, 1, 1.05, 1, 1, 1),
        A(0.3, -0.12, 0.98, -0.2, 1, 1.05, 2, 1, 1),
        A(0.3, -0.12, 0.98, 0.5, 1, 1.05, 3, 1, 1),
        A(0.3, -0.12, 0.98, -0.1, 1, 1.05, 4, 1, 1),
        A(0.52, -0.08, 0.86, -0.3, 0.7, 1.1, -1, 1, 0),
        A(0.15, -0.62, 0.62, 0.2, 0.75, 1.5, -1, 0.5, 0),
        A(0, -0.42, 0.82, 0.15, 0.6, 1.25, 9, 0.2, 0),
        A(0.52, -0.12, 0.9, -0.4, 0.55, 1.05, -1, 1, 0),
        A(0.3, -0.2, 0.92, 0.25, 0.75, 1.1, -1, 0.3, 0)
      ];
      FX = [-1.75, 0.02]; FY = [0.55, 1.45];
    } else {
      V = A(0, 0.05, 0.62, 0, 0.6, 1.1, -1, 0, 0);
      K = [
        A(0, -0.12, 0.62, -0.2, 0.8, 1.0, -1, 0, 1),
        A(-0.12, 0.66, 0.34, -0.45, 0.9, 1.0, 0, 1, 0),
        A(-0.12, 0.66, 0.34, 0.35, 0.9, 1.0, 1, 1, 0),
        A(-0.12, 0.66, 0.34, -0.2, 0.9, 1.0, 2, 1, 0),
        A(-0.12, 0.66, 0.34, 0.5, 0.9, 1.0, 3, 1, 0),
        A(-0.12, 0.66, 0.34, -0.1, 0.9, 1.0, 4, 1, 0),
        A(0.3, 0.55, 0.42, -0.3, 0.7, 1.0, -1, 1, 0),
        A(0.3, 0.55, 0.42, 0.2, 0.7, 1.0, -1, 1, 0),
        A(0.62, 0.8, 0.26, 0.15, 0.45, 1.0, -1, 1, 0),
        A(0.62, 0.8, 0.26, -0.4, 0.45, 1.0, -1, 1, 0),
        A(0, 0.32, 0.5, 0.25, 0.7, 1.0, -1, 0.3, 0)
      ];
      FX = [1.75, 1.75]; FY = [0.05, 0.05];
    }
  }
  states();

  let visW = 1, visH = 1;
  function layout() {
    mobile = innerWidth < 900; states();
    renderer.setSize(innerWidth, innerHeight, false);
    if (composer) { composer.setSize(innerWidth, innerHeight); composer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); }
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    visH = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z; visW = visH * camera.aspect;
  }
  layout(); addEventListener('resize', layout);

  // scroll → progresso continuo tra i punti di ancoraggio
  const ancs = [...doc.querySelectorAll('.anc')].sort((a, b) => a.dataset.k - b.dataset.k);
  let pT = 0, p = 0;
  let st = 1, ready = false;
  const hero = doc.querySelector('.vs-hero > .ph, .vs-hero > .wrap:first-child') || doc.querySelector('.vs-hero');
  function readScroll() {
    if (PAGE) {
      const h = hero ? hero.offsetHeight : innerHeight;
      st = 1 - MathUtils.clamp(scrollY / (h * 0.85), 0, 1);
      root.style.setProperty('--st', st.toFixed(3));
      pT = 0; if (ready) loop(); return;
    }
    const vc = innerHeight / 2;
    const c = ancs.map((s) => { const r = s.getBoundingClientRect(); return r.top + Math.min(r.height, innerHeight * 1.2) / 2; });
    if (vc <= c[0]) { pT = 0; return; }
    for (let i = 0; i < c.length - 1; i++) if (vc < c[i + 1]) { pT = i + (vc - c[i]) / (c[i + 1] - c[i]); return; }
    pT = c.length - 1;
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll(); p = pT;

  const ptr = { x: 0, y: 0 };
  if (finePointer && !reduce) addEventListener('pointermove', (e) => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1; }, { passive: true });

  // vetrina d'ingresso
  let vetOn = root.classList.contains('v-on'), vet = vetOn ? 1 : 0;
  const entra = doc.getElementById('entra');
  if (entra && vetOn) entra.addEventListener('click', () => { vetOn = false; });
  if (reduce) vetOn = vetOn && true;


  // --- tessere cliccabili: passaggio = luce, clic = anteprima ---
  const ray = new Raycaster(), mouse = new Vector2(9, 9);
  let hover = -1, open = -1;
  const tp = doc.createElement('div');
  tp.className = 'tp'; tp.setAttribute('role', 'dialog'); tp.setAttribute('aria-label', 'Anteprima'); tp.hidden = true;
  doc.body.appendChild(tp);
  const blocked = (el) => el && el.closest && el.closest('a,button,input,textarea,select,label,summary,.tp,.ov,.vetrina,.top');
  function pick(x, y) {
    mouse.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const vis = tiles.filter((t) => t.g.scale.x > 0.05);
    const hit = ray.intersectObjects(vis.map((t) => t.bm), false)[0];
    return hit ? vis.find((t) => t.bm === hit.object).j : -1;
  }
  function fill(j) {
    const d = PREV[j];
    let m = d.m;
    if (d.next) {
      const nd = doc.getElementById('nx-d'), nt = doc.getElementById('nx-t');
      m = ['Prossima scadenza', nd && nd.textContent ? nd.textContent + ' · ' + nt.textContent : 'Vedi il calendario aggiornato'];
    }
    tp.innerHTML = `<button class="tp-x" type="button" aria-label="Chiudi l'anteprima">×</button>
      <p class="tp-k">${j < 5 ? 'Area di attività' : 'Anteprima'}</p>
      <p class="tp-t">${esc(d.t)}</p>
      <p class="tp-d">${esc(d.d)}</p>
      ${d.l.length ? `<ul>${d.l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <dl><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></dl>
      <a class="pill" href="${ROOT + d.u}">${esc(d.c)} <i aria-hidden="true">→</i></a>`;
    tp.querySelector('.tp-x').addEventListener('click', () => close());
  }
  function show(j) { open = j; fill(j); tp.hidden = false; requestAnimationFrame(() => tp.classList.add('on')); place(); if (paused) frame(performance.now(), true); }
  function close() { open = -1; tp.classList.remove('on'); tp.hidden = true; }
  function place() {
    if (open < 0) return;
    const p3 = tiles[open].g.position.clone().project(camera);
    let x = (p3.x + 1) / 2 * innerWidth, y = (1 - p3.y) / 2 * innerHeight;
    const w = tp.offsetWidth || 300, h = tp.offsetHeight || 260, gap = 46 * tiles[open].g.scale.x / 0.45;
    let left = x + Math.min(gap, 90);
    if (left + w > innerWidth - 12) left = x - Math.min(gap, 90) - w;
    left = Math.max(12, Math.min(left, innerWidth - w - 12));
    const top = Math.max(70, Math.min(y - h / 2, innerHeight - h - 12));
    if (innerWidth < 600) { tp.style.transform = `translate(12px, ${innerHeight - h - 16}px)`; return; }
    tp.style.transform = `translate(${left.toFixed(0)}px, ${top.toFixed(0)}px)`;
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const j = blocked(e.target) ? -1 : pick(e.clientX, e.clientY);
    if (j !== hover) { hover = j; doc.body.classList.toggle('tile-hover', j >= 0); if (paused) frame(performance.now(), true); }
  }, { passive: true });
  // tocco o clic: riconosciuti da pointerdown/pointerup (su iPhone il "click" non arriva da testo e sfondo)
  let down = null;
  addEventListener('pointerdown', (e) => { down = blocked(e.target) ? null : { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
  addEventListener('pointerup', (e) => {
    if (!down) return;
    const d = down; down = null;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 600) return;   // era uno scroll
    let j = pick(e.clientX, e.clientY);
    if (j < 0) j = near(e.clientX, e.clientY);
    if (j >= 0) { if (open === j) close(); else show(j); }
    else if (open >= 0) close();
  }, { passive: true });
  addEventListener('pointercancel', () => { down = null; }, { passive: true });
  // dito poco preciso: prende il quadratino più vicino entro un piccolo raggio
  function near(x, y) {
    let best = -1, bd = innerWidth < 900 ? 34 : 14;
    tiles.forEach((t) => {
      if (t.g.scale.x < 0.05) return;
      const v = t.g.position.clone().project(camera);
      const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
      const r = t.g.scale.x * innerHeight / visH * 0.6;
      const dd = Math.hypot(sx - x, sy - y) - r;
      if (dd < bd) { bd = dd; best = t.j; }
    });
    return best;
  }
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open >= 0) close(); });
  const lerp = MathUtils.lerp, sm = (x) => x * x * (3 - 2 * x), { damp } = MathUtils;
  const KEYS = ['ax', 'ay', 'as', 'rot', 'rays', 'ring', 'sh', 'chip'];
  // tendina aperta: la "&" passa dietro le voci, le tessere le girano intorno
  let menuOn = false, menuB = 0;
  const MENU = () => (mobile ? A(0.05, 0.6, 0.5, 0, 1, 1.15, -1, 0, 0) : A(0.5, 0.0, 0.95, 0, 1, 1.2, -1, 0, 0));
  doc.addEventListener('imp:menu', (e) => { menuOn = !!(e.detail && e.detail.on); if (menuOn && open >= 0) close(); loop(); if (paused) frame(performance.now(), true); });
  const cur = { ax: 0, ay: 0, as: 1, rot: 0, rays: 0.5, ring: 1, sh: 0, chip: 0 };
  function target() {
    const i0 = Math.max(0, Math.min(K.length - 1, Math.floor(p))), i1 = Math.min(K.length - 1, i0 + 1);
    const f = sm(MathUtils.clamp(p - i0, 0, 1)), a = K[i0], b = K[i1], out = {};
    KEYS.forEach((key) => { out[key] = lerp(a[key], b[key], f); });
    out.focus = tiles.map((_, j) => (a.f === j ? 1 - f : 0) + (b.f === j ? f : 0));
    if (vet > 0.001) { KEYS.forEach((key) => { out[key] = lerp(out[key], V[key], vet); }); out.focus = out.focus.map((x) => x * (1 - vet)); }
    if (menuB > 0.001) { const M = MENU(); KEYS.forEach((key) => { out[key] = lerp(out[key], M[key], menuB); }); out.focus = out.focus.map((x) => x * (1 - menuB)); }
    return out;
  }

  const shade = doc.querySelector('.stage-shade'), chip = doc.getElementById('h-chip');
  const v3 = new Vector3();
  let time = 0, orb = 0, last = performance.now(), paused = reduce;
  function frame(now, instant) {
    const dt = instant ? 1 : Math.min((now - last) / 1000, 0.1); last = now;
    if (!paused) { orb += dt * (hover >= 0 || open >= 0 ? 0.15 : 1); time += dt; }
    const L = (a, b, l) => (instant ? b : damp(a, b, l, dt));
    vet = L(vet, vetOn ? 1 : 0, 1.6);
    menuB = L(menuB, menuOn ? 1 : 0, 3);
    p = L(p, pT, 6);
    const T = target();
    for (const key in cur) cur[key] = L(cur[key], T[key], 3.2);

    const S0 = Math.min(1.15, visH / 5.2, visW / (mobile ? 3.2 : 5.6));
    const ax = cur.ax * visW / 2, ay = cur.ay * visH / 2, as = cur.as * S0;
    const bob = paused ? 0 : Math.sin(time * 0.8) * 0.05;
    ampRig.position.set(ax, ay + bob, 0); ampRig.scale.setScalar(as);
    ampRig.rotation.y = L(ampRig.rotation.y, ptr.x * 0.3, 3);
    ampRig.rotation.x = L(ampRig.rotation.x, -ptr.y * 0.18, 3);
    ampSpin.rotation.y = cur.rot + (paused ? 0 : Math.sin(time * 0.35) * 0.1);
    flare.material.opacity = 0.6 + (paused ? 0 : Math.sin(time * 2.1) * 0.12) + cur.rays * 0.15;
    flare.getWorldPosition(v3);
    rays.position.set(v3.x, v3.y, -2.6);
    rays.scale.setScalar(Math.max(0.65, as));
    rays.material.uniforms.uI.value = cur.rays; rays.material.uniforms.uT.value = time;
    dust.rotation.y = time * 0.012;
    if (shade && !PAGE) shade.style.opacity = cur.sh.toFixed(3);

    const R = 1.75 * cur.ring * as;
    const KX = mobile ? 0.95 : 1.2, OY = ay - 0.1 * as, OZ = 0.25;
    // anelli: lo stesso percorso su cui viaggiano i simboli, più uno inclinato al contrario
    ringA.position.set(ax, OY, OZ); ringA.scale.set(R * KX, R * 0.4, R * 0.75);
    ringB.position.set(ax, OY + 0.05 * as, OZ); ringB.scale.set(R * KX * 1.28, R * 1.28, R * 0.9);
    ringB.rotation.z = 0.12;
    const ringVis = 1 - Math.max(...T.focus) * 0.6;
    ringA.material.opacity = 0.42 * ringVis; ringB.material.opacity = 0.26 * ringVis;
    nodes.forEach((n, i) => {
      const t = orb * (0.35 + i * 0.07) + i * 2.1, onB = i === 1;
      const x = Math.cos(t), y = onB ? -Math.sin(t) * 0.35 : Math.sin(t), z = Math.sin(t);
      if (onB) n.position.set(ax + x * R * KX * 1.28, OY + 0.05 * as + y * R * 1.28 * Math.cos(0.12) + x * R * KX * 1.28 * Math.sin(0.12), OZ + z * R * 0.9);
      else n.position.set(ax + x * R * KX, OY + y * R * 0.4, OZ + z * R * 0.75);
      n.material.opacity = ringVis;
    });
    tiles.forEach((t, j) => {
      t.focus = L(t.focus, T.focus[j], 3.5);
      const f = t.focus, fz = j === 9 ? 1 : 0;
      const a = t.a0 + orb * 0.12;
      t.hov = L(t.hov, (hover === j || open === j) ? 1 : 0, 8);
      const hide = t.extra ? 1 - f : 0;            // la tessera dell'incarico esiste solo lì
      const ox = ax + Math.cos(a) * R * KX;
      const oy = OY + Math.sin(a) * R * 0.4;
      const oz = OZ + Math.sin(a) * R * 0.75;
      const px = ax + FX[fz] * as, py = ay + FY[fz] * as, pz = 2.0;
      t.g.position.set(lerp(ox, px, f), lerp(oy, py, f), lerp(oz, pz, f));
      const base = (0.44 + 0.04 * t.jit) * Math.max(as, 0.5) * (mobile ? 1.15 : 1);
      t.g.scale.setScalar(Math.max(0.0001, base * (1 + f * (mobile ? 0.7 : 0.95) + t.hov * 0.25) * (1 - hide)));
      // la scheda compare solo in primo piano; il simbolo gira su se stesso in orbita
      const cs = 0;                                  // niente schede quadrate: resta sempre il simbolo
      t.card.scale.setScalar(0.0001);
      t.sym.scale.setScalar(1.25 + t.hov * 0.15);
      t.sym.rotation.y = paused ? t.ph : (time * (0.45 + t.hov * 1.4) * (1 - f * 0.55) + t.ph);
      t.sym.rotation.x = paused ? 0 : Math.sin(time * 0.5 + t.ph) * 0.18;
      const anyF = Math.max(...T.focus), dim = 1 - anyF * 0.4 * (1 - f);
      if (t.cardMat) t.cardMat.opacity = cs;
      t.sMat.emissiveIntensity = 1 + t.hov * 3 + f * 1.8;
      t.frameMat.color.copy(GOLD).multiplyScalar((0.45 + f * 1.6) * dim * 0.6);
      t.haloMat.opacity = (0.06 + f * 0.08 + t.hov * 0.3) * Math.max(dim, t.hov);
    });

    // etichetta "Prossima scadenza" agganciata alla tessera del calendario
    if (chip) {
      const t5 = tiles[5].g.position; v3.copy(t5).project(camera);
      const vis = cur.chip > 0.5 && t5.z > 0 && v3.z < 1 && vet < 0.2;
      chip.classList.toggle('vis', vis);
      if (vis) chip.style.transform = `translate(${((v3.x + 1) / 2 * innerWidth + 34).toFixed(1)}px,${((1 - v3.y) / 2 * innerHeight - 22).toFixed(1)}px)`;
    }

    place();
    if (composer) composer.render(); else renderer.render(scene, camera);
  }

  // ciclo: fermo se la scheda non si vede o in pausa
  const pauseBtn = doc.getElementById('st-pause');
  let running = false;
  function loop() {
    const need = !doc.hidden && !paused && (st > 0.01 || menuOn || menuB > 0.01);
    if (need && !running) { last = performance.now(); renderer.setAnimationLoop((t) => frame(t)); running = true; }
    if (!need && running) { renderer.setAnimationLoop(null); running = false; }
  }
  doc.addEventListener('visibilitychange', loop);
  addEventListener('scroll', () => { if (paused) frame(performance.now(), true); }, { passive: true });
  addEventListener('resize', () => { if (paused) frame(performance.now(), true); });
  doc.addEventListener('imp:piano', () => { if (paused) frame(performance.now(), true); });
  function setPaused(v) {
    paused = v;
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', v ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', v ? "Riprendi l'animazione" : "Metti in pausa l'animazione");
      pauseBtn.classList.toggle('is-paused', v);
    }
    loop(); if (v) frame(performance.now(), true);
  }
  if (pauseBtn) pauseBtn.addEventListener('click', () => setPaused(!paused));
  if (entra && reduce) entra.addEventListener('click', () => setTimeout(() => frame(performance.now(), true), 50));
  ready = true;
  frame(performance.now(), true);
  setPaused(paused);
  requestAnimationFrame(() => root.classList.add('has-3d'));
  window.__imp3d = { renderer, scene, camera, frame, tiles, get p() { return p; } };
}

start();
