function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function simularImpacteAmbiental(estrategia, percentatgeRendaBaixa) {
  let millora, costBase;
  if (estrategia === "Compostatge comunitari") {
    millora = randInt(40, 90);
    costBase = randInt(20, 50);
  } else {
    millora = randInt(10, 30);
    costBase = randInt(60, 100);
  }
  // El cost d'accés puja si l'estratègia no preveu suport a famílies vulnerables
  const costAcces = Math.round((costBase + percentatgeRendaBaixa * 0.3) * 10) / 10;
  return { millora, costAcces };
}

let comptador = 0;
let historial = [];
let grafic = null;

const selEstrategia = document.getElementById('estrategia');
const inputRenda = document.getElementById('percentatgeRendaBaixa');
const valorRendaBaixa = document.getElementById('valorRendaBaixa');
const cosTaula = document.getElementById('cosTaula');
const ctxGrafic = document.getElementById('graficResultats');

inputRenda.addEventListener('input', () => {
  valorRendaBaixa.textContent = inputRenda.value + '%';
});

function actualitzarGrafic() {
  const mitjanes = {};
  ['Compostatge comunitari', 'Abocador tradicional'].forEach(est => {
    const registres = historial.filter(r => r.estrategia === est);
    if (registres.length) {
      mitjanes[est] = {
        millora: registres.reduce((a, r) => a + r.millora, 0) / registres.length,
        cost: registres.reduce((a, r) => a + r.costAcces, 0) / registres.length
      };
    }
  });

  const etiquetes = Object.keys(mitjanes);
  const dadesMillora = etiquetes.map(e => mitjanes[e].millora.toFixed(1));
  const dadesCost = etiquetes.map(e => mitjanes[e].cost.toFixed(1));

  if (grafic) grafic.destroy();
  grafic = new Chart(ctxGrafic, {
    type: 'bar',
    data: {
      labels: etiquetes,
      datasets: [
        { label: 'Millora ambiental mitjana (%)', data: dadesMillora, backgroundColor: '#1D6FA5' },
        { label: "Cost d'accés mitjà", data: dadesCost, backgroundColor: '#8ECAE6' }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

document.getElementById('btnSimular').addEventListener('click', () => {
  const estrategia = selEstrategia.value;
  const percentatgeRendaBaixa = Number(inputRenda.value);
  const resultat = simularImpacteAmbiental(estrategia, percentatgeRendaBaixa);
  comptador++;
  historial.push({ id: comptador, estrategia, ...resultat });

  const fila = document.createElement('tr');
  fila.innerHTML = `<td>${comptador}</td><td>${estrategia}</td><td>${resultat.millora}%</td><td>${resultat.costAcces}</td>`;
  cosTaula.appendChild(fila);

  actualitzarGrafic();
});

document.getElementById('btnReiniciar').addEventListener('click', () => {
  comptador = 0;
  historial = [];
  cosTaula.innerHTML = '';
  if (grafic) { grafic.destroy(); grafic = null; }
});