# Índice de saúde do CRM

> Reconstrução com dados fictícios de um tipo de problema que resolvo. Não contém código, dados, números ou documentos de nenhuma empresa. Código de demonstração escrito com apoio de IA a partir das regras e do método que aplico.

## Problema

Relatório de CRM mostra volume, mas não mostra se o processo está sendo seguido. A liderança decide com dado que pode estar atrasado, sem prova ou incompleto.

## Solução

Uma nota de 0 a 100 por registro, agregada por time, em quatro critérios:

| Critério | Pergunta que responde | Peso de exemplo |
|---|---|---|
| Prazo | O registro está parado além do prazo da etapa? | 30% |
| Evidência | Existe prova do que foi registrado? | 25% |
| Engajamento | Houve atividade nos últimos 7 dias? | 20% |
| Integridade | Os campos obrigatórios estão preenchidos? | 25% |

```mermaid
flowchart LR
  A[Registros do CRM] --> B[Regras por critério]
  B --> C[Nota por registro]
  C --> D[Índice por time]
  D --> E[Principal falha]
  E --> F[Ação: ajustar processo, treinar ou automatizar]
```

## Decisões de desenho

- **A nota aponta a causa.** Cada time recebe a falha mais frequente, para o índice virar ação e não ranking.
- **Regras explícitas em código.** Qualquer pessoa consegue auditar por que um registro perdeu pontos.
- **Integridade proporcional.** Faltar um campo pesa menos do que faltar quatro.
- **Peso configurável.** Muda a prioridade do negócio, muda o peso, sem reescrever regra.

## Como levar para produção

1. Acordar com cada área o que é prazo e o que vale como evidência.
2. Ler os registros pela API do CRM em lotes, com nova tentativa em caso de falha.
3. Gravar a nota em uma propriedade do registro e o índice em um painel.
4. Revisar pesos a cada ciclo, comparando o índice com os problemas encontrados em auditoria manual.

## Executar

```bash
node --test indice.test.js
```

## Limites

Mede aderência ao processo, não qualidade da venda. Um registro pode ter nota 100 e ainda assim ser uma oportunidade ruim.
