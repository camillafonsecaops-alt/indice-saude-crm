'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { PESOS, avaliarRegistro, resumirPorTime, valorEmRisco, ganhoPorCriterio, filaDeCorrecao, firmezaDoRanking } = require('./indice');
const { gerar } = require('./dados');
const acao = require('./hubspot/nota-do-negocio');

const HOJE = '2026-01-20';
const bom = {
  id: 'R-001', time: 'Time A', responsavel: 'Pessoa 1', etapa: 'Qualificação', origem: 'Site',
  proximoPasso: 'Reunião', entrouNaEtapa: '2026-01-18', prazoDaEtapaDias: 5,
  linkEvidencia: 'gravacao-001', ultimaAtividade: '2026-01-19',
};

test('registro completo recebe 100', () => {
  assert.deepStrictEqual(avaliarRegistro(bom, HOJE).falhas, []);
  assert.strictEqual(avaliarRegistro(bom, HOJE).nota, 100);
});

test('etapa vencida perde o peso de prazo', () => {
  const r = avaliarRegistro({ ...bom, entrouNaEtapa: '2026-01-01' }, HOJE);
  assert.strictEqual(r.nota, 70);
  assert.deepStrictEqual(r.falhas, ['prazo']);
});

test('integridade é proporcional aos campos preenchidos', () => {
  const r = avaliarRegistro({ ...bom, origem: '', proximoPasso: null }, HOJE);
  assert.strictEqual(r.nota, 88);
});

test('resumo ordena o time mais frágil primeiro e aponta a causa', () => {
  const ruim = { ...bom, id: 'R-002', time: 'Time B', linkEvidencia: '' };
  const resumo = resumirPorTime([bom, ruim], HOJE);
  assert.strictEqual(resumo[0].time, 'Time B');
  assert.strictEqual(resumo[0].principalFalha, 'evidencia');
});

test('valor em risco soma só os negócios abaixo do corte', () => {
  const fragil = { ...bom, id: 'R-003', valor: 300, linkEvidencia: '', ultimaAtividade: '2025-12-01' };
  assert.deepStrictEqual(valorEmRisco([{ ...bom, valor: 700 }, fragil], HOJE), { negocios: 1, valor: 300, participacao: 30 });
});

test('ganhos por critério somam exatamente os pontos que faltam para 100', () => {
  const base = gerar();
  const ganhos = ganhoPorCriterio(base, HOJE).reduce((s, g) => s + g.pontos, 0);
  const media = base.reduce((s, r) => s + avaliarRegistro(r, HOJE).nota, 0) / base.length;
  assert.ok(Math.abs(100 - media - ganhos) < 0.5);
});

test('fila coloca valor alto com muita falha na frente e diz o que fazer', () => {
  const caro = { ...bom, id: 'R-004', valor: 50000, linkEvidencia: '' };
  const barato = { ...bom, id: 'R-005', valor: 500, linkEvidencia: '', ultimaAtividade: '2025-12-01' };
  const fila = filaDeCorrecao([barato, caro, { ...bom, valor: 90000 }], HOJE);
  assert.deepStrictEqual(fila.map((f) => f.id), ['R-004', 'R-005']);
  assert.match(fila[0].acao, /gravação/);
});

test('firmeza é uma proporção e aponta o último do ranking atual', () => {
  const f = firmezaDoRanking(gerar(), HOJE, { rodadas: 200 });
  assert.strictEqual(f.ultimo, resumirPorTime(gerar(), HOJE)[0].time);
  assert.ok(f.manteve >= 0 && f.manteve <= 1);
});

test('ação do HubSpot dá a mesma nota do módulo, com datas em milissegundos', async () => {
  const ms = (d) => String(new Date(d).getTime());
  const inputFields = {
    hubspot_owner_id: '1', dealstage: 'qualificacao', hs_analytics_source: 'PAID_SEARCH', hs_next_step: '',
    hs_v2_date_entered_current_stage: ms('2026-01-01'), prazo_da_etapa_dias: '5', link_evidencia: 'x', notes_last_updated: ms('2026-01-19'),
  };
  const saida = acao.calcular(inputFields, new Date(HOJE).getTime());
  const esperado = avaliarRegistro({ ...bom, proximoPasso: '', entrouNaEtapa: '2026-01-01' }, HOJE);
  assert.strictEqual(saida.nota_saude, esperado.nota);
  assert.strictEqual(saida.falhas_saude, 'prazo;integridade');
  assert.deepStrictEqual(acao.PESOS, PESOS);
});
