# Índice de saúde do CRM: o que corrigir primeiro e quanto dinheiro depende disso

> Reconstrução com dados fictícios de um tipo de problema que resolvo. O único dado real é o da seção "Resultado na vida real", sem identificar a empresa. Código escrito com apoio de IA a partir das regras e do método que aplico.

## Em um minuto

A liderança decide previsão e prioridade com o que está no CRM. O índice dá uma nota de 0 a 100 para cada negócio e responde três perguntas: **dá para confiar no número, o que está quebrado e quem corrige o quê.**

Na base de exemplo, com 160 negócios:

- **R$ 344 mil, 14% do valor em aberto, estão em negócios com nota abaixo de 60.** Eu não usaria esse valor em uma previsão sem revisar.
- **Cada time falha por um motivo diferente.** Cobrar "preencham o CRM" de todos não resolveria nenhum.
- **Evidência é a primeira correção:** sozinha, faria o índice subir 7 pontos.

![Índice por time](imagens/indice-por-time.svg)

![Ganho por critério](imagens/ganho-por-criterio.svg)

## Resultado na vida real

Criei um indicador próprio de saúde de uso do CRM que foi aplicado a **6 equipes**, entre comercial e operações. Critérios, pesos e números desta página são outros, inventados para o exemplo.

## Como a nota é formada

| Critério | Pergunta | Peso | O que fazer quando falha |
|---|---|---|---|
| Prazo | Passou do prazo da etapa? | 30% | Mover, renegociar a data ou encerrar |
| Evidência | Existe prova do que foi registrado? | 25% | Anexar gravação ou anotação |
| Campos obrigatórios | Os quatro campos estão preenchidos? | 25% | Completar |
| Atividade recente | Houve contato nos últimos 7 dias? | 20% | Fazer contato ou encerrar |

```mermaid
flowchart LR
  A[Negócios no CRM] --> B[Nota por negócio]
  B --> C[Índice e causa por time]
  B --> D[Valor em risco]
  B --> E[Fila de correção com ação]
  C & D --> F[Reunião semanal da liderança]
  E --> G[Rotina do time]
```

## Decisões que fazem diferença

- **O índice aponta causa, não culpado.** Testei a ordem dos times mudando os pesos em até 50%, mil vezes. O último lugar só se manteve em 65% delas. Então ele não serve para ranking nem para bônus. A causa de cada time, sim, orienta a ação.
- **A fila é ordenada por dinheiro.** Valor do negócio vezes pontos perdidos. Corrigir na ordem alfabética seria mais fácil e ajudaria menos.
- **Nota alta não quer dizer venda boa.** O índice mede se o processo foi seguido. Quem mede a qualidade da oportunidade é outro indicador.

## O risco: o time aprender a agradar o índice

| Atalho | Como percebo | Como evito |
|---|---|---|
| Registrar atividade vazia só para zerar o prazo de 7 dias | Muita atividade sem mudança de etapa nem próximo passo | Conferir uma amostra por semana |
| Mover a etapa e voltar | Negócio passa duas vezes pela mesma etapa | Contar o tempo total na etapa, não só a última entrada |
| Anexar qualquer link como evidência | Mesmo link em vários negócios | Regra de link repetido |

## No HubSpot

[`hubspot/nota-do-negocio.js`](hubspot/nota-do-negocio.js) é a ação de código personalizado que calcula a nota dentro de um workflow de negócio. Um teste garante que ela dá o mesmo resultado do módulo principal.

- **Quando roda:** ao mudar etapa, dono ou próximo passo, e uma vez por dia nos negócios abertos, porque o prazo vence sem ninguém mexer no registro.
- **O que grava:** `nota_saude` e `falhas_saude`, que alimentam listas, tarefas e painel nativos.
- **Por que código e não fluxo:** são quatro critérios com pesos. Em ramos de workflow, cada mudança de peso viraria retrabalho.

## Implantar em quatro semanas

1. **Semana 1:** combinar com cada área o prazo de cada etapa e o que vale como evidência.
2. **Semana 2:** calcular sem divulgar e comparar 30 notas com a leitura de uma pessoa.
3. **Semana 3:** abrir para os times, só com a fila de correção.
4. **Semana 4:** levar índice e valor em risco para a reunião da liderança.

## Executar

```bash
npm run relatorio   # tabelas no terminal e gráficos em imagens/
npm test            # 9 testes
```

Node.js 20 ou mais novo, sem dependências.

## Situação

| Item | Estado |
|---|---|
| Regras, valor em risco, fila e teste dos pesos | Prontos e testados com dados fictícios |
| Ação do HubSpot | Testada fora do portal. Os nomes das propriedades precisam ser conferidos em cada conta |
| Relação entre nota e fechamento | Não medida. Depende de histórico real |
