/**
 * state.js — Mentes do Silício
 * Gerenciamento de estado da aplicação, economia de Bitcoins e persistência no localStorage.
 *
 * Em uma migração para React, este módulo seria substituído por
 * Context API + useReducer, ou por Zustand/Redux.
 */

// ── Constantes ────────────────────────────────────────────────
const STORAGE_KEY      = 'mentes-do-silicio-v3';
const MAX_ID_KEY       = 'mentes-do-silicio-max-id';

const INITIAL_BITCOINS = 100;
const CUSTO_UPGRADE    = 20;
const MAX_UPGRADES     = 3;
const MAX_ATRIBUTO     = 99;

const CUSTO_RECRUTAR = {
  'Comum': 10,
  'Raro':  25,
  'Épico': 40
};

const CUSTO_ESTUDAR = {
  'Comum': 15,
  'Raro':  25,
  'Épico': 35
};

const ATRIBUTO_LABELS = {
  impactoHistorico: 'Impacto Histórico',
  poderInovacao:    'Poder de Inovação',
  resiliencia:      'Resiliência'
};

/**
 * Retorna o custo em Bitcoins para recrutar uma carta pela raridade.
 * @param {string} raridade
 * @returns {number}
 */
function getCustoRecrutar(raridade) {
  return CUSTO_RECRUTAR[raridade] ?? 10;
}

/**
 * Retorna o custo em Bitcoins para estudar a biografia (+10 energia) pela raridade.
 * @param {string} raridade
 * @returns {number}
 */
function getCustoEstudar(raridade) {
  return CUSTO_ESTUDAR[raridade] ?? 15;
}

/**
 * Estado global da aplicação.
 * Funciona como um "store" centralizado (similar ao Redux Store).
 * @type {{ pioneiros: Array, bitcoins: number, activeTab: string }}
 */
const AppState = {
  pioneiros: [],
  bitcoins:  INITIAL_BITCOINS,
  activeTab: 'pioneers'
};

// ── Normalização & Retrocompatibilidade ───────────────────────

/**
 * Clona um objeto de atributos de duelo garantindo números válidos.
 * @param {Object} attrs
 * @returns {{ impactoHistorico: number, poderInovacao: number, resiliencia: number }}
 */
function cloneAtributos(attrs = {}) {
  return {
    impactoHistorico: Number(attrs.impactoHistorico) || 0,
    poderInovacao:    Number(attrs.poderInovacao)    || 0,
    resiliencia:      Number(attrs.resiliencia)      || 0
  };
}

/**
 * Normaliza um objeto de pioneiro garantindo retrocompatibilidade
 * com saves antigos que não possuíam `upgrades`, `atributosBase` ou `favorito`.
 * @param {Object} p
 * @returns {Object}
 */
function normalizePioneiro(p) {
  const duelo = cloneAtributos(p.atributosDuelo);
  const base  = p.atributosBase ? cloneAtributos(p.atributosBase) : cloneAtributos(duelo);
  const upgrades = typeof p.upgrades === 'number' && !Number.isNaN(p.upgrades)
    ? Math.max(0, Math.min(MAX_UPGRADES, p.upgrades))
    : 0;

  return {
    ...p,
    energia:       Math.max(0, Math.min(100, Number(p.energia) || 0)),
    favorito:      Boolean(p.favorito),
    upgrades,
    atributosDuelo: duelo,
    atributosBase:  base
  };
}

// ── Funções de Persistência ───────────────────────────────────

/**
 * Salva o estado completo (bitcoins + pioneiros) no localStorage.
 * Chamado sempre que há uma mutação de estado.
 */
function saveState() {
  try {
    const payload = JSON.stringify({
      bitcoins:  Math.max(0, Number(AppState.bitcoins) || 0),
      pioneiros: AppState.pioneiros
    });
    localStorage.setItem(STORAGE_KEY, payload);
  } catch (err) {
    console.error('[State] Erro ao salvar no localStorage:', err);
  }
}

/**
 * Carrega o estado a partir do localStorage com retrocompatibilidade.
 * Suporta tanto o formato novo ({ bitcoins, pioneiros }) quanto o formato legado (Array).
 * @returns {boolean} true se carregou do localStorage, false se usou dados iniciais.
 */
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);

      // Formato novo: { bitcoins, pioneiros }
      if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.pioneiros) && parsed.pioneiros.length >= PIONEIROS_INICIAIS.length) {
        AppState.bitcoins  = typeof parsed.bitcoins === 'number' && !Number.isNaN(parsed.bitcoins)
          ? Math.max(0, parsed.bitcoins)
          : INITIAL_BITCOINS;
        AppState.pioneiros = parsed.pioneiros.map(normalizePioneiro);
        saveState();
        console.info('[State] Estado carregado do localStorage. Bitcoins:', AppState.bitcoins, 'Total:', AppState.pioneiros.length);
        return true;
      }

      // Formato legado: Array direto de pioneiros (migração automática)
      if (Array.isArray(parsed) && parsed.length >= PIONEIROS_INICIAIS.length) {
        AppState.bitcoins  = INITIAL_BITCOINS;
        AppState.pioneiros = parsed.map(normalizePioneiro);
        saveState();
        console.info('[State] Save legado migrado com sucesso! Bitcoins iniciais:', AppState.bitcoins);
        return true;
      }
    }
  } catch (err) {
    console.warn('[State] Erro ao ler localStorage, usando dados iniciais:', err);
  }

  // Fallback: clonar dados originais do data.js (pioneiros-v2.json)
  AppState.bitcoins  = INITIAL_BITCOINS;
  AppState.pioneiros = PIONEIROS_INICIAIS.map(p => normalizePioneiro({ ...p, favorito: false, upgrades: 0 }));
  saveState();
  console.info('[State] Estado inicializado com todos os 30 pioneiros e 100 Bitcoins.');
  return false;
}

/**
 * Reseta o estado para os dados originais (usado em testes ou reset manual).
 */
function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  loadState();
}

// ── Geração de IDs ─────────────────────────────────────────────

/**
 * Gera um ID único para novos pioneiros.
 * @returns {number}
 */
function generateId() {
  const ids = AppState.pioneiros.map(p => p.id);
  return ids.length > 0 ? Math.max(...ids) + 1 : 1;
}

// ── Seletores (Funções de leitura do estado) ──────────────────

/**
 * Retorna o saldo atual de Bitcoins.
 * @returns {number}
 */
function getBitcoins() {
  return AppState.bitcoins;
}

/**
 * Retorna todos os pioneiros.
 * @returns {Array}
 */
function getAllPioneiros() {
  return AppState.pioneiros;
}

/**
 * Retorna um pioneiro pelo ID.
 * @param {number} id
 * @returns {Object|undefined}
 */
function getPioneiroById(id) {
  return AppState.pioneiros.find(p => p.id === Number(id));
}

/**
 * Retorna apenas os pioneiros recrutados.
 * @returns {Array}
 */
function getRecrutados() {
  return AppState.pioneiros.filter(p => p.status === 'Recrutado');
}

/**
 * Retorna apenas os pioneiros favoritados.
 * @returns {Array}
 */
function getFavoritos() {
  return AppState.pioneiros.filter(p => p.favorito === true);
}

/**
 * Calcula estatísticas do dashboard.
 * @returns {Object}
 */
function getStats() {
  const todos       = AppState.pioneiros;
  const recrutados  = todos.filter(p => p.status === 'Recrutado');
  const favoritos   = todos.filter(p => p.favorito === true);
  const disponiveis = todos.filter(p => p.status === 'Disponível');

  const porEspecialidade = todos.reduce((acc, p) => {
    acc[p.especialidade] = (acc[p.especialidade] || 0) + 1;
    return acc;
  }, {});

  const porRaridade = todos.reduce((acc, p) => {
    acc[p.raridade] = (acc[p.raridade] || 0) + 1;
    return acc;
  }, {});

  return {
    total:       todos.length,
    recrutados:  recrutados.length,
    disponiveis: disponiveis.length,
    favoritos:   favoritos.length,
    bitcoins:    AppState.bitcoins,
    porEspecialidade,
    porRaridade
  };
}

// ── Economia de Bitcoins ───────────────────────────────────────

/**
 * Adiciona Bitcoins ao saldo do usuário e salva no localStorage.
 * @param {number} valor
 * @returns {number} Novo saldo
 */
function adicionarBitcoins(valor) {
  const ganho = Math.max(0, Number(valor) || 0);
  AppState.bitcoins = Math.max(0, AppState.bitcoins + ganho);
  saveState();
  return AppState.bitcoins;
}

/**
 * Valida e desconta Bitcoins do saldo do usuário.
 * Nunca permite saldo negativo.
 * @param {number} custo
 * @returns {{ ok: boolean, saldo: number, falta?: number }}
 */
function gastarBitcoins(custo) {
  const valor = Math.max(0, Number(custo) || 0);
  if (AppState.bitcoins < valor) {
    return {
      ok:    false,
      saldo: AppState.bitcoins,
      falta: valor - AppState.bitcoins
    };
  }
  AppState.bitcoins = Math.max(0, AppState.bitcoins - valor);
  saveState();
  return {
    ok:    true,
    saldo: AppState.bitcoins
  };
}

// ── Mutações de Estado ─────────────────────────────────────────

/**
 * Recruta um pioneiro (muda status para "Recrutado"), consumindo Bitcoins pela raridade.
 * @param {number} id
 * @returns {{ ok: boolean, reason?: string, pioneiro?: Object, custo?: number, falta?: number }}
 */
function recrutar(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return { ok: false, reason: 'not_found' };
  if (pioneiro.status === 'Recrutado') return { ok: false, reason: 'already_recruited', pioneiro };
  if (getRecrutados().length >= 7) return { ok: false, reason: 'team_full', pioneiro };

  const custo = getCustoRecrutar(pioneiro.raridade);
  const pagamento = gastarBitcoins(custo);
  if (!pagamento.ok) {
    return {
      ok:       false,
      reason:   'insufficient_funds',
      pioneiro,
      custo,
      falta:    pagamento.falta,
      saldo:    pagamento.saldo
    };
  }

  pioneiro.status = 'Recrutado';
  saveState();
  return { ok: true, pioneiro, custo };
}

/**
 * Remove um pioneiro da equipe (muda status para "Disponível")
 * e reseta obrigatoriamente upgrades para 0 e atributosDuelo para atributosBase.
 * @param {number} id
 * @returns {Object|null} O pioneiro atualizado ou null se não encontrado.
 */
function removerDaEquipe(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return null;

  pioneiro.status         = 'Disponível';
  pioneiro.upgrades       = 0;
  pioneiro.atributosDuelo = cloneAtributos(pioneiro.atributosBase || pioneiro.atributosDuelo);

  saveState();
  return pioneiro;
}

/**
 * Alterna o status de favorito de um pioneiro.
 * @param {number} id
 * @returns {Object|null} O pioneiro atualizado ou null se não encontrado.
 */
function toggleFavorito(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return null;
  pioneiro.favorito = !pioneiro.favorito;
  saveState();
  return pioneiro;
}

/**
 * Aumenta a energia de um pioneiro em +10 (máximo 100), consumindo Bitcoins conforme a raridade.
 * Se a energia já estiver em 100, bloqueia a ação e NÃO desconta Bitcoins.
 * @param {number} id
 * @returns {{ ok: boolean, reason?: string, pioneiro?: Object, custo?: number, falta?: number }}
 */
function estudarBiografia(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return { ok: false, reason: 'not_found' };

  if (pioneiro.energia >= 100) {
    return { ok: false, reason: 'max_energy', pioneiro };
  }

  const custo = getCustoEstudar(pioneiro.raridade);
  const pagamento = gastarBitcoins(custo);
  if (!pagamento.ok) {
    return {
      ok:       false,
      reason:   'insufficient_funds',
      pioneiro,
      custo,
      falta:    pagamento.falta,
      saldo:    pagamento.saldo
    };
  }

  pioneiro.energia = Math.min(100, pioneiro.energia + 10);
  saveState();
  return { ok: true, pioneiro, custo };
}

/**
 * Verifica se a carta pode receber mais upgrades.
 * @param {Object} pioneiro
 * @returns {{ canUpgrade: boolean, reason?: string, eligibleAttrs: string[] }}
 */
function getUpgradeAvailability(pioneiro) {
  if (!pioneiro) return { canUpgrade: false, reason: 'not_found', eligibleAttrs: [] };

  const upgrades = Number(pioneiro.upgrades) || 0;
  if (upgrades >= MAX_UPGRADES) {
    return { canUpgrade: false, reason: 'max_upgrades', eligibleAttrs: [] };
  }

  const attrs = pioneiro.atributosDuelo || {};
  const eligibleAttrs = ['impactoHistorico', 'poderInovacao', 'resiliencia']
    .filter(key => (Number(attrs[key]) || 0) < MAX_ATRIBUTO);

  if (eligibleAttrs.length === 0) {
    return { canUpgrade: false, reason: 'all_max_attrs', eligibleAttrs: [] };
  }

  return { canUpgrade: true, eligibleAttrs };
}

/**
 * Melhora uma carta recrutada consumindo CUSTO_UPGRADE (20 Bitcoins).
 * Sorteia 1 dos 3 atributos abaixo de 99 e soma +3 pontos (teto 99).
 * @param {number} id
 * @returns {Object}
 */
function melhorarCarta(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return { ok: false, reason: 'not_found' };

  if (pioneiro.status !== 'Recrutado') {
    return { ok: false, reason: 'not_recruited', pioneiro };
  }

  const avail = getUpgradeAvailability(pioneiro);
  if (!avail.canUpgrade) {
    return { ok: false, reason: avail.reason, pioneiro };
  }

  const pagamento = gastarBitcoins(CUSTO_UPGRADE);
  if (!pagamento.ok) {
    return {
      ok:       false,
      reason:   'insufficient_funds',
      pioneiro,
      custo:    CUSTO_UPGRADE,
      falta:    pagamento.falta,
      saldo:    pagamento.saldo
    };
  }

  // Sorteia 1 atributo elegível (< 99)
  const chosenAttr = avail.eligibleAttrs[Math.floor(Math.random() * avail.eligibleAttrs.length)];
  const valorAnterior = Number(pioneiro.atributosDuelo[chosenAttr]) || 0;
  const novoValor     = Math.min(MAX_ATRIBUTO, valorAnterior + 3);
  const ganho         = novoValor - valorAnterior;

  pioneiro.atributosDuelo[chosenAttr] = novoValor;
  pioneiro.upgrades = (Number(pioneiro.upgrades) || 0) + 1;

  saveState();
  return {
    ok:           true,
    pioneiro,
    atributo:     chosenAttr,
    atributoNome: ATRIBUTO_LABELS[chosenAttr] || chosenAttr,
    valorAnterior,
    novoValor,
    ganho,
    upgrades:     pioneiro.upgrades,
    custo:        CUSTO_UPGRADE
  };
}

/**
 * Reduz a energia de um pioneiro em -15 (mínimo 0).
 * @param {number} id
 * @returns {Object|null} O pioneiro atualizado ou null se não encontrado.
 */
function disputarDuelo(id) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return null;
  pioneiro.energia = Math.max(0, pioneiro.energia - 15);
  saveState();
  return pioneiro;
}

/**
 * Adiciona um novo pioneiro ao array.
 * @param {Object} dados — dados do formulário (sem `id` e `status`).
 * @returns {Object} O pioneiro recém-criado.
 */
function adicionarPioneiro(dados) {
  const attrs = {
    impactoHistorico: Number(dados.impactoHistorico),
    poderInovacao:    Number(dados.poderInovacao),
    resiliencia:      Number(dados.resiliencia)
  };

  const novoPioneiro = {
    id:             generateId(),
    nome:           dados.nome.trim(),
    especialidade:  dados.especialidade.trim(),
    energia:        Number(dados.energia),
    personalidade:  dados.personalidade.trim(),
    raridade:       dados.raridade,
    status:         'Disponível',
    favorito:       false,
    upgrades:       0,
    imagem:         dados.imagem ? dados.imagem.trim() : '',
    biografia:      dados.biografia.trim(),
    atributosDuelo: cloneAtributos(attrs),
    atributosBase:  cloneAtributos(attrs)
  };
  AppState.pioneiros.push(novoPioneiro);
  saveState();
  return novoPioneiro;
}

/**
 * Edita os dados de um pioneiro existente.
 * Apenas os campos editáveis podem ser modificados.
 * @param {number} id
 * @param {Object} dados — campos a serem atualizados.
 * @returns {Object|null} O pioneiro atualizado ou null se não encontrado.
 */
function editarPioneiro(id, dados) {
  const pioneiro = getPioneiroById(id);
  if (!pioneiro) return null;

  const novosAttrs = {
    impactoHistorico: Number(dados.impactoHistorico),
    poderInovacao:    Number(dados.poderInovacao),
    resiliencia:      Number(dados.resiliencia)
  };

  pioneiro.nome           = dados.nome.trim();
  pioneiro.especialidade  = dados.especialidade.trim();
  pioneiro.personalidade  = dados.personalidade.trim();
  pioneiro.raridade       = dados.raridade;
  pioneiro.energia        = Number(dados.energia);
  pioneiro.biografia      = dados.biografia.trim();
  pioneiro.atributosDuelo = cloneAtributos(novosAttrs);
  pioneiro.atributosBase  = cloneAtributos(novosAttrs);
  pioneiro.upgrades       = 0;

  if (dados.imagem !== undefined) {
    pioneiro.imagem = dados.imagem.trim();
  }

  saveState();
  return pioneiro;
}

/**
 * Remove um pioneiro permanentemente do array.
 * @param {number} id
 * @returns {boolean} true se removido, false se não encontrado.
 */
function removerPioneiro(id) {
  const idx = AppState.pioneiros.findIndex(p => p.id === Number(id));
  if (idx === -1) return false;
  AppState.pioneiros.splice(idx, 1);
  saveState();
  return true;
}

/**
 * Filtra pioneiros de acordo com os critérios fornecidos.
 * @param {Object} filtros — { busca, raridade, personalidade, especialidade }
 * @returns {Array}
 */
function filtrarPioneiros({ busca = '', raridade = '', personalidade = '', especialidade = '' }) {
  const termo = busca.toLowerCase().trim();
  return AppState.pioneiros.filter(p => {
    const matchBusca = !termo ||
      p.nome.toLowerCase().includes(termo) ||
      p.especialidade.toLowerCase().includes(termo);
    const matchRaridade      = !raridade      || p.raridade      === raridade;
    const matchPersonalidade = !personalidade || p.personalidade === personalidade;
    const matchEspecialidade = !especialidade || p.especialidade === especialidade;
    return matchBusca && matchRaridade && matchPersonalidade && matchEspecialidade;
  });
}
