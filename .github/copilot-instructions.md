## Objetivo

Seja direto ao modificar ou estender o núcleo da biblioteca Connexio. Este arquivo ajuda agentes a serem produtivos rapidamente no repositório: onde estão as peças principais, convenções específicas e comandos úteis para build/demo.

## Visão geral do projeto

- Biblioteca para renderizar e interagir com grafos no browser (WebGL/canvas via Pixi). Código fonte em `src/` e demo em `demo/`.
- Entradas importantes:
  - `src/connexio.ts` — implementação principal da API pública (função `createGraph`).
  - `src/index.ts` — exporta a API pública.
  - `src/options.ts` — opções padrão e gerador de `GraphConfig` (use como referência para parâmetros e estilos).
  - `src/components/` — renderizadores Pixi (ex.: `pixi-graph.ts`, `pixi-node.ts`, `pixi-link.ts`).
  - `src/plugins/` — integrações (ex.: `ngraph` abstrai o grafo/layouter; `pixijs` lida com eventos/pixi bridges).

## Padrões e convenções do código

- TypeScript com paths: `@/*` aponta para `src/*` (veja `tsconfig.json`). Use esse alias ao editar import paths.
- API pública: `createGraph(containerElem, options?)` retorna um objeto com `initGraph`, `addData`, `removeNode` e `graph()` — mantenha essa assinatura ao alterar o comportamento externo.
- Layouts: `options.layout` aceita `'force'` ou `'fixed'`. `connexio.ts` cria `createLayout(...)` ou `createFixedLayout(...)` dependendo dessa opção.
- Transformação de JSON: `createGraph`/`addData` aceitam JSON + transformadores (nodeTransformer/linkTransformer). Quando adicionar dados, observe o hashing usado para IDs (`util/hash.ts`).
- Física/Parâmetros: `createPhysicsSettings(nodeSize)` gera parâmetros derivados do `nodeSize`. Alterações aqui afetam fortemente comportamento de layout.

## Workflows e comandos úteis

- Instalar dependências (raiz):
  - npm install
- Build da library (rollup):
  - npm run build   # gera `dist/` (usa rollup e rollup-plugin-ts)
  - npm run dev     # watch com rollup (-w)
- Demo (webpack):
  - cd demo; npm install
  - npm run serve   # inicia webpack-dev-server para o demo

Observação: `npm test` está vazio por enquanto (script padrão imprime erro). ESLint está presente nas devDependencies.

## Pontos de integração e dependências externas

- PixiJS — o renderer/ UI depende de vários pacotes `@pixi/*` (ver `package.json`). Ao atualizar versões, teste demo e build.
- ngraph — usado para modelagem do grafo, conversão `fromJson` e layouts de força. Alterações no adaptador em `src/plugins/ngraph` afetam como JSON é interpretado.

## Exemplos rápidos (para um agente que faça mudanças)

- Para adicionar uma nova opção de configuração:
  - Atualize `src/options.ts` (adicionar default em `defaultOptions` e derivados em `createConfig`).
  - Verifique locais que usam `config.*` (ex.: `src/components/pixi-graph.ts` e `src/connexio.ts`) para compatibilidade.

- Para introduzir um novo layout:
  - Implementar em `src/layout/` (seguir `fixed-layout.ts` como exemplo).
  - Atualizar `connexio.ts` para criar o layout quando `options.layout` corresponder ao novo nome.

## Arquivos a consultar para exemplos concretos

- `src/connexio.ts` — fluxo de inicialização, `graphFromJson`, `createPhysicsSettings`.
- `src/options.ts` — defaults e funções utilitárias para derivar parâmetros.
- `src/components/pixi-graph.ts` — inicialização do renderer Pixi, entrada global (`input/global-input.ts`) e ligação de eventos.
- `src/plugins/ngraph` — tradução entre JSON e o grafo interno.
- `demo/` — configuração de desenvolvimento e exemplos de uso público da lib.

## Limitações e notas descobertas automaticamente

- Não há suíte de testes automatizados no repositório (scripts `test` imprimem erro). Evitar mudanças arriscadas sem validação manual no demo.
- Tipos TS são produzidos (`declaration: true`), portanto mudanças de API pública devem preservar compatibilidade de tipagem.

## Nota conhecida: erro com `rollup-plugin-ts`

- Sintoma: durante `npm run build` o processo pode falhar com um erro semelhante a `TypeError: path.charCodeAt is not a function` vindo da resolução de módulos do TypeScript quando o Rollup usa `rollup-plugin-ts`.
- Causa: incompatibilidade entre a versão do `rollup-plugin-ts` e a API interna do `typescript` usada pelo plugin — o plugin passava um valor inesperado para as rotinas de resolução.
- Correção (rápida): atualizar `rollup-plugin-ts` para a versão mais recente que corrige a incompatibilidade. Exemplo (PowerShell):

```powershell
npm install -D rollup-plugin-ts@latest
```

- Recomendo fixar a versão no `package.json` (não usar `^`/`~`) após verificar que o build passou, para evitar regressões futuras.

- Nota: se preferir não atualizar o plugin, alternativas são gerar declarações com `tsc` + empacotar tipos com `api-extractor` ou usar `rollup-plugin-typescript2`/`rollup-plugin-dts`, mas essas trocas implicam mudanças maiores no fluxo de build (documentadas acima em comentários anteriores).

## O que pedir ao usuário se estiver incerto

- Quais versões alvo de Pixi/rollup devem ser compatíveis? (se for fazer upgrade de dependências).
- Deseja adicionar uma suite de testes (jest/karma) ou manter validação manual via demo antes de merge?

---
Se quiser, eu já aplico isto no repositório como arquivo `.github/copilot-instructions.md`. Diga se deseja que eu adicione exemplos de código mais detalhados ou links para linhas específicas dos arquivos indicados.
