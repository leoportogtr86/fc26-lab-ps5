"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Category = "Ataque" | "Passe" | "Dribles" | "Defesa" | "Goleiro" | "Bola parada";

type Command = {
  id: number;
  name: string;
  category: Category;
  buttons: string[];
  detail: string;
  tip: string;
  level: "Base" | "Avançado" | "Pro";
  tags?: string[];
};

const commands: Command[] = [
  { id: 1, name: "Finalização", category: "Ataque", buttons: ["◯"], detail: "Segure para definir a força do chute.", tip: "Dentro da área, 1 a 2 barras costuma ser o ponto mais seguro.", level: "Base" },
  { id: 2, name: "Chute colocado", category: "Ataque", buttons: ["R1", "+", "◯"], detail: "Curva a bola buscando o canto oposto.", tip: "Abra o corpo e mire no canto mais distante; funciona melhor com Finesse Shot.", level: "Avançado" },
  { id: 3, name: "Chute potente", category: "Ataque", buttons: ["L1", "+", "R1", "+", "◯"], detail: "Finalização muito forte, com preparação mais lenta.", tip: "Use quando tiver espaço frontal. Direcione durante a animação de preparo.", level: "Avançado" },
  { id: 4, name: "Cavadinha", category: "Ataque", buttons: ["L1", "+", "◯"], detail: "Encobre o goleiro em saída.", tip: "Dê pouca força e use apenas quando o goleiro já tiver avançado.", level: "Avançado" },
  { id: 5, name: "Timed Finishing", category: "Ataque", buttons: ["◯", "→", "◯"], detail: "Aperte chute novamente no instante do contato com a bola.", tip: "Verde = máxima precisão. Treine primeiro sem exagerar na força.", level: "Pro", tags: ["destaque"] },
  { id: 6, name: "Chute rasteiro", category: "Ataque", buttons: ["◯", "toque leve"], detail: "Finalização rápida e baixa com pouca carga.", tip: "Útil cruzando a bola no contrapé do goleiro em curta distância.", level: "Base" },
  { id: 7, name: "Cabeceio para baixo", category: "Ataque", buttons: ["L1", "+", "R1", "+", "◯"], detail: "Em bolas aéreas, direciona o cabeceio ao chão.", tip: "Mire para o lado oposto do goleiro e ataque a bola antes do zagueiro.", level: "Avançado" },
  { id: 8, name: "Passe curto", category: "Passe", buttons: ["✕"], detail: "Passe rasteiro básico; segure para alcançar um jogador mais distante.", tip: "Passe antes de o marcador encostar e já aponte o próximo movimento.", level: "Base" },
  { id: 9, name: "Passe enfiado", category: "Passe", buttons: ["△"], detail: "Busca o espaço à frente do companheiro.", tip: "Mire no corredor entre os defensores, não diretamente no atacante.", level: "Base" },
  { id: 10, name: "Passe alto", category: "Passe", buttons: ["▢"], detail: "Lançamento ou cruzamento conforme a posição no campo.", tip: "Troque o lado do jogo quando o adversário compactar a faixa da bola.", level: "Base" },
  { id: 11, name: "Passe forte", category: "Passe", buttons: ["R1", "+", "✕"], detail: "Passe rasteiro veloz para quebrar uma linha.", tip: "Prefira quando o receptor estiver livre e de frente para a bola.", level: "Avançado" },
  { id: 12, name: "Passe alto forte", category: "Passe", buttons: ["R1", "+", "▢"], detail: "Bola aérea mais tensa e rápida.", tip: "Excelente para inverter o lado sem dar tempo para a defesa bascular.", level: "Avançado" },
  { id: 13, name: "Enfiada alta", category: "Passe", buttons: ["L1", "+", "△"], detail: "Lança a bola por cima da última linha.", tip: "Acione quando o atacante ganhar o ombro do zagueiro, não antes.", level: "Avançado" },
  { id: 14, name: "Passe manual", category: "Passe", buttons: ["L1", "+", "R1", "+", "△"], detail: "Enfiada totalmente guiada pela direção e força escolhidas.", tip: "Use para atacar um espaço vazio que a assistência não reconhece.", level: "Pro" },
  { id: 15, name: "Tabelinha", category: "Passe", buttons: ["L1", "+", "✕"], detail: "Quem passa acelera para receber a devolução.", tip: "Depois do passe, espere a linha abrir antes de devolver.", level: "Base" },
  { id: 16, name: "Passe e movimento dirigido", category: "Passe", buttons: ["✕", "→", "RS"], detail: "Após o passe, mova o analógico direito para indicar a corrida.", tip: "Envie o jogador para fora da bola e crie uma terceira linha de passe.", level: "Pro" },
  { id: 17, name: "Pedir aproximação", category: "Passe", buttons: ["R1", "toque"], detail: "Chama um companheiro para oferecer apoio curto.", tip: "Use contra pressão alta para criar uma saída de dois contra um.", level: "Avançado" },
  { id: 18, name: "Mandar infiltrar", category: "Passe", buttons: ["L1", "toque"], detail: "Ordena ao companheiro próximo que ataque o espaço.", tip: "Acione primeiro e segure a bola; passe apenas quando o corredor surgir.", level: "Avançado" },
  { id: 19, name: "Drible de proteção", category: "Dribles", buttons: ["L2", "segure"], detail: "Usa o corpo para proteger a bola e melhora o primeiro toque no FC 26.", tip: "Segure antes de receber quando estiver de costas para o marcador.", level: "Base", tags: ["fc26"] },
  { id: 20, name: "Drible controlado", category: "Dribles", buttons: ["R1", "+", "LS"], detail: "Condução curta para mudar de direção com precisão.", tip: "Solte o sprint na entrada da área e espere o defensor se comprometer.", level: "Avançado" },
  { id: 21, name: "Toque longo", category: "Dribles", buttons: ["R2", "+", "RS", "flick"], detail: "Empurra a bola para explorar campo livre.", tip: "Use na lateral ou depois de ganhar o primeiro metro do defensor.", level: "Avançado" },
  { id: 22, name: "Ball roll", category: "Dribles", buttons: ["RS", "←/→", "segure"], detail: "Rola a bola lateralmente ao jogador.", tip: "Simples e decisivo para ajustar o ângulo de passe ou tirar do goleiro.", level: "Base" },
  { id: 23, name: "Fake shot", category: "Dribles", buttons: ["◯", "→", "✕"], detail: "Cancela o chute e muda o corpo rapidamente.", tip: "Aponte a saída no LS; parado, cria um corte seco para o lado.", level: "Base" },
  { id: 24, name: "Step over", category: "Dribles", buttons: ["RS", "¼ círculo"], detail: "Pedalada para ganhar explosão na saída.", tip: "Saia no sentido diagonal e acelere só depois do gesto.", level: "Avançado" },
  { id: 25, name: "Elástico", category: "Dribles", buttons: ["RS", "½ círculo"], detail: "Mudança rápida de fora para dentro; exige 5★ de fintas.", tip: "Execute perto do defensor, atacando o pé de apoio dele.", level: "Pro" },
  { id: 26, name: "McGeady spin", category: "Dribles", buttons: ["RS", "↑", "→/←"], detail: "Giro em ângulo reto; exige 4★ de fintas.", tip: "Ótimo para cortar da linha lateral para dentro da área.", level: "Pro" },
  { id: 27, name: "Flick para cima", category: "Dribles", buttons: ["R3"], detail: "Levanta a bola para escapar de um bote ou iniciar um voleio.", tip: "Use quando o defensor chega reto; repetir reduz a eficiência.", level: "Avançado" },
  { id: 28, name: "Cancelar ação", category: "Dribles", buttons: ["L2", "+", "R2"], detail: "Interrompe várias animações antes do contato com a bola.", tip: "Cancele um chute ou cruzamento para punir quem antecipou o bloqueio.", level: "Pro" },
  { id: 29, name: "Jockey", category: "Defesa", buttons: ["L2", "+", "LS"], detail: "Mantém o defensor de frente para o atacante.", tip: "Feche a linha de passe primeiro; dê o bote só quando a bola escapar.", level: "Base" },
  { id: 30, name: "Jockey veloz", category: "Defesa", buttons: ["L2", "+", "R2"], detail: "Acompanha o atacante com mais velocidade e menos precisão.", tip: "Alterne com o jockey normal; segurar ambos o tempo todo abre espaços.", level: "Avançado" },
  { id: 31, name: "Bote em pé", category: "Defesa", buttons: ["◯"], detail: "Tenta tomar a bola sem carrinho.", tip: "Ataque pelo lado ou pela frente; botes por trás são menos eficazes no FC 26.", level: "Base", tags: ["fc26"] },
  { id: 32, name: "Bote forte", category: "Defesa", buttons: ["R1", "+", "◯"], detail: "Desarme mais agressivo e de maior alcance.", tip: "Reserve para quando a direção do atacante estiver previsível.", level: "Avançado" },
  { id: 33, name: "Carrinho", category: "Defesa", buttons: ["▢"], detail: "Desarme deslizando pelo gramado.", tip: "Mire na trajetória da bola, especialmente perto da linha lateral.", level: "Base" },
  { id: 34, name: "Segundo defensor", category: "Defesa", buttons: ["R1", "segure"], detail: "Um companheiro pressiona o portador enquanto você cobre.", tip: "Controle manualmente a linha de passe; solte antes de desmontar o bloco.", level: "Avançado" },
  { id: 35, name: "Contenção parcial", category: "Defesa", buttons: ["R1", "2× e segure"], detail: "Dois companheiros acompanham opções de passe próximas.", tip: "Use contra posse lateral, sem abandonar o centro da área.", level: "Pro" },
  { id: 36, name: "Troca de jogador", category: "Defesa", buttons: ["L1", "ou", "RS"], detail: "L1 troca contextualmente; RS escolhe pela direção.", tip: "Aprenda o RS para assumir o volante antes que o passe atravesse a linha.", level: "Base" },
  { id: 37, name: "Troca por ícone", category: "Defesa", buttons: ["R3", "→", "botão"], detail: "Exibe ícones e permite selecionar o defensor desejado.", tip: "Útil para cortar uma corrida distante antes de ela virar perigo.", level: "Pro" },
  { id: 38, name: "Saída do goleiro", category: "Goleiro", buttons: ["△", "segure"], detail: "Faz o goleiro avançar para reduzir o ângulo.", tip: "Solte e retome para hesitar; não entregue a cavadinha cedo demais.", level: "Base" },
  { id: 39, name: "Reposicionar goleiro", category: "Goleiro", buttons: ["R3", "segure", "+", "RS"], detail: "Move manualmente o goleiro sobre a linha.", tip: "Faça ajustes curtos; movimentos grandes deixam o outro canto exposto.", level: "Pro" },
  { id: 40, name: "Mergulho — Be a GK", category: "Goleiro", buttons: ["RS", "flick"], detail: "Prepara o mergulho na direção escolhida no modo goleiro.", tip: "Leia o corpo do finalizador e decida o lado no último instante.", level: "Avançado", tags: ["fc26"] },
  { id: 41, name: "Defesa de reação — Be a GK", category: "Goleiro", buttons: ["R1", "+", "RS", "flick"], detail: "Comanda uma defesa imediata no FC 26.", tip: "Use a curta distância, quando não há tempo para preparar o mergulho.", level: "Pro", tags: ["fc26"] },
  { id: 42, name: "Socão / agarrar cruzamento", category: "Goleiro", buttons: ["◯", "/", "▢"], detail: "No modo goleiro: ◯ soca; ▢ tenta agarrar a bola cruzada.", tip: "Soque sob pressão; agarre quando tiver espaço e leitura limpa.", level: "Avançado", tags: ["fc26"] },
  { id: 43, name: "Pênalti", category: "Bola parada", buttons: ["LS", "+", "◯"], detail: "Mire com o LS e defina a força com ◯.", tip: "Finalize quando o círculo de precisão estiver menor; varie altura e canto.", level: "Base" },
  { id: 44, name: "Falta com curva", category: "Bola parada", buttons: ["LS", "+", "◯", "+", "RS"], detail: "Defina o ponto de contato e aplique curva com o RS.", tip: "Use 2 a 3 barras e contorne a barreira pelo lado natural do cobrador.", level: "Avançado" },
  { id: 45, name: "Trivela em falta", category: "Bola parada", buttons: ["L2", "+", "◯"], detail: "Finalização de três dedos em cobranças compatíveis.", tip: "Escolha um cobrador com boa curva e pé invertido em relação ao lado.", level: "Pro" },
  { id: 46, name: "Escanteio fechado", category: "Bola parada", buttons: ["LS", "+", "▢"], detail: "Ajuste o contato para gerar curva em direção ao gol.", tip: "Mire entre a pequena área e a marca do pênalti e varie a força.", level: "Base" },
  { id: 47, name: "Chamar 2º cobrador", category: "Bola parada", buttons: ["L2"], detail: "Adiciona uma opção curta à cobrança de falta.", tip: "Use para mudar o ângulo e retirar a barreira da jogada.", level: "Avançado" },
  { id: 48, name: "Chamar 3º cobrador", category: "Bola parada", buttons: ["R1"], detail: "Adiciona outra opção ensaiada na falta.", tip: "Misture com corridas falsas para ocultar o cobrador real.", level: "Pro" },
];

const categories = ["Todos", "Ataque", "Passe", "Dribles", "Defesa", "Goleiro", "Bola parada"] as const;

function PadButton({ label }: { label: string }) {
  const symbol = ["◯", "✕", "▢", "△"].includes(label);
  return <kbd className={symbol ? `pad-key symbol symbol-${label}` : "pad-key"}>{label}</kbd>;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("Todos");
  const [level, setLevel] = useState("Todos");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("fc26-favorites");
    if (saved) setFavorites(JSON.parse(saved));
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const toggleFavorite = (id: number) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      localStorage.setItem("fc26-favorites", JSON.stringify(next));
      return next;
    });
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    return commands.filter((command) => {
      const matchesCategory = category === "Todos" || command.category === category;
      const matchesLevel = level === "Todos" || command.level === level;
      const matchesFavorite = !onlyFavorites || favorites.includes(command.id);
      const haystack = `${command.name} ${command.category} ${command.detail} ${command.tip} ${command.buttons.join(" ")}`.toLocaleLowerCase("pt-BR");
      return matchesCategory && matchesLevel && matchesFavorite && (!term || haystack.includes(term));
    });
  }, [category, favorites, level, onlyFavorites, query]);

  const resetFilters = () => {
    setQuery("");
    setCategory("Todos");
    setLevel("Todos");
    setOnlyFavorites(false);
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FC26 Lab — início">
          <span className="brand-mark">26</span>
          <span>FC LAB</span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#biblioteca">Comandos</a>
          <a href="#metodo">Método</a>
          <a href="#ajustes">Ajustes</a>
        </nav>
        <span className="platform-badge"><i /> PS5 · CONTROLES CLÁSSICOS</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span>GUIA DE CAMPO 01</span> ATUALIZADO PARA FC 26</p>
          <h1>DOMINE O<br /><em>FC26</em> NO PS5</h1>
          <p className="hero-lede">Comandos, leitura de jogo e técnicas avançadas para transformar cada posse em vantagem.</p>
          <div className="hero-search">
            <span aria-hidden="true">⌕</span>
            <label className="sr-only" htmlFor="hero-search">Buscar comando</label>
            <input
              ref={searchRef}
              id="hero-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Busque um comando ou situação..."
            />
            <kbd>⌘ K</kbd>
          </div>
          <div className="hero-meta">
            <span><strong>{commands.length}</strong> comandos</span>
            <span><strong>6</strong> fundamentos</span>
            <span><strong>1</strong> objetivo: jogar melhor</span>
          </div>
        </div>

        <div className="controller-stage" aria-label="Diagrama estilizado do controle DualSense">
          <div className="scanline" />
          <div className="stage-label">MAPA DE CONTROLE <span>DUALSENSE / CLASSIC</span></div>
          <div className="controller">
            <div className="controller-shell">
              <div className="touchpad">FC 26</div>
              <div className="dpad"><i /><i /><i /><i /></div>
              <div className="left-stick" />
              <div className="right-stick" />
              <div className="face-buttons"><b>△</b><b>◯</b><b>✕</b><b>▢</b></div>
              <div className="lightbar" />
            </div>
          </div>
          <div className="controller-notes">
            <span>LS <b>movimento</b></span>
            <span>RS <b>fintas / troca</b></span>
            <span>R2 <b>aceleração</b></span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div>LEIA O ESPAÇO <span>◆</span> SOLTE O SPRINT <span>◆</span> DEFENDA A LINHA <span>◆</span> PASSE COM INTENÇÃO <span>◆</span> LEIA O ESPAÇO <span>◆</span> SOLTE O SPRINT</div>
      </div>

      <section className="featured-section">
        <div className="section-number">01</div>
        <div className="featured-copy">
          <p className="eyebrow">MECÂNICA DE ALTO IMPACTO</p>
          <h2>TIMED<br />FINISHING</h2>
          <p>Pressione <strong>◯</strong> para chutar e toque <strong>◯</strong> novamente exatamente quando o pé encontrar a bola. O indicador verde confirma o timing perfeito.</p>
        </div>
        <div className="timing-visual">
          <div className="timing-track"><i /><i /><i className="green" /><i /><i /></div>
          <div className="timing-labels"><span>CEDO</span><strong>CONTATO</strong><span>TARDE</span></div>
          <div className="timing-command"><PadButton label="◯" /><span>→</span><PadButton label="◯" /><b>NO CONTATO</b></div>
        </div>
        <div className="coach-note"><span>NOTA DO COACH</span> Não tente cravar o verde em toda finalização. Primeiro escolha o ângulo certo; depois, refine o timing.</div>
      </section>

      <section className="library" id="biblioteca">
        <div className="library-heading">
          <div>
            <p className="eyebrow">BIBLIOTECA DE INPUTS</p>
            <h2>COMANDOS DE CAMPO</h2>
          </div>
          <p>Filtre por fundamento, nível ou favoritos. Os comandos consideram o esquema <strong>Clássico</strong> do PlayStation.</p>
        </div>

        <div className="filters" aria-label="Filtros de comandos">
          <div className="category-tabs" role="group" aria-label="Categoria">
            {categories.map((item) => (
              <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>
          <div className="filter-actions">
            <label>
              <span className="sr-only">Nível</span>
              <select value={level} onChange={(event) => setLevel(event.target.value)}>
                <option>Todos</option><option>Base</option><option>Avançado</option><option>Pro</option>
              </select>
            </label>
            <button className={onlyFavorites ? "favorite-filter active" : "favorite-filter"} onClick={() => setOnlyFavorites(!onlyFavorites)}>★ Favoritos <span>{favorites.length}</span></button>
          </div>
        </div>

        <div className="results-line"><span>{filtered.length.toString().padStart(2, "0")} RESULTADOS</span><i /></div>

        {filtered.length > 0 ? (
          <div className="command-grid">
            {filtered.map((command, index) => (
              <article className="command-card" key={command.id}>
                <div className="card-topline">
                  <span>{(index + 1).toString().padStart(2, "0")} / {command.category.toUpperCase()}</span>
                  <div>
                    {command.tags?.includes("fc26") && <span className="new-badge">FC26</span>}
                    <button className={favorites.includes(command.id) ? "star active" : "star"} onClick={() => toggleFavorite(command.id)} aria-label={`${favorites.includes(command.id) ? "Remover" : "Adicionar"} ${command.name} dos favoritos`}>★</button>
                  </div>
                </div>
                <h3>{command.name}</h3>
                <div className="button-combo">
                  {command.buttons.map((button, buttonIndex) => ["+", "→", "/", "ou"].includes(button)
                    ? <span className="joiner" key={`${button}-${buttonIndex}`}>{button}</span>
                    : <PadButton key={`${button}-${buttonIndex}`} label={button} />)}
                </div>
                <p className="card-detail">{command.detail}</p>
                <div className="pro-tip"><span>DICA</span><p>{command.tip}</p></div>
                <div className={`level level-${command.level.toLowerCase().replace("ç", "c")}`}><i />{command.level}</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>0×0</span>
            <h3>Nenhum comando encontrado</h3>
            <p>Tente outro termo ou limpe os filtros.</p>
            <button onClick={resetFilters}>Limpar filtros</button>
          </div>
        )}
      </section>

      <section className="method" id="metodo">
        <div className="method-title">
          <p className="eyebrow">TREINO DE 15 MINUTOS</p>
          <h2>APRENDA<br />SEM DECORAR</h2>
        </div>
        <ol>
          <li><span>01</span><div><h3>Isole</h3><p>Escolha um único comando e repita por 3 minutos na Arena ou Treino.</p></div></li>
          <li><span>02</span><div><h3>Contextualize</h3><p>Defina o gatilho: “uso quando o defensor avança” ou “quando o goleiro sai”.</p></div></li>
          <li><span>03</span><div><h3>Combine</h3><p>Ligue dois gestos: ball roll + passe forte; jockey + troca no RS.</p></div></li>
          <li><span>04</span><div><h3>Leve ao jogo</h3><p>Entre em uma partida focado em executar a técnica apenas três vezes bem.</p></div></li>
        </ol>
      </section>

      <section className="settings" id="ajustes">
        <div className="section-number">02</div>
        <div>
          <p className="eyebrow">CONFIGURAÇÃO INTELIGENTE</p>
          <h2>ANTES DO APITO</h2>
        </div>
        <div className="settings-grid">
          <article><span>01</span><h3>Preset de jogo</h3><p><strong>Competitivo</strong> para FUT, Clubs e treino online; <strong>Autêntico</strong> para ritmo realista no modo Carreira.</p></article>
          <article><span>02</span><h3>Analog Sprint</h3><p>Desligado dá aceleração mais previsível. Ligado permite modular a corrida pela pressão no R2.</p></article>
          <article><span>03</span><h3>Troca de jogador</h3><p>Treine o analógico direito. Ele antecipa linhas de passe que o L1 nem sempre prioriza.</p></article>
          <article><span>04</span><h3>Fintas simplificadas</h3><p>No FC 26, podem ser ativadas para executar uma finta contextual com flick cardinal no RS.</p></article>
        </div>
      </section>

      <footer>
        <a className="brand" href="#top"><span className="brand-mark">26</span><span>FC LAB</span></a>
        <p>Guia independente de consulta rápida. Os controles podem variar conforme personalização, modo e atualizações do jogo.</p>
        <a className="source-link" href="https://www.ea.com/games/ea-sports-fc/fc-26/news/pitch-notes-fc26-gameplay-deep-dive" target="_blank" rel="noreferrer">PITCH NOTES OFICIAIS ↗</a>
      </footer>
    </main>
  );
}
