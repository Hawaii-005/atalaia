# Registo de Progresso da Sessão (Atalaia)

## Estado Atual

**Data:** 2026-12-09
**Funcionalidade Ativa:** feat-002 - Feedback Táctil & Animações Consistentes
**Baseline de Testes:** 51 suites / 599 testes a passar (100% verde)

## Estado

### Concluído
- [x] Auditoria completa do código Atalaia com `audit-harness` e eslint.
- [x] Resolução de avisos de importação duplicada em `App.tsx` e `PrinterConnectionsContext.tsx`.
- [x] Correção de todos os 13 avisos de `react-hooks/exhaustive-deps` (fechos obsoletos eliminados).
- [x] Suporte a acessibilidade (`prefers-reduced-motion`) em `PulsingDot.tsx` via `AccessibilityInfo`.
- [x] Padronização de feedback tátil com `OPACIDADE_TOQUE = 0.75` em `src/theme/botoes.ts`.
- [x] Integração do harness padrão (`AGENTS.md`, `init.sh`, `feature_list.json`, `progress.md`).
- [x] Configuração das skills `better-ui`, `improve-animations` e `12-factor-agents`.

### Em Curso
- [ ] Passo 3: Gravar alterações no Git (commit limpo).

### Próximos Passos
1. Executar commit com mensagem descritiva no Atalaia.

## Decisões Tomadas
- **Harness Engineering:** O ficheiro `AGENTS.md` governa todas as sessões de código para assegurar testes antes de fecho de tarefas.
- **better-ui:** Adotar escala de toque `0.96` ou opacidade consistente de `0.75-0.8` para botões em vez de valores dispersos (0.92, 0.75, 0.9).

## Ficheiros Modificados Esta Sessão
- `App.tsx` - Remoção de import duplicado de gesture-handler.
- `src/contexts/PrinterConnectionsContext.tsx` - Consolidação de imports de erros e comandos.
- `feature_list.json` - Inicialização do rastreio de tarefas do projeto.
- `progress.md` - Registo de sessão e decisões arquiteturais.

## 2026-12-09 — Fronteira de rede local

- Branch `fix/http-local-fronteira` sobre a main com o PR #36 mergeado.
- `HttpLocal` nativo ganhou pedido genérico (método/cabeçalhos/texto/multipart); consola, preview, camadas, upload, miniaturas, inventário e descoberta migrados de `fetch` directo para `pedirLocal`.
- Descargas binárias (`downloadAsync`), câmara/WebView e WebSocket ficam fora, documentados em `docs/seguranca.md`; host inicial das descargas validado.
- Verificação: 61 suites / 729 testes, tsc limpo, ESLint 0 erros. Sem compilação Android nem hardware real.

## 2026-12-09 — Compilação Android na CI

- Novo job `android-compile` em `.github/workflows/ci.yml`: Node 20 + Java 17 (Temurin), cache npm/Gradle, `./gradlew :app:compileReleaseKotlin` — compila o Kotlin/Java da app (incl. `HttpLocalModule.kt`) sem APK nem chave de release.
- Objectivo: erros de compilação nativa passam a aparecer nos PRs; continua sem teste em hardware real.

## 2026-12-09 — Oficina Clara (feat-006)

- Conceito B escolhido pelo Bruno após wireframes das 37 telas: nova paleta
  `oficina` (porcelana #F7F3EC, teal #0F766E, laranja de calor #C2410C)
  como tema predefinido; temas escuros mantidos como opção. Quem já tinha
  um tema guardado mantém-no; só instalações sem escolha arrancam no claro.
- Formas mais macias (cartões r24), sombra quente suave, pílula na aba
  activa, alvos de toque principais ≥48dp, numerais tabulares.
- Barra persistente da impressão activa sobre as 3 abas (progresso, tempo
  restante, temperaturas; toque abre a aba Impressora na máquina certa).
- Corrigidas superfícies escuras fixas que partiam no claro (cabeçalho de
  Definições, visor de coordenadas, texto sobre a imagem do Início, notas
  cinzentas dos controlos). Câmara e consola continuam escuras por desenho.
- Verificação: 63 suites, 728 testes passaram (2 skipped); tsc limpo;
  ESLint 0 erros nos ficheiros alterados. Falta validação visual em aparelho.

## 2026-12-09 — Precisão Laranja, fase 1: estrutura (feat-007)

- Bruno adoptou o conceito D (Apple × Prusa) como redesign completo em duas
  fases, com liberdade total, e reforçou: reorientar toda a interface e a
  ordem do aplicativo por tarefa do utilizador.
- Navegação reorientada para 4 destinos por tarefa: **Agora** (monitorizar),
  **Máquinas** (operar a máquina), **Biblioteca** (preparar trabalho e
  registo), **Ajustes** (configurar). Rotas internas antigas mantidas para
  deep links/partilha; mapa completo em `src/navigation/estrutura.ts`.
- Duplicações eliminadas: atalhos e histórico recente saíram do Agora
  (vivem na Biblioteca); ficheiros saiu das secções da máquina (casa única
  na Biblioteca; vista embutida só como aterragem de G-code partilhado);
  atalho da fila saiu do rail de tablet.
- Folha da máquina: seletor + segmentado Painel/Câmara/Consola (Consola só
  Moonraker), Estado/Filamentos como apoio; adicionar máquina é a acção
  primária do cabeçalho e remover ficou no toque longo do seletor
  (destrutiva afastada).
- Mini-player expansível evolui a barra persistente: fechado estado/%/temps,
  expandido miniatura, camada, ETA, pausar/retomar e parar afastado com
  confirmação destrutiva.
- Componentes estruturais novos (título grande, lista agrupada inset, ilha
  de telemetria, pílula de estado, segmentado) sobre os tokens Oficina
  Clara; a pele Precisão Laranja é a fase 2.
- Verificação: 64 suites, 755 testes passaram (2 skipped), incl.
  `tests/estruturaNavegacao.test.ts`; tsc limpo; ESLint 0 erros nos
  ficheiros alterados. Sem validação visual em aparelho.

## 2026-12-09 — Precisão Laranja, fase 2: pele (feat-008)

- Bruno aprovou avançar já para a fase 2 sobre a estrutura da fase 1
  (branch `feat/precisao-laranja-fase2`).
- Pele Apple × Prusa: superfícies claras agrupadas (#F2F2F7, cartões
  brancos inset, separadores hairline) + ilhas escuras de telemetria
  (#111114) para temperaturas/progresso/consola/câmara; laranja técnico
  próprio (#F26B1D gráfico, #B84A06 como texto para AA; #FF8A3D sobre
  ilhas). Vermelho continua só para perigo/parar.
- **Precisão Laranja é o novo predefinido**; **Precisão Noite** é a
  variante escura (superfícies escurecem, ilhas e laranja ficam).
  Oficina Clara e os restantes temas continuam seleccionáveis; quem já
  tinha tema guardado mantém-no.
- Material translúcido na barra de navegação, rail e mini-player
  (fallback sem blur nativo); mini-player expande com fade de 280 ms,
  anulado com movimento reduzido do sistema.
- Cores fixas da consola/herói/miniaturas passaram aos tokens de ilha.
- Verificação: 64 suites, 783 testes passaram (2 skipped), incl.
  contraste AA das duas paletas e das ilhas; tsc limpo; ESLint 0 erros
  nos ficheiros alterados. Falta validação visual em aparelho (material
  translúcido sobre conteúdo, ilhas em ecrãs densos, selector com
  9 temas).
