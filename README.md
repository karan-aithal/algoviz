npx pnpm run dev




algo-visualizer/

src/
│
├── app/
│     App.tsx
│     routes/
│
├── core/
│
│     interfaces/
│     │      Algorithm.ts
│     │      IStepGenerator.ts
│     │      IRenderer.ts
│     │      IParser.ts
│     │
│     models/
│     │      Step.ts
│     │      Pointer.ts
│     │      Highlight.ts
│     │      Snapshot.ts
│     │
│     registry/
│     │      AlgorithmRegistry.ts
│     │
│     engine/
│            ExecutionEngine.ts
│
├── algorithms/
│
│     array/
│     │      BubbleSort/
│     │      QuickSort/
│     │
│     hashmap/
│     │      HashMapInsert/
│     │
│     stack/
│     │      BalancedParentheses/
│     │
│     queue/
│            BFS/
│
├── renderer/
│
│     svg/
│     │      ArrayRenderer.ts
│     │      StackRenderer.ts
│     │      QueueRenderer.ts
│     │      HashMapRenderer.ts
│     │
│     common/
│            ArrowRenderer.ts
│
├── components/
│
│     Canvas/
│     Controls/
│     CodePanel/
│     Toolbar/
│
├── store/
│      executionStore.ts
│
├── parser/
│      cpp/
│
├── utils/
│
└── types/




--------------------

Help me Create all files and folders ,based on the below tree structure, 

Exclude already present ones 





algo-visualizer/

apps/

│

├── web/

│   ├── src/

│   │

│   ├── components/

│   │   │

│   │   ├── layout/

│   │   │

│   │   ├── controls/

│   │   │     PlaybackControls.tsx

│   │   │     SpeedControl.tsx

│   │   │

│   │   ├── panels/

│   │   │     AlgorithmPanel.tsx

│   │   │     TimelinePanel.tsx

│   │   │     StatisticsPanel.tsx

│   │   │     VariablesPanel.tsx

│   │   │     CodePanel.tsx

│   │   │

│   │   ├── renderers/

│   │   │

│   │   │     ArrayRenderer.tsx

│   │   │     StackRenderer.tsx

│   │   │     QueueRenderer.tsx

│   │   │     HashMapRenderer.tsx

│   │   │

│   │   └── shared/

│   │

│   ├── pages/

│   │

│   ├── hooks/

│   │

│   ├── store/

│   │     usePlaybackStore.ts

│   │     useAlgorithmStore.ts

│   │

│   ├── services/

│   │

│   └── styles/

│         globals.scss

│

├── desktop/

│

│   ├── src/

│   ├── src-tauri/

│   └── ollama/

│

packages/

│

├── core/

│   │

│   └── src/

│

│       algorithms/

│       │

│       ├── BaseAlgorithm.ts

│       ├── Algorithm.ts

│       └── AlgorithmMetadata.ts

│

│       builders/

│       │

│       └── StepBuilder.ts

│

│       events/

│       │

│       ├── EventBus.ts

│       ├── EventHandler.ts

│       └── EngineEventMap.ts

│

│       engine/

│       │

│       ├── ExecutionEngine.ts

│       │

│       ├── commands/

│       │     EngineCommand.ts

│       │

│       ├── context/

│       │     EngineContext.ts

│       │

│       ├── handlers/

│       │     ICommandHandler.ts

│       │     LoadHandler.ts

│       │     PlayHandler.ts

│       │     PauseHandler.ts

│       │     StopHandler.ts

│       │     NextHandler.ts

│       │     PrevHandler.ts

│       │     SeekHandler.ts

│       │     SetSpeedHandler.ts

│       │

│       ├── registry/

│       │     CommandHandlerRegistry.ts

│       │

│       ├── services/

│       │     PlaybackLoopService.ts

│       │

│       └── state/

│             PlaybackState.ts

│             PlaybackConfig.ts

│

│

│       factories/

│       │

│       ├── SnapshotFactory.ts

│       ├── PointerFactory.ts

│       └── HighlightFactory.ts

│

│

│       interfaces/

│       │

│       ├── Algorithm.ts

│       ├── ISnapshotFactory.ts

│       ├── ICommandHandler.ts

│       ├── IRenderer.ts

│       ├── IStepGenerator.ts

│       └── IParser.ts

│

│

│       models/

│       │

│       ├── Step.ts

│       ├── Pointer.ts

│       ├── Highlight.ts

│       ├── SourceLocation.ts

│       │

│       ├── actions/

│       │     StepAction.ts

│       │

│       ├── pointers/

│       │     PointerType.ts

│       │

│       ├── highlights/

│       │     HighlightType.ts

│       │

│       └── snapshots/

│             Snapshot.ts

│             ArraySnapshot.ts

│             StackSnapshot.ts

│             QueueSnapshot.ts

│             HashMapSnapshot.ts

│             HashSetSnapshot.ts

│             SnapshotType.ts

│

│

│       registry/

│             AlgorithmRegistry.ts

│

│

│       runtime/

│       │

│       ├── Variable.ts

│       ├── VariableStore.ts

│       ├── ExecutionFrame.ts

│       ├── ExecutionContext.ts

│       │

│       ├── collections/

│       │     RuntimeCollection.ts

│       │     ArrayRuntime.ts

│       │     StackRuntime.ts

│       │     QueueRuntime.ts

│       │     HashMapRuntime.ts

│       │     HashSetRuntime.ts

│       │

│       ├── callstack/

│       │     StackFrame.ts

│       │

│       ├── memory/

│       │     MemoryReference.ts

│       │

│       ├── scopes/

│       │     Scope.ts

│       │     ScopeType.ts

│       │

│       ├── context/

│       │     ArrayExecutionContext.ts

│       │

│       ├── operations/

│       │     Operation.ts

│       │     CompareOperation.ts

│       │     SwapOperation.ts

│       │     AssignOperation.ts

│       │     SetOperation.ts

│       │     IncrementOperation.ts

│       │     DecrementOperation.ts

│       │     MarkSortedOperation.ts

│       │     FunctionCallOperation.ts

│       │     ReturnOperation.ts

│       │

│       └── executor/

│             IOperationExecutor.ts

│             OperationExecutor.ts

│

│

│       utils/

│             deepClone.ts

│

│

│       index.ts

│

│

├── algorithms/

│   │

│   └── src/

│

│       array/

│       │

│       ├── bubble-sort/

│       │     BubbleSort.ts

│       │     BubbleSortMetadata.ts

│       │     index.ts

│       │

│       ├── selection-sort/

│       ├── insertion-sort/

│       ├── merge-sort/

│       ├── quick-sort/

│       ├── heap-sort/

│       ├── binary-search/

│       ├── linear-search/

│       ├── sliding-window/

│       ├── kadane/

│       └── prefix-sum/

│

│

│       stack/

│       │

│       ├── balanced-parentheses/

│       ├── next-greater-element/

│       ├── monotonic-stack/

│       ├── stock-span/

│       └── largest-rectangle/

│

│

│       queue/

│       │

│       ├── bfs/

│       ├── circular-queue/

│       ├── sliding-window-max/

│       └── round-robin/

│

│

│       hashmap/

│       │

│       ├── two-sum/

│       ├── group-anagrams/

│       ├── lru-cache/

│       └── top-k-frequent/

│

│

│       hashset/

│       │

│       ├── union/

│       ├── intersection/

│       ├── longest-consecutive/

│       └── distinct-subarrays/

│

│

│       index.ts

│

│

├── parser/

│   │

│   └── src/

│

│       parsers/

│       │

│       ├── IParser.ts

│       │

│       ├── tree-sitter/

│       │     TreeSitterParser.ts

│       │

│       ├── clang/

│       │     ClangParser.ts

│       │

│       └── ollama/

│             OllamaParser.ts

│

│

│       ast/

│       │

│       ├── ASTNode.ts

│       ├── ASTWalker.ts

│       └── visitors/

│

│

│       mappers/

│       │

│       ├── ASTToOperationMapper.ts

│       │

│       └── ASTToRuntimeMapper.ts

│

│

│       generators/

│             OperationGenerator.ts

│

│

│       index.ts

│

│

├── renderer/

│   │

│   └── src/

│

│       renderers/

│       │

│       ├── ArrayRenderer.ts

│       ├── StackRenderer.ts

│       ├── QueueRenderer.ts

│       ├── HashMapRenderer.ts

│       └── GraphRenderer.ts

│

│       themes/

│       │

│       ├── ExcalidrawTheme.ts

│       │

│       └── colors/

│

│       arrows/

│

│       animations/

│

│       index.ts

│

│

├── export/

│   │

│   └── src/

│

│       gif/

│       video/

│       png/

│

│

├── plugins/

│   │

│   └── src/

│

│       Plugin.ts

│       PluginManager.ts

│

│

pnpm-workspace.yaml

package.json

tsconfig.base.json

eslint.config.js

.prettierrc

README.md

--------------------------------------------

algo-visualizer/

apps/

│

├── web/

│   ├── public/

│   ├── src/

│   │

│   ├── components/

│   │   ├── controls/

│   │   │   ├── AlgorithmPicker.tsx

│   │   │   ├── PlaybackControls.tsx

│   │   │   └── SpeedControl.tsx

│   │   │

│   │   ├── panels/

│   │   │   ├── CodePanel.tsx

│   │   │   ├── StatisticsPanel.tsx

│   │   │   ├── TimelinePanel.tsx

│   │   │   └── VariablesPanel.tsx

│   │   │

│   │   ├── renderers/

│   │   │   └── SceneRendererHost.tsx

│   │   │

│   │   └── layout/

│   │

│   ├── hooks/

│   ├── store/

│   │   ├── usePlaybackStore.ts

│   │   └── useAlgorithmStore.ts

│   │

│   ├── styles/

│   │   ├── globals.scss

│   │   └── variables.scss

│   │

│   ├── App.tsx

│   ├── main.tsx

│   └── vite-env.d.ts

│

│

├── desktop/

│   ├── src/

│   └── src-tauri/

│

packages/

│

├── shared/

│   └── src/

│       ├── constants/

│       ├── enums/

│       ├── types/

│       ├── errors/

│       └── index.ts

│

├── core/

│   └── src/

│

│       algorithms/

│       builders/

│       engine/

│       events/

│       factories/

│       interfaces/

│       models/

│       providers/

│       registry/

│       runtime/

│       statistics/

│       utils/

│       index.ts

│

├── algorithms/

│   └── src/

│

│       array/

│       │

│       ├── bubble-sort/

│       ├── selection-sort/

│       ├── insertion-sort/

│       ├── quick-sort/

│       ├── merge-sort/

│       ├── binary-search/

│       └── linear-search/

│

│       stack/

│       queue/

│       hashmap/

│       hashset/

│

│       index.ts

│

├── parser/

│   └── src/

│

│       parsers/

│       ast/

│       visitors/

│       generators/

│       mappers/

│       index.ts

│

├── scene/

│   └── src/

│

│       builders/

│       layout/

│       models/

│       nodes/

│       styles/

│       index.ts

│

├── renderer/

│   └── src/

│

│       svg/

│       rough/

│       canvas/

│       primitives/

│       index.ts

│

├── export/

│   └── src/

│

│       gif/

│       video/

│       png/

│

│       index.ts

│

├── plugins/

│   └── src/

│

│       Plugin.ts

│       PluginManager.ts

│       index.ts

│

pnpm-workspace.yaml

package.json

tsconfig.base.json

eslint.config.js

.prettierrc

README.md