// Punto de entrada: monta la vista, cablea DOM <-> servicios y arranca con el
// preset "Marcha Normal" (estado inicial idéntico al monolito original).
import './styles.css';
import viewHTML from './views/SimulatorView.html?raw';

import { state, ctxFromState, loadPreset, changeN, toggleFault } from './store.js';
import { simulate } from './services/cnnEngine.js';
import { runGA } from './services/geneticOptimizer.js';
import { runGD } from './services/gradientOptimizer.js';
import { initPatternEditor, draw, sizeCanvas } from './canvas/patternEditor.js';
import { initSliders, syncSliders } from './components/sliders.js';
import { initControls } from './components/controls.js';
import { initToolbar, markPreset, setStatus } from './components/toolbar.js';
import { buildMatrix } from './components/matrixEditor.js';
import { initOptimizationPanel, updateMetrics } from './components/optimizationPanel.js';
import { buildConfig, downloadBlob, downloadDataURL, parseConfig, applyConfig } from './utils/io.js';

const doc = document;
doc.getElementById('app').innerHTML = viewHTML;

let Y1 = [];
let bestHistory = [];
let currentPreset = 'normal';

function resimulate(){ Y1 = simulate(state.T, state.N, ctxFromState(state)); }
function redraw(){ draw(state, Y1); }
function refreshMetrics(){ updateMetrics(doc, state, Y1, bestHistory); }
function refreshAll(){ redraw(); refreshMetrics(); }

const mainCanvas = doc.getElementById('main');
const slidersWrap = doc.getElementById('sliders');
const matrixWrap = doc.getElementById('matrix');

function onWeightChange(){ resimulate(); redraw(); refreshMetrics(); }
function afterLoad(){
  resimulate(); redraw(); refreshMetrics();
  buildMatrix(matrixWrap, state, onWeightChange);
}

/* --- canvas / editor de patrón --- */
initPatternEditor(mainCanvas, {
  getState: ()=>state,
  toggleFault: (i)=>{ toggleFault(i); redraw(); },
  redraw: ()=>redraw()
});

/* --- sliders --- */
initSliders(slidersWrap, state, (key, v)=>{
  if(key==='N'){ changeN(Math.round(v)); }
  else { state[key] = v; }
  resimulate(); redraw(); refreshMetrics();
  return key==='N' ? state.N : state[key];
});

/* --- controles de simulación --- */
initControls(doc, state, {
  redraw: ()=>redraw(),
  resimulate: ()=>resimulate(),
  updateMetrics: ()=>refreshMetrics(),
  setStatus: (t,c)=>setStatus(doc,t,c)
});

/* --- barra de herramientas --- */
initToolbar(doc, {
  loadPreset: ()=>{ loadPreset(currentPreset); markPreset(doc,currentPreset); afterLoad(); },
  exportJSON: ()=>{
    downloadBlob(new Blob([JSON.stringify(buildConfig(state),null,2)],{type:'application/json'}), 'hexapodo_config.json');
  },
  importFile: (e)=>{
    const f = e.target.files[0];
    if(!f) return;
    const r = new FileReader();
    r.onload = ()=>{
      try{
        const cfg = parseConfig(r.result);
        applyConfig(state, cfg);
        state.tCur = state.N;
        syncSliders(slidersWrap, state);
        afterLoad();
      }catch(err){
        alert(err.message);
      }
    };
    r.readAsText(f);
    e.target.value = '';
  },
  exportPNG: ()=>{
    downloadDataURL(mainCanvas.toDataURL('image/png'), 'grafica_andar.png');
  }
});
doc.querySelectorAll('.preset-btn').forEach(b=>{
  b.addEventListener('click', ()=>{
    currentPreset = b.dataset.preset;
    markPreset(doc, currentPreset);
    loadPreset(currentPreset);
    afterLoad();
  });
});

/* --- panel de optimización --- */
initOptimizationPanel(doc, state, { onOptimize: async ()=>{
  if(state.optimizing) return;
  state.optimizing = true;
  const btnOpt = doc.getElementById('btnOpt');
  btnOpt.classList.add('flash');
  btnOpt.textContent = '⚡ Optimizando…';
  const ctx = ctxFromState(state);
  const onProgress = (g, total, mse, bestT)=>{
    doc.getElementById('mIter').textContent = g+' / '+total;
    state.T = bestT;
    state.tCur = state.N;
    resimulate(); redraw(); refreshMetrics();
  };
  const bestT = state.method==='GA'
    ? await runGA(ctx, onProgress, bestHistory)
    : await runGD(ctx, onProgress, bestHistory);
  state.T = bestT;
  state.optimizing = false;
  btnOpt.classList.remove('flash');
  btnOpt.textContent = '⚡ Optimizar Pesos';
  resimulate(); redraw(); refreshMetrics();
  buildMatrix(matrixWrap, state, onWeightChange);
  setStatus(doc, 'Simulación Activa (10 ms/paso)', '#00E676');
}});

/* --- arranque --- */
window.addEventListener('resize', ()=>{ sizeCanvas(); redraw(); });
loadPreset('normal');
sizeCanvas();
buildMatrix(matrixWrap, state, onWeightChange);
resimulate();
redraw();
refreshMetrics();
markPreset(doc, 'normal');
setStatus(doc, 'Simulación Activa (10 ms/paso)', '#00E676');
