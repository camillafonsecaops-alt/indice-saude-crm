'use strict';

// Índice de saúde do CRM: mede aderência ao processo, registro a registro.
// Pesos e prazos abaixo são exemplos; cada operação calibra os seus.

const PESOS = { prazo: 0.3, evidencia: 0.25, engajamento: 0.2, integridade: 0.25 };
const CAMPOS_OBRIGATORIOS = ['responsavel', 'etapa', 'origem', 'proximoPasso'];
const UM_DIA = 24 * 60 * 60 * 1000;

const preenchido = (v) => v !== undefined && v !== null && String(v).trim() !== '';

function diasEntre(inicio, fim) {
  return (new Date(fim) - new Date(inicio)) / UM_DIA;
}

// Cada critério devolve um valor entre 0 e 1.
const CRITERIOS = {
  prazo: (r, hoje) => (preenchido(r.entrouNaEtapa) && diasEntre(r.entrouNaEtapa, hoje) <= r.prazoDaEtapaDias ? 1 : 0),
  evidencia: (r) => (preenchido(r.linkEvidencia) ? 1 : 0),
  engajamento: (r, hoje) => (preenchido(r.ultimaAtividade) && diasEntre(r.ultimaAtividade, hoje) <= 7 ? 1 : 0),
  integridade: (r) => CAMPOS_OBRIGATORIOS.filter((c) => preenchido(r[c])).length / CAMPOS_OBRIGATORIOS.length,
};

function avaliarRegistro(registro, hoje, pesos = PESOS) {
  const notas = {};
  let total = 0;
  for (const [nome, peso] of Object.entries(pesos)) {
    notas[nome] = CRITERIOS[nome](registro, hoje);
    total += notas[nome] * peso;
  }
  const falhas = Object.keys(notas).filter((n) => notas[n] < 1);
  return { id: registro.id, time: registro.time, nota: Math.round(total * 100), falhas };
}

function resumirPorTime(registros, hoje, pesos = PESOS) {
  const times = new Map();
  for (const r of registros) {
    const av = avaliarRegistro(r, hoje, pesos);
    const t = times.get(av.time) || { time: av.time, registros: 0, soma: 0, falhas: {} };
    t.registros += 1;
    t.soma += av.nota;
    for (const f of av.falhas) t.falhas[f] = (t.falhas[f] || 0) + 1;
    times.set(av.time, t);
  }
  return [...times.values()]
    .map((t) => ({
      time: t.time,
      registros: t.registros,
      indice: Math.round(t.soma / t.registros),
      principalFalha: Object.entries(t.falhas).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
    }))
    .sort((a, b) => a.indice - b.indice);
}

module.exports = { PESOS, avaliarRegistro, resumirPorTime };
