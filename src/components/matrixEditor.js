// Editor de la matriz de pesos sinápticos T (6x12 = 72 pesos).
// Color por signo: positivo = tinte embers/rojo, cero = slate, negativo = azul.
import { LEGS } from '../services/cnnEngine.js';

export function fmtW(v){
  return Math.abs(v) < 0.005 ? '0.00' : (v>0?'+':'') + v.toFixed(2);
}

export function styleCell(inp, v){
  if(v>0){ const a=0.15+0.6*Math.abs(v); inp.style.background = `rgba(184,38,1,${a})`; }
  else if(v<0){ const a=0.15+0.6*Math.abs(v); inp.style.background = `rgba(56,182,255,${a})`; }
  else { inp.style.background = '#1a2b3d'; }
}

function th(t){ const x=document.createElement('th'); x.textContent=t; return x; }

export function buildMatrix(container, state, onChange){
  container.innerHTML='';
  const tbl = document.createElement('table'); tbl.className = 'mx';
  const head = document.createElement('tr');
  head.appendChild(th(''));
  for(let k=0;k<6;k++){
    head.appendChild(th('y1_'+LEGS[k]));
    head.appendChild(th('y2_'+LEGS[k]));
  }
  tbl.appendChild(head);
  for(let i=0;i<6;i++){
    const tr = document.createElement('tr');
    const rl = document.createElement('td'); rl.className = 'rl'; rl.textContent = LEGS[i];
    tr.appendChild(rl);
    for(let j=0;j<12;j++){
      const td = document.createElement('td');
      const inp = document.createElement('input'); inp.type = 'text';
      inp.value = fmtW(state.T[i][j]);
      styleCell(inp, state.T[i][j]);
      inp.addEventListener('change', ()=>{
        let v = parseFloat(inp.value);
        if(isNaN(v)) v = 0;
        v = Math.max(-1, Math.min(1, v));
        state.T[i][j] = v;
        inp.value = fmtW(v);
        styleCell(inp, v);
        onChange(i, j, v);
      });
      td.appendChild(inp);
      tr.appendChild(td);
    }
    tbl.appendChild(tr);
  }
  container.appendChild(tbl);
}
