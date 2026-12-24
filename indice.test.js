'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { avaliarRegistro, resumirPorTime } = require('./indice');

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
