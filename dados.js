'use strict';
// Base fictícia e sempre igual (semente fixa). Cada time tem um problema diferente, para mostrar que o índice aponta a causa.
const HOJE = '2026-01-20';
const TIMES = {
  'Pré-vendas': { prazo: 0.1, evidencia: 0.55, engajamento: 0.1, campo: 0.05, valor: 9000 },
  Vendas: { prazo: 0.5, evidencia: 0.25, engajamento: 0.3, campo: 0.1, valor: 22000 },
  Implantação: { prazo: 0.3, evidencia: 0.1, engajamento: 0.15, campo: 0.35, valor: 18000 },
  'Pós-venda': { prazo: 0.15, evidencia: 0.2, engajamento: 0.45, campo: 0.1, valor: 14000 },
};

function gerar(semente = 42) {
  let s = semente;
  const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const antes = (dias) => new Date(new Date(HOJE).getTime() - dias * 864e5).toISOString().slice(0, 10);
  const registros = [];
  for (const [time, p] of Object.entries(TIMES)) {
    for (let i = 0; i < 40; i += 1) {
      const campo = (v) => (r() < p.campo ? '' : v);
      registros.push({
        id: `N-${String(registros.length + 1).padStart(3, '0')}`, time,
        valor: Math.round((p.valor * (0.5 + r())) / 100) * 100,
        responsavel: campo('Pessoa'), etapa: 'Em andamento', origem: campo('Site'), proximoPasso: campo('Reunião'),
        prazoDaEtapaDias: 10, entrouNaEtapa: antes(r() < p.prazo ? 11 + Math.floor(r() * 30) : Math.floor(r() * 10)),
        linkEvidencia: r() < p.evidencia ? '' : 'gravacao', ultimaAtividade: antes(r() < p.engajamento ? 8 + Math.floor(r() * 30) : Math.floor(r() * 7)),
      });
    }
  }
  return registros;
}

module.exports = { HOJE, gerar };
