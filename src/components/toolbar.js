// Barra de herramientas: presets, cargar/importar/exportar JSON, PNG y badge de estado.
export function initToolbar(doc, actions){
  doc.getElementById('btnCargar').onclick = ()=>actions.loadPreset();
  doc.getElementById('btnExport').onclick = ()=>actions.exportJSON();
  doc.getElementById('btnImport').onclick = ()=>doc.getElementById('fileInput').click();
  doc.getElementById('fileInput').onchange = e=>actions.importFile(e);
  doc.getElementById('btnPng').onclick = ()=>actions.exportPNG();
}

export function markPreset(doc, name){
  doc.querySelectorAll('.preset-btn').forEach(x=>x.classList.toggle('preset-on', x.dataset.preset===name));
}

export function setStatus(doc, txt, color){
  const statusText = doc.getElementById('statusText');
  const statusDot = doc.getElementById('statusDot');
  statusText.textContent = txt;
  statusDot.style.background = color;
  statusDot.style.boxShadow = '0 0 6px '+color;
}
