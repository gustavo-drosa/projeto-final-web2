/**
 * app.js — Mentes do Silício
 * Ponto de entrada principal da aplicação.
 * Inicializa o estado, registra event listeners e orquestra a UI.
 *
 * Em uma migração para React, este arquivo seria substituído por:
 *   - main.jsx (ReactDOM.createRoot)
 *   - App.jsx  (componente raiz com Context providers e roteamento)
 */

// ══════════════════════════════════════════════════════════════
// 1. ESTADO LOCAL DOS FILTROS (não persistido)
// ══════════════════════════════════════════════════════════════
const FilterState = {
  busca:         '',
  raridade:      '',
  personalidade: '',
  especialidade: ''
};



// ══════════════════════════════════════════════════════════════
// 2. FUNÇÕES DE ATUALIZAÇÃO GLOBAL DA UI
// ══════════════════════════════════════════════════════════════

/**
 * Aplica filtros e re-renderiza a grade de pioneiros.
 * Chamado sempre que FilterState é alterado.
 */
function applyFiltersAndRender() {
  const filtrados = filtrarPioneiros(FilterState);
  renderPioneersGrid(filtrados);
}

/**
 * Atualiza todos os elementos globais da UI:
 * navbar de recrutados, hero stats e dashboard.
 */
function refreshGlobalUI() {
  const stats = getStats();
  updateNavbarRecruits(stats.recrutados);
  updateNavbarBitcoins(stats.bitcoins);
  renderHeroStats(stats);

  // Só re-renderiza o dashboard se estiver ativo
  if (AppState.activeTab === 'dashboard') {
    renderDashboard(stats);
  }
}

/**
 * Re-renderiza a aba atualmente ativa.
 * Chamada após qualquer mutação de estado.
 */
function refreshCurrentTab() {
  refreshGlobalUI();

  switch (AppState.activeTab) {
    case 'home':
      // renderHeroStats já chamado em refreshGlobalUI
      break;

    case 'pioneers':
      applyFiltersAndRender();
      break;

    case 'team':
      renderTeamGrid(getRecrutados());
      break;

    case 'favorites':
      renderFavoritesGrid(getFavoritos());
      break;

    case 'duel':
      DuelManager.init();
      break;

    case 'quiz':
      QuizManager.render();
      break;

    case 'dashboard':
      renderDashboard(getStats());
      break;
  }
}

/**
 * Exibe notificação padronizada de saldo insuficiente sugerindo o Quiz.
 * @param {number} falta
 */
function showInsufficientFundsToast(falta) {
  showToast(
    `Saldo insuficiente! Faltam ₿ ${falta} Bitcoins. Jogue o Quiz para ganhar mais! 🎓`,
    'warning',
    5500
  );
}

// ══════════════════════════════════════════════════════════════
// 3. HANDLERS DE AÇÕES DOS CARDS (Delegação de Eventos)
// ══════════════════════════════════════════════════════════════

/**
 * Executa uma ação de card/modal pelo nome e ID do pioneiro.
 * Compartilhada entre #main-content e #modal-details-body.
 * @param {string} action
 * @param {number} id
 */
function executeCardAction(action, id) {
  switch (action) {

    // ── Recrutar (consome Bitcoins por raridade) ──────────────
    case 'recrutar': {
      const res = recrutar(id);
      if (!res.ok) {
        if (res.reason === 'team_full') {
          showToast('Equipe cheia! Máximo de 7 pioneiros recrutados.', 'warning');
        } else if (res.reason === 'insufficient_funds') {
          showInsufficientFundsToast(res.falta);
        }
        return;
      }

      if (AppState.activeTab === 'favorites') {
        renderFavoritesGrid(getFavoritos());
      } else {
        updateCardRecruitButton(id, true);
      }
      refreshGlobalUI();
      showToast(`${res.pioneiro.nome} recrutado para a equipe! (−₿ ${res.custo}) ⚔️`, 'success');
      break;
    }

    // ── Remover da Equipe (reseta upgrades e atributos) ───────
    case 'remover-equipe': {
      const p = removerDaEquipe(id);
      if (p) {
        if (AppState.activeTab === 'team') {
          renderTeamGrid(getRecrutados());
        } else if (AppState.activeTab === 'favorites') {
          renderFavoritesGrid(getFavoritos());
        } else {
          updateCardRecruitButton(id, false);
        }
        refreshGlobalUI();
        showToast(`${p.nome} removido da equipe. Upgrades e atributos restaurados.`, 'info');
      }
      break;
    }

    // ── Favoritar / Desfavoritar ──────────────────────────────
    case 'favoritar': {
      const p = toggleFavorito(id);
      if (p) {
        updateCardFavoriteButton(id, p.favorito);
        refreshGlobalUI();
        const msg = p.favorito
          ? `${p.nome} adicionado aos favoritos! ⭐`
          : `${p.nome} removido dos favoritos.`;
        showToast(msg, p.favorito ? 'success' : 'info');

        // Se estiver na aba favoritos e desfavoritou, re-renderiza
        if (AppState.activeTab === 'favorites' && !p.favorito) {
          renderFavoritesGrid(getFavoritos());
        }
      }
      break;
    }

    // ── Estudar Biografia (+10 energia, consome Bitcoins) ─────
    case 'estudar': {
      const res = estudarBiografia(id);
      if (!res) return;

      if (!res.ok) {
        if (res.reason === 'max_energy') {
          showToast('Energia máxima atingida! ⚡ (Nenhum Bitcoin descontado)', 'warning');
        } else if (res.reason === 'insufficient_funds') {
          showInsufficientFundsToast(res.falta);
        }
        return;
      }

      refreshCurrentTab();
      if ($id('modal-details')?.open) {
        openDetailsModal(res.pioneiro);
      }
      showToast(`${res.pioneiro.nome} estudou! Energia +10 (−₿ ${res.custo}) 📚`, 'success');
      break;
    }

    // ── Melhorar Carta (+3 atributo aleatório, custo ₿ 20) ─────
    case 'melhorar': {
      const res = melhorarCarta(id);
      if (!res) return;

      if (!res.ok) {
        if (res.reason === 'max_upgrades') {
          showToast('Esta carta já atingiu o limite de 3 upgrades!', 'warning');
        } else if (res.reason === 'all_max_attrs') {
          showToast('Todos os atributos desta carta já estão no máximo (99)!', 'warning');
        } else if (res.reason === 'insufficient_funds') {
          showInsufficientFundsToast(res.falta);
        }
        return;
      }

      refreshCurrentTab();
      if ($id('modal-details')?.open) {
        openDetailsModal(res.pioneiro);
      }
      showToast(
        `⬆️ Upgrade ${res.upgrades}/${MAX_UPGRADES}! +${res.ganho} em ${res.atributoNome} (−₿ ${res.custo})`,
        'success'
      );
      break;
    }

    // ── Disputar Duelo (−15 energia) ─────────────────────────
    case 'duelo-energia': {
      const p = disputarDuelo(id);
      if (p) {
        refreshCurrentTab();
        showToast(`${p.nome} disputou um duelo! Energia: ${p.energia}/100 ⚔️`, 'info');
      }
      break;
    }

    // ── Ver Detalhes (abre modal) ─────────────────────────────
    case 'detalhes': {
      const p = getPioneiroById(id);
      if (p) openDetailsModal(p);
      break;
    }

    // ── Editar (abre formulário pré-preenchido) ───────────────
    case 'editar': {
      const p = getPioneiroById(id);
      if (p) openEditModal(p);
      break;
    }

    // ── Remover permanentemente ───────────────────────────────
    case 'remover': {
      const p = getPioneiroById(id);
      if (!p) return;

      const confirmado = window.confirm(
        `Tem certeza que deseja remover ${p.nome} do Hall?\n\nEsta ação não pode ser desfeita.`
      );

      if (confirmado) {
        removerPioneiro(id);
        populateFilterDropdowns(getAllPioneiros());
        refreshCurrentTab();
        showToast(`${p.nome} foi removido do Hall. 🗑️`, 'info');
      }
      break;
    }
  }
}

/**
 * Handler central para cliques dentro do <main>.
 * Usa delegação de evento para gerenciar todos os cards dinamicamente.
 * @param {MouseEvent} e
 */
function handleMainClick(e) {
  const btn     = e.target.closest('[data-action]');
  const tabLink = e.target.closest('[data-tab-link]');

  // Navegação por links internos (botões do Hero, estados vazios)
  if (tabLink) {
    const prevTab   = AppState.activeTab;
    const targetTab = tabLink.dataset.tabLink;
    switchTab(targetTab);
    renderTabContent(targetTab, prevTab);
    return;
  }

  if (!btn) return;
  executeCardAction(btn.dataset.action, Number(btn.dataset.id));
}

// ══════════════════════════════════════════════════════════════
// 4. RENDERIZAÇÃO POR ABA
// ══════════════════════════════════════════════════════════════

/**
 * Renderiza o conteúdo necessário para uma aba específica.
 * @param {string} tabName
 * @param {string} [prevTab='pioneers']
 */
function renderTabContent(tabName, prevTab = 'pioneers') {
  const stats = getStats();

  switch (tabName) {
    case 'home':
    case 'pioneers':
      renderHeroStats(stats);
      applyFiltersAndRender();
      break;

    case 'team':
      renderTeamGrid(getRecrutados());
      break;

    case 'favorites':
      renderFavoritesGrid(getFavoritos());
      break;

    case 'duel':
      DuelManager.init();
      break;

    case 'quiz':
      QuizManager.init(prevTab);
      break;

    case 'dashboard':
      renderDashboard(stats);
      break;
  }

  updateNavbarRecruits(stats.recrutados);
  updateNavbarBitcoins(stats.bitcoins);
}

// ══════════════════════════════════════════════════════════════
// 5. EVENT LISTENERS
// ══════════════════════════════════════════════════════════════

/**
 * Registra todos os event listeners da aplicação.
 * Em React, cada componente gerenciaria seus próprios handlers.
 */
function registerEventListeners() {

  // ── Clique no Logo/Marca da Navbar ─────────────────────────
  $q('.navbar__brand')?.addEventListener('click', () => {
    const prevTab = AppState.activeTab;
    switchTab('pioneers');
    renderTabContent('pioneers', prevTab);
  });

  // ── Navegação (Navbar) ────────────────────────────────────
  $qa('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const prevTab = AppState.activeTab;
      const tab = btn.dataset.tab;
      switchTab(tab);
      renderTabContent(tab, prevTab);
    });
  });

  // ── Hambúrguer (Mobile) ───────────────────────────────────
  const hamburger = $id('hamburger-btn');
  const mainNav   = $id('main-nav');
  if (hamburger && mainNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // ── Delegação de eventos no conteúdo principal e modal ────
  const mainContent = $id('main-content');
  if (mainContent) {
    mainContent.addEventListener('click', handleMainClick);
  }

  const detailsBody = $id('modal-details-body');
  if (detailsBody) {
    detailsBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      executeCardAction(btn.dataset.action, Number(btn.dataset.id));
    });
  }

  // ── Botão "Adicionar Pioneiro" ─────────────────────────────
  const addBtn = $id('add-pioneer-btn');
  if (addBtn) {
    addBtn.addEventListener('click', openAddModal);
  }

  // ── Fechar modais (botão ✕) ───────────────────────────────
  $id('close-details-modal')?.addEventListener('click', closeDetailsModal);
  $id('close-form-modal')?.addEventListener('click', closeFormModal);
  $id('cancel-form-btn')?.addEventListener('click', closeFormModal);

  // ── Fechar modal clicando no backdrop ─────────────────────
  [$id('modal-details'), $id('modal-form')].forEach(modal => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      // O <dialog> em si é o backdrop; o conteúdo está em modal__content
      if (e.target === modal) modal.close();
    });
  });

  // ── Tecla ESC para fechar modais (já suportado pelo <dialog>) ──
  // O elemento <dialog> nativo já suporta ESC por padrão.

  // ── Formulário de Pioneiro ────────────────────────────────
  const form = $id('pioneer-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  // ── Slider de Energia no Formulário ──────────────────────
  const energiaInput   = $id('form-energia');
  const energiaDisplay = $id('energia-display');
  if (energiaInput && energiaDisplay) {
    energiaInput.addEventListener('input', () => {
      energiaDisplay.textContent = energiaInput.value;
    });
  }

  // ── Filtros (busca dinâmica) ───────────────────────────────
  const searchInput = $id('search-input');
  if (searchInput) {
    // Debounce para não filtrar a cada keystroke
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        FilterState.busca = searchInput.value;
        applyFiltersAndRender();
      }, 200);
    });
  }

  $id('filter-rarity')?.addEventListener('change', (e) => {
    FilterState.raridade = e.target.value;
    applyFiltersAndRender();
  });

  $id('filter-personality')?.addEventListener('change', (e) => {
    FilterState.personalidade = e.target.value;
    applyFiltersAndRender();
  });

  $id('filter-specialty')?.addEventListener('change', (e) => {
    FilterState.especialidade = e.target.value;
    applyFiltersAndRender();
  });

  // ── Botões de Limpar Filtros ──────────────────────────────
  const clearBtn = $id('clear-filters-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearFilters);
  }

  const clearEmptyBtn = $id('clear-filters-empty-btn');
  if (clearEmptyBtn) {
    clearEmptyBtn.addEventListener('click', clearFilters);
  }

  // ── Modo Duelo (Super Trunfo) ─────────────────────────────
  $id('btn-start-duel')?.addEventListener('click', () => {
    DuelManager.startDuel();
  });

  // Delegação de cliques nos atributos de duelo da carta do usuário
  $id('duel-battle-arena')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.duel-attr-btn[data-attr]');
    if (btn && btn.classList.contains('is-interactive')) {
      const attr = btn.dataset.attr;
      DuelManager.handleUserClick(attr);
    }
  });
}

// ══════════════════════════════════════════════════════════════
// 6. HANDLERS DE FORMULÁRIO
// ══════════════════════════════════════════════════════════════

/**
 * Submissão do formulário de adicionar/editar pioneiro.
 * @param {SubmitEvent} e
 */
function handleFormSubmit(e) {
  e.preventDefault();
  const { valid, dados } = validatePioneerForm();

  if (!valid) {
    showToast('Por favor, corrija os campos destacados.', 'error');
    return;
  }

  const idField = $id('form-id');
  const isEditing = idField && idField.value !== '';

  if (isEditing) {
    // EDITAR
    const id = Number(idField.value);
    const updated = editarPioneiro(id, dados);
    if (updated) {
      closeFormModal();
      populateFilterDropdowns(getAllPioneiros());
      refreshCurrentTab();
      showToast(`${updated.nome} atualizado com sucesso! ✏️`, 'success');
    }
  } else {
    // ADICIONAR
    const novo = adicionarPioneiro(dados);
    closeFormModal();
    populateFilterDropdowns(getAllPioneiros());

    // Navega para a aba de pioneiros para ver o novo card
    switchTab('pioneers');
    FilterState.busca = '';
    FilterState.raridade = '';
    FilterState.personalidade = '';
    FilterState.especialidade = '';
    resetFilterUI();
    applyFiltersAndRender();
    refreshGlobalUI();
    showToast(`${novo.nome} adicionado ao Hall! 🎉`, 'success');
  }
}

// ══════════════════════════════════════════════════════════════
// 7. HELPERS DE FILTRO
// ══════════════════════════════════════════════════════════════

/**
 * Limpa todos os filtros e re-renderiza.
 */
function clearFilters() {
  FilterState.busca = '';
  FilterState.raridade = '';
  FilterState.personalidade = '';
  FilterState.especialidade = '';
  resetFilterUI();
  applyFiltersAndRender();
}

/**
 * Reseta visualmente os controles de filtro.
 */
function resetFilterUI() {
  const searchInput      = $id('search-input');
  const filterRarity     = $id('filter-rarity');
  const filterPersonality = $id('filter-personality');
  const filterSpecialty  = $id('filter-specialty');

  if (searchInput)       searchInput.value       = '';
  if (filterRarity)      filterRarity.value      = '';
  if (filterPersonality) filterPersonality.value = '';
  if (filterSpecialty)   filterSpecialty.value   = '';
}

// ══════════════════════════════════════════════════════════════
// 8. INICIALIZAÇÃO DA APLICAÇÃO
// ══════════════════════════════════════════════════════════════

/**
 * Ponto de entrada: chamado quando o DOM está pronto.
 * Equivalente ao ReactDOM.createRoot(...).render(<App />).
 */
function init() {
  console.info('🚀 Mentes do Silício — Iniciando aplicação...');

  // 1. Carrega/inicializa o estado (localStorage ou dados padrão)
  const fromStorage = loadState();
  console.info(fromStorage
    ? '💾 Estado restaurado do localStorage.'
    : '📦 Dados padrão carregados.');

  // 2. Preenche dropdowns de filtro
  populateFilterDropdowns(getAllPioneiros());

  // 3. Registra todos os event listeners
  registerEventListeners();

  // 4. Renderiza a aba inicial (Coleção de Pioneiros)
  switchTab('pioneers');
  renderTabContent('pioneers');

  console.info('✅ Aplicação inicializada com sucesso!');
  console.info(`   Total de pioneiros: ${getAllPioneiros().length}`);
  console.info(`   Recrutados: ${getRecrutados().length}`);
  console.info(`   Favoritos: ${getFavoritos().length}`);
}

// ── Aguarda o DOM estar pronto antes de inicializar ───────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM já carregado (script carregado de forma diferida ou no final do <body>)
  init();
}
