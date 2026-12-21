// Sliders de parámetros del firmware. onChange(key, value) debe devolver el
// valor final a mostrar (para 'N' lo ajusta changeN internamente).
export const SLIDER_DEFS = [
  ['mu','μ (Ganancia estado 1)',0.1,1.5,0.05,0.50],
  ['s','s (Acoplamiento cruzado)',0.1,2.0,0.05,1.00],
  ['i1','i1 (Bias 1)',-1.5,0.5,0.05,-0.30],
  ['i2','i2 (Bias 2)',-0.5,1.5,0.05,0.30],
  ['h','h (Paso integración Euler)',0.1,1.5,0.05,1.00],
  ['umbral','Umbral Aire/Piso',0.05,0.8,0.01,0.20],
  ['N','Columnas (Tiempo N)',50,150,1,110],
  ['seed','Semilla Aleatoria',1,999,1,42],
];

const fmtFor = key => (key==='N'||key==='seed') ? v=>String(Math.round(v)) : v=>v.toFixed(2);

export function initSliders(container, state, onChange){
  container.innerHTML='';
  SLIDER_DEFS.forEach(([key,label,min,max,step])=>{
    const row = document.createElement('div'); row.className = 'sl';
    const lab = document.createElement('label'); lab.textContent = label;
    const inp = document.createElement('input'); inp.type = 'range';
    inp.min = min; inp.max = max; inp.step = step; inp.value = state[key];
    const val = document.createElement('span'); val.className = 'val';
    val.textContent = fmtFor(key)(state[key]);
    inp.addEventListener('input', ()=>{
      const v = parseFloat(inp.value);
      const final = onChange(key, v);
      val.textContent = fmtFor(key)(final);
    });
    row.append(lab, inp, val);
    container.appendChild(row);
  });
}

export function syncSliders(container, state){
  container.querySelectorAll('.sl').forEach((row,i)=>{
    const key = SLIDER_DEFS[i][0];
    row.querySelector('input').value = state[key];
    row.querySelector('.val').textContent = fmtFor(key)(state[key]);
  });
}
