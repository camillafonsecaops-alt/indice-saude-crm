'use strict';
// Ação de código personalizado (workflow de negócio). Autocontida: o HubSpot não importa arquivos locais.
// Propriedades a incluir no código: as sete lidas em `calcular`. prazo_da_etapa_dias e link_evidencia são personalizadas.
// O workflow grava as saídas nota_saude (número) e falhas_saude (caixas de seleção) no próprio negócio.
const PESOS = { prazo: 0.3, evidencia: 0.25, engajamento: 0.2, integridade: 0.25 };
const OBRIGATORIOS = ['hubspot_owner_id', 'dealstage', 'hs_analytics_source', 'hs_next_step'];
const cheio = (v) => v !== undefined && v !== null && String(v).trim() !== '';

function calcular(p, agora = Date.now()) {
  const dias = (ms) => (agora - Number(ms)) / 864e5;
  const notas = {
    prazo: cheio(p.hs_v2_date_entered_current_stage) && dias(p.hs_v2_date_entered_current_stage) <= Number(p.prazo_da_etapa_dias) ? 1 : 0,
    evidencia: cheio(p.link_evidencia) ? 1 : 0,
    engajamento: cheio(p.notes_last_updated) && dias(p.notes_last_updated) <= 7 ? 1 : 0,
    integridade: OBRIGATORIOS.filter((c) => cheio(p[c])).length / OBRIGATORIOS.length,
  };
  const nota = Object.entries(PESOS).reduce((s, [k, peso]) => s + notas[k] * peso, 0);
  return { nota_saude: Math.round(nota * 100), falhas_saude: Object.keys(notas).filter((k) => notas[k] < 1).join(';') };
}

exports.main = async (event, callback) => callback({ outputFields: calcular(event.inputFields) });
exports.calcular = calcular;
exports.PESOS = PESOS;
