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

// Quanto dinheiro está em negócios que a liderança não deveria usar para decidir.
function valorEmRisco(registros, hoje, corte = 60) {
  const total = registros.reduce((s, r) => s + Number(r.valor), 0);
  const frageis = registros.filter((r) => avaliarRegistro(r, hoje).nota < corte);
  const valor = frageis.reduce((s, r) => s + Number(r.valor), 0);
  return { negocios: frageis.length, valor, participacao: total ? Math.round((valor / total) * 100) : 0 };
}

// Se um critério fosse corrigido em todos os registros, quantos pontos o índice subiria?
function ganhoPorCriterio(registros, hoje, pesos = PESOS) {
  return Object.keys(pesos).map((criterio) => {
    const perdido = registros.reduce((s, r) => s + (1 - CRITERIOS[criterio](r, hoje)) * pesos[criterio], 0);
    return { criterio, pontos: Math.round((perdido / registros.length) * 1000) / 10 };
  }).sort((a, b) => b.pontos - a.pontos);
}

const ACOES = {
  prazo: 'mover de etapa, renegociar a data ou encerrar',
  evidencia: 'anexar gravação ou anotação da última conversa',
  engajamento: 'fazer contato ou encerrar',
  integridade: 'completar os campos obrigatórios',
};

// Fila de trabalho: primeiro o que tem mais valor e mais pontos perdidos, já com a ação.
function filaDeCorrecao(registros, hoje, limite = 10) {
  return registros.map((r) => {
    const a = avaliarRegistro(r, hoje);
    return { id: r.id, time: r.time, valor: Number(r.valor), nota: a.nota, acao: a.falhas.map((f) => ACOES[f]).join('; ') };
  }).filter((r) => r.nota < 100)
    .sort((a, b) => b.valor * (100 - b.nota) - a.valor * (100 - a.nota))
    .slice(0, limite);
}

// O ranking depende dos pesos? Sorteia pesos ao redor dos atuais e conta quantas vezes o último lugar se mantém.
function firmezaDoRanking(registros, hoje, { rodadas = 1000, variacao = 0.5, semente = 11 } = {}) {
  let s = semente;
  const sorteio = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const ultimo = resumirPorTime(registros, hoje)[0].time;
  let manteve = 0;
  for (let i = 0; i < rodadas; i += 1) {
    const novos = Object.fromEntries(Object.entries(PESOS).map(([k, p]) => [k, p * (1 + (sorteio() * 2 - 1) * variacao)]));
    const total = Object.values(novos).reduce((a, b) => a + b, 0);
    for (const k of Object.keys(novos)) novos[k] /= total;
    if (resumirPorTime(registros, hoje, novos)[0].time === ultimo) manteve += 1;
  }
  return { ultimo, manteve: manteve / rodadas };
}

module.exports = { PESOS, avaliarRegistro, resumirPorTime, valorEmRisco, ganhoPorCriterio, filaDeCorrecao, firmezaDoRanking };
