'use strict';
const { mkdirSync, writeFileSync } = require('node:fs');
const { barras } = require('./grafico');
const { HOJE, gerar } = require('./dados');
const { resumirPorTime, valorEmRisco, ganhoPorCriterio, filaDeCorrecao, firmezaDoRanking } = require('./indice');

const base = gerar();
const times = resumirPorTime(base, HOJE);
const ganhos = ganhoPorCriterio(base, HOJE);
const nomes = { prazo: 'Prazo da etapa', evidencia: 'Evidência', engajamento: 'Atividade recente', integridade: 'Campos obrigatórios' };
console.table(times);
console.log('Em negócios com nota abaixo de 60:', valorEmRisco(base, HOJE));
console.table(ganhos);
console.log('Último do ranking se mantém ao mudar os pesos em até 50%:', firmezaDoRanking(base, HOJE));
console.table(filaDeCorrecao(base, HOJE, 5));

mkdirSync('imagens', { recursive: true });
writeFileSync('imagens/indice-por-time.svg', barras({
  titulo: 'Cada time falha por um motivo diferente', apoio: 'Índice de 0 a 100 e a falha mais frequente de cada time. Dados fictícios.',
  legenda: [['azul', 'Índice do time, com a falha mais frequente ao lado']],
  itens: times.map((t) => ({ nome: t.time, valor: t.indice, rotulo: `${t.indice} (${nomes[t.principalFalha].toLowerCase()})`, cor: 'azul' })),
}));
writeFileSync('imagens/ganho-por-criterio.svg', barras({
  titulo: `${nomes[ganhos[0].criterio]} é o que mais faria o índice subir`, apoio: 'Pontos recuperados se o critério fosse corrigido em toda a base. Dados fictícios.',
  legenda: [['azul', 'Primeira correção'], ['cinza', 'Demais critérios']],
  itens: ganhos.map((g, i) => ({ nome: nomes[g.criterio], valor: g.pontos, rotulo: `${String(g.pontos).replace('.', ',')} pontos`, cor: i ? 'cinza' : 'azul' })),
}));
