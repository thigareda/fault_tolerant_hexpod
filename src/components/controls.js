// Controles de simulación: ▶ Reproducir, ❚❚ Pausa, ▶❘ Paso a paso, ↺ Reiniciar
// y el toggle "Invertir colores". La animación avanza el cursor 1 unidad por
// frame con requestAnimationFrame (igual que el monolito original; el
// "10 ms/paso" del badge es la etiqueta del ciclo del firmware, no un timer).
let rafId = null;

export function initControls(doc, state, actions){
  const btnPlay = doc.getElementById('btnPlay');
  const btnPause = doc.getElementById('btnPause');
  const btnStep = doc.getElementById('btnStep');
  const btnReset = doc.getElementById('btnReset');

  btnPlay.onclick = ()=>{
    if(state.tCur >= state.N) state.tCur = 0;
    state.playing = true;
    const step = ()=>{
      if(!state.playing){ rafId=null; return; }
      state.tCur = Math.min(state.tCur+1, state.N);
      actions.redraw();
      if(state.tCur >= state.N) state.playing = false;
      if(state.playing) rafId = requestAnimationFrame(step);
      else { rafId=null; actions.setStatus('Simulación Activa (10 ms/paso)','#00E676'); }
    };
    actions.setStatus('Simulación Activa (10 ms/paso)','#00E676');
    rafId = requestAnimationFrame(step);
  };
  btnPause.onclick = ()=>{
    state.playing = false;
    if(rafId){ cancelAnimationFrame(rafId); rafId=null; }
    actions.setStatus('Simulación Pausada','#E53935');
  };
  btnStep.onclick = ()=>{
    state.playing = false;
    state.tCur = Math.min(state.tCur+1, state.N);
    actions.redraw();
  };
  btnReset.onclick = ()=>{
    state.playing = false;
    if(rafId){ cancelAnimationFrame(rafId); rafId=null; }
    state.tCur = 0;
    actions.resimulate();
    actions.redraw();
    actions.updateMetrics();
    actions.setStatus('Simulación Activa (10 ms/paso)','#00E676');
  };
  doc.getElementById('chkInvert').onchange = e=>{
    state.invert = e.target.checked;
    actions.redraw();
  };
}
