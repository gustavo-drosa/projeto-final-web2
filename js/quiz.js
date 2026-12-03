/**
 * quiz.js — Mentes do Silício
 * Minigame educativo de Quiz sobre História da Computação para ganhar Bitcoins.
 *
 * Regras:
 * - Banco com 28 perguntas para estudantes do Ensino Fundamental II e Médio.
 * - Ordem aleatória sem repetições em sequência.
 * - Acerto: +10 Bitcoins imediatos (salvos no localStorage e exibidos na Navbar).
 * - Erro: não soma nem desconta Bitcoins.
 * - Feedback visual imediato (verde para correta, vermelho para errada) + botão "Próxima Pergunta".
 * - Saída livre a qualquer momento via botão "Sair do Quiz / Voltar".
 */

const QUIZ_RECOMPENSA_BITCOINS = 10;

const QUIZ_PERGUNTAS = [
  {
    pergunta: 'Quem é considerada a primeira pessoa programadora da história por criar um algoritmo para a Máquina Analítica no século XIX?',
    alternativas: [
      'Grace Hopper',
      'Ada Lovelace',
      'Margaret Hamilton',
      'Hedy Lamarr'
    ],
    correta: 1
  },
  {
    pergunta: 'Qual cientista britânico ajudou a decifrar os códigos da máquina nazista Enigma na Segunda Guerra Mundial e propôs o famoso teste para avaliar a inteligência de máquinas?',
    alternativas: [
      'Alan Turing',
      'Charles Babbage',
      'John von Neumann',
      'Alonzo Church'
    ],
    correta: 0
  },
  {
    pergunta: 'O ENIAC, construído na década de 1940, ficou famoso por ser um dos primeiros computadores eletrônicos de grande porte. Qual componente ele usava aos milhares, que queimava com facilidade e gerava muito calor?',
    alternativas: [
      'Microprocessadores de silício',
      'Fibras ópticas',
      'Válvulas eletrônicas',
      'Cartões de memória SD'
    ],
    correta: 2
  },
  {
    pergunta: 'Qual invenção de 1947 substituiu as válvulas eletrônicas, tornando os computadores muito menores, mais rápidos, mais baratos e econômicos em energia?',
    alternativas: [
      'O transistor',
      'A engrenagem mecânica',
      'O disco de vinil',
      'A impressora matricial'
    ],
    correta: 0
  },
  {
    pergunta: 'No sistema binário utilizado pelos computadores digitais, quais são os únicos dois dígitos possíveis para representar informações?',
    alternativas: [
      '1 e 2',
      '0 e 1',
      'A e B',
      '0 e 9'
    ],
    correta: 1
  },
  {
    pergunta: 'Um conjunto de 8 bits agrupados forma uma unidade fundamental da computação usada para representar um caractere (como uma letra). Como se chama essa unidade?',
    alternativas: [
      'Hertz',
      'Pixel',
      'Byte',
      'Volt'
    ],
    correta: 2
  },
  {
    pergunta: 'Quem inventou a World Wide Web (WWW), criando o HTTP, o HTML e o primeiro navegador para compartilhar documentos pela Internet?',
    alternativas: [
      'Linus Torvalds',
      'Tim Berners-Lee',
      'Bill Gates',
      'Brendan Eich'
    ],
    correta: 1
  },
  {
    pergunta: 'Qual rede militar e acadêmica dos Estados Unidos, criada no fim dos anos 1960, deu origem à Internet que usamos hoje?',
    alternativas: [
      'ARPANET',
      'ETHERNET-X',
      'SKYNET',
      'WIFINET'
    ],
    correta: 0
  },
  {
    pergunta: 'Quem criou o núcleo (kernel) do sistema operacional Linux em 1991, inicialmente como um projeto pessoal quando ainda era estudante universitário?',
    alternativas: [
      'Dennis Ritchie',
      'Steve Wozniak',
      'Linus Torvalds',
      'James Gosling'
    ],
    correta: 2
  },
  {
    pergunta: 'Grace Hopper foi uma pioneira da programação que criou o conceito de compilador e ajudou a desenvolver a linguagem COBOL. O que um compilador faz?',
    alternativas: [
      'Desliga o computador quando ele superaquece',
      'Traduz código escrito por humanos para código de máquina que o processador entende',
      'Aumenta a velocidade da conexão Wi-Fi',
      'Apaga arquivos duplicados do disco rígido'
    ],
    correta: 1
  },
  {
    pergunta: 'Na arquitetura de computadores proposta por John von Neumann, onde ficam armazenados tanto os dados quanto as instruções dos programas em execução?',
    alternativas: [
      'Na placa de vídeo apenas',
      'Em memória compartilhada (RAM)',
      'Somente em papel perfurado',
      'No cabo de rede'
    ],
    correta: 1
  },
  {
    pergunta: 'Qual atriz e inventora desenvolveu, durante a Segunda Guerra Mundial, uma tecnologia de salto de frequência que serviu de base para o Wi-Fi e o Bluetooth atuais?',
    alternativas: [
      'Hedy Lamarr',
      'Katherine Johnson',
      'Joan Clarke',
      'Barbara Liskov'
    ],
    correta: 0
  },
  {
    pergunta: 'Margaret Hamilton liderou a equipe que desenvolveu o software de voo de qual missão histórica da NASA em 1969?',
    alternativas: [
      'Telescópio Hubble',
      'Sonda Voyager',
      'Apollo 11 (chegada à Lua)',
      'Estação Espacial Internacional'
    ],
    correta: 2
  },
  {
    pergunta: 'Qual linguagem de programação foi criada por Dennis Ritchie nos Laboratórios Bell no início dos anos 1970 e influenciou diretamente C++, Java, C# e JavaScript?',
    alternativas: [
      'Python',
      'Linguagem C',
      'HTML',
      'Pascal'
    ],
    correta: 1
  },
  {
    pergunta: 'Em 1995, Brendan Eich criou em apenas cerca de 10 dias a linguagem que dá interatividade às páginas web nos navegadores. Qual é essa linguagem?',
    alternativas: [
      'Ruby',
      'SQL',
      'JavaScript',
      'Assembly'
    ],
    correta: 2
  },
  {
    pergunta: 'Quem criou a linguagem Python no final dos anos 1980, priorizando código limpo e fácil de ler (e escolheu o nome em homenagem a um grupo de comédia britânico)?',
    alternativas: [
      'Guido van Rossum',
      'Ken Thompson',
      'Donald Knuth',
      'Edsger Dijkstra'
    ],
    correta: 0
  },
  {
    pergunta: 'Vint Cerf e Bob Kahn são conhecidos como "pais da Internet" porque criaram o conjunto de regras que permite que diferentes redes se comuniquem. Qual é esse conjunto?',
    alternativas: [
      'MP3 / MP4',
      'TCP / IP',
      'JPEG / PNG',
      'USB / HDMI'
    ],
    correta: 1
  },
  {
    pergunta: 'No século XIX, Charles Babbage projetou a "Máquina Analítica", que nunca ficou pronta em vida por limitações da época, mas já tinha conceitos de memória e unidade lógica. Como ela funcionaria?',
    alternativas: [
      'Por meio de engrenagens mecânicas e cartões perfurados',
      'Com energia nuclear e lasers',
      'Usando chips de silício de 5 nanômetros',
      'Conectada via satélite'
    ],
    correta: 0
  },
  {
    pergunta: 'Claude Shannon publicou um artigo histórico em 1948 criando a Teoria da Informação e popularizando qual termo para a menor unidade de informação digital?',
    alternativas: [
      'Giga',
      'Bit',
      'Chip',
      'Loop'
    ],
    correta: 1
  },
  {
    pergunta: 'Na década de 1940, técnicas de computação envolveram até encontrar insetos reais dentro dos relés das máquinas. Qual expressão famosa da programação nasceu associada a falhas e correções de erros?',
    alternativas: [
      'Cloud (nuvem)',
      'Firewall (parede de fogo)',
      'Bug (erro no código)',
      'Cookie (biscoito)'
    ],
    correta: 2
  },
  {
    pergunta: 'Quem fundou a Apple em 1976 ao lado de Steve Jobs e projetou pessoalmente os circuitos dos primeiros computadores pessoais Apple I e Apple II?',
    alternativas: [
      'Steve Wozniak',
      'Yann LeCun',
      'Geoffrey Hinton',
      'James Gosling'
    ],
    correta: 0
  },
  {
    pergunta: 'Qual matemática da NASA ficou famosa pela precisão de seus cálculos orbitais e pela transição da computação manual para computadores eletrônicos da IBM nos anos 1960?',
    alternativas: [
      'Radia Perlman',
      'Katherine Johnson',
      'Ada Lovelace',
      'Joan Clarke'
    ],
    correta: 1
  },
  {
    pergunta: 'O que significa a sigla HTML, a linguagem padrão usada para estruturar páginas da web desde a criação da WWW?',
    alternativas: [
      'High Tech Machine Logic',
      'HyperText Markup Language (Linguagem de Marcação de Hipertexto)',
      'Home Tool Memory Link',
      'Hardware Transfer Main Layer'
    ],
    correta: 1
  },
  {
    pergunta: 'Radia Perlman criou o protocolo Spanning Tree (STP), essencial para evitar loops infinitos de dados entre roteadores e switches. Por isso ela é frequentemente chamada de:',
    alternativas: [
      'Mãe da Internet (dos protocolos de rede)',
      'Criadora do primeiro videogame',
      'Inventora do mouse óptico',
      'Fundadora da Google'
    ],
    correta: 0
  },
  {
    pergunta: 'Qual cientista da computação criou a linguagem Java na década de 1990 com a famosa ideia "escreva uma vez, rode em qualquer lugar"?',
    alternativas: [
      'James Gosling',
      'Alonzo Church',
      'Vint Cerf',
      'Charles Babbage'
    ],
    correta: 0
  },
  {
    pergunta: 'Edsger Dijkstra criou um algoritmo super conhecido usado até hoje em aplicativos de mapas (como GPS) para encontrar:',
    alternativas: [
      'Senhas fracas em servidores',
      'O caminho mais curto entre dois pontos em um grafo',
      'Imagens parecidas na Internet',
      'Erros de ortografia em textos'
    ],
    correta: 1
  },
  {
    pergunta: 'Qual dupla de cientistas recebeu o Prêmio Turing por avanços fundamentais em Redes Neurais e Deep Learning, base da Inteligência Artificial moderna?',
    alternativas: [
      'Geoffrey Hinton e Yann LeCun',
      'Bill Gates e Steve Jobs',
      'Charles Babbage e Ada Lovelace',
      'Ken Thompson e Dennis Ritchie'
    ],
    correta: 0
  },
  {
    pergunta: 'O sistema operacional Unix, criado por Ken Thompson e Dennis Ritchie nos anos 1970, é importante até hoje porque inspirou diretamente quais sistemas modernos?',
    alternativas: [
      'Apenas calculadoras simples de bolso',
      'Linux, macOS e Android',
      'Apenas impressoras 3D',
      'Sistemas mecânicos sem eletricidade'
    ],
    correta: 1
  }
];

const QuizManager = {
  filaIndices: [],
  indiceAtual: 0,
  ultimoIndiceExibido: -1,
  respondida: false,
  acertosSessao: 0,
  respondidasSessao: 0,
  bitcoinsSessao: 0,
  returnTab: 'pioneers',

  /**
   * Inicia ou retoma a tela do Quiz embaralhando as perguntas.
   * @param {string} [fromTab='pioneers'] - Aba para retornar ao sair
   */
  init(fromTab = 'pioneers') {
    if (fromTab && fromTab !== 'quiz') {
      this.returnTab = fromTab;
    }
    this.acertosSessao     = 0;
    this.respondidasSessao = 0;
    this.bitcoinsSessao    = 0;
    this.respondida        = false;

    this.prepararFilaEmbaralhada();
    this.render();
  },

  /**
   * Embaralha todos os índices de QUIZ_PERGUNTAS sem repetir
   * a última pergunta exibida logo na transição de ciclo.
   */
  prepararFilaEmbaralhada() {
    const indices = QUIZ_PERGUNTAS.map((_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    // Evita que a primeira pergunta de um novo ciclo seja igual à última do anterior
    if (indices.length > 1 && indices[0] === this.ultimoIndiceExibido) {
      const swapIdx = 1 + Math.floor(Math.random() * (indices.length - 1));
      [indices[0], indices[swapIdx]] = [indices[swapIdx], indices[0]];
    }

    this.filaIndices = indices;
    this.indiceAtual = 0;
  },

  /**
   * Retorna o objeto da pergunta atual.
   */
  getPerguntaAtual() {
    if (this.indiceAtual >= this.filaIndices.length) {
      this.prepararFilaEmbaralhada();
    }
    const realIndex = this.filaIndices[this.indiceAtual];
    this.ultimoIndiceExibido = realIndex;
    return QUIZ_PERGUNTAS[realIndex];
  },

  /**
   * Renderiza a pergunta atual e os controles do Quiz.
   */
  render() {
    const container = $id('quiz-container');
    if (!container) return;

    const q = this.getPerguntaAtual();
    const numPergunta = this.respondidasSessao + (this.respondida ? 0 : 1);
    const letras = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <div class="quiz-header-bar">
        <div class="quiz-stats-pills">
          <span class="quiz-pill quiz-pill--progress">❓ Pergunta #${numPergunta}</span>
          <span class="quiz-pill quiz-pill--hits">✅ Acertos: <strong>${this.acertosSessao}/${this.respondidasSessao}</strong></span>
          <span class="quiz-pill quiz-pill--btc">₿ Ganhos no Quiz: <strong>+${this.bitcoinsSessao}</strong></span>
        </div>
        <button class="btn btn--ghost btn--sm" id="btn-quiz-exit" aria-label="Sair do Quiz e voltar">
          🚪 Sair do Quiz / Voltar
        </button>
      </div>

      <div class="quiz-card">
        <div class="quiz-card__reward-tag">Recompensa por acerto: <strong>+₿ ${QUIZ_RECOMPENSA_BITCOINS} Bitcoins</strong></div>
        <h3 class="quiz-card__question">${q.pergunta}</h3>

        <div class="quiz-options" id="quiz-options" role="group" aria-label="Alternativas da pergunta">
          ${q.alternativas.map((alt, idx) => `
            <button class="quiz-option" data-option-idx="${idx}" type="button">
              <span class="quiz-option__letter">${letras[idx]}</span>
              <span class="quiz-option__text">${alt}</span>
            </button>
          `).join('')}
        </div>

        <div class="quiz-feedback hidden" id="quiz-feedback" role="status" aria-live="polite"></div>

        <div class="quiz-card__footer">
          <button class="btn btn--ghost" id="btn-quiz-exit-bottom" type="button">
            ↩️ Sair do Quiz / Voltar
          </button>
          <button class="btn btn--primary hidden" id="btn-quiz-next" type="button">
            Próxima Pergunta ➜
          </button>
        </div>
      </div>
    `;

    this.bindEvents();
  },

  /**
   * Registra eventos dos botões do Quiz recém-renderizado.
   */
  bindEvents() {
    const optionsEl = $id('quiz-options');
    if (optionsEl) {
      optionsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.quiz-option[data-option-idx]');
        if (!btn || this.respondida) return;
        this.responder(Number(btn.dataset.optionIdx));
      });
    }

    $id('btn-quiz-next')?.addEventListener('click', () => {
      this.proximaPergunta();
    });

    $id('btn-quiz-exit')?.addEventListener('click', () => this.sair());
    $id('btn-quiz-exit-bottom')?.addEventListener('click', () => this.sair());
  },

  /**
   * Processa a resposta escolhida pelo usuário.
   * @param {number} escolhaIdx - índice 0 a 3
   */
  responder(escolhaIdx) {
    if (this.respondida) return;
    this.respondida = true;
    this.respondidasSessao++;

    const q = QUIZ_PERGUNTAS[this.ultimoIndiceExibido];
    const acertou = escolhaIdx === q.correta;

    // Aplica feedback visual imediato nas alternativas
    const botoes = $qa('#quiz-options .quiz-option');
    botoes.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correta) {
        btn.classList.add('is-correct');
      } else if (idx === escolhaIdx && !acertou) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
    });

    const feedbackEl = $id('quiz-feedback');
    if (acertou) {
      this.acertosSessao++;
      this.bitcoinsSessao += QUIZ_RECOMPENSA_BITCOINS;

      // Soma +10 Bitcoins imediatamente e atualiza UI + localStorage
      adicionarBitcoins(QUIZ_RECOMPENSA_BITCOINS);
      if (typeof refreshGlobalUI === 'function') {
        refreshGlobalUI();
      } else if (typeof updateNavbarBitcoins === 'function') {
        updateNavbarBitcoins(getBitcoins());
      }

      if (feedbackEl) {
        feedbackEl.className = 'quiz-feedback quiz-feedback--correct';
        feedbackEl.innerHTML = `
          <strong>🎉 Resposta Correta!</strong> Você ganhou <strong>+₿ ${QUIZ_RECOMPENSA_BITCOINS} Bitcoins</strong>! Seu saldo agora é <strong>₿ ${getBitcoins()}</strong>.`;
      }
      showToast(`✅ Resposta correta! +₿ ${QUIZ_RECOMPENSA_BITCOINS} Bitcoins adicionados!`, 'success');
    } else {
      const letraCerta = ['A', 'B', 'C', 'D'][q.correta];
      if (feedbackEl) {
        feedbackEl.className = 'quiz-feedback quiz-feedback--wrong';
        feedbackEl.innerHTML = `
          <strong>❌ Quase lá!</strong> A resposta correta era a alternativa <strong>${letraCerta}) ${q.alternativas[q.correta]}</strong>. Nenhum Bitcoin foi descontado.`;
      }
      showToast('❌ Resposta incorreta! Tente a próxima pergunta para ganhar Bitcoins.', 'info');
    }

    if (feedbackEl) feedbackEl.classList.remove('hidden');

    // Atualiza contador de acertos na barra superior do quiz
    const hitsEl = $q('.quiz-pill--hits strong');
    if (hitsEl) hitsEl.textContent = `${this.acertosSessao}/${this.respondidasSessao}`;
    const btcEl = $q('.quiz-pill--btc strong');
    if (btcEl) btcEl.textContent = `+${this.bitcoinsSessao}`;

    // Mostra botão "Próxima Pergunta"
    $id('btn-quiz-next')?.classList.remove('hidden');
  },

  /**
   * Avança para a próxima pergunta embaralhada.
   */
  proximaPergunta() {
    this.respondida = false;
    this.indiceAtual++;
    this.render();
  },

  /**
   * Sai do minigame preservando todos os Bitcoins conquistados.
   */
  sair() {
    const destino = this.returnTab && this.returnTab !== 'quiz' ? this.returnTab : 'pioneers';
    if (this.bitcoinsSessao > 0) {
      showToast(`🎓 Você saiu do Quiz mantendo +₿ ${this.bitcoinsSessao} Bitcoins conquistados!`, 'success');
    }
    switchTab(destino);
    if (typeof renderTabContent === 'function') {
      renderTabContent(destino);
    }
  }
};
