README.md
```
algoviz
├─ .npmrc
├─ .pnpmrc
├─ .prettierrc
├─ algoviz-phased-build-prompt.md
├─ apps
│  └─ web
│     ├─ eslint.config.js
│     ├─ index.html
│     ├─ package.json
│     ├─ public
│     │  ├─ favicon.svg
│     │  └─ icons.svg
│     ├─ README.md
│     ├─ src
│     │  ├─ App.css
│     │  ├─ App.tsx
│     │  ├─ assets
│     │  │  ├─ hero.png
│     │  │  ├─ react.svg
│     │  │  └─ vite.svg
│     │  ├─ components
│     │  │  ├─ controls
│     │  │  │  ├─ FloatingPlaybackBar.tsx
│     │  │  │  ├─ PlaybackControls.tsx
│     │  │  │  └─ SpeedControl.tsx
│     │  │  ├─ panels
│     │  │  │  ├─ AlgorithmPanel.tsx
│     │  │  │  ├─ CodePanel.tsx
│     │  │  │  ├─ StatisticsPanel.tsx
│     │  │  │  ├─ TimelinePanel.tsx
│     │  │  │  ├─ ToolbarSelectors.tsx
│     │  │  │  └─ VariablesPanel.tsx
│     │  │  ├─ renderers
│     │  │  │  ├─ ArrayRenderer.tsx
│     │  │  │  ├─ HashMapRenderer.tsx
│     │  │  │  ├─ QueueRenderer.tsx
│     │  │  │  ├─ SceneRendererHost.tsx
│     │  │  │  └─ StackRenderer.tsx
│     │  │  └─ selectors
│     │  ├─ hooks
│     │  │  ├─ useAlgorithm.ts
│     │  │  ├─ useEngineBridge.ts
│     │  │  └─ usePlayback.ts
│     │  ├─ index.css
│     │  ├─ main.tsx
│     │  ├─ store
│     │  │  ├─ useAlgorithmStore.ts
│     │  │  └─ usePlaybackStore.ts
│     │  ├─ styles
│     │  │  ├─ ActivityBar.scss
│     │  │  ├─ app_layout.scss
│     │  │  ├─ BottomDock.scss
│     │  │  ├─ CodePanel.scss
│     │  │  ├─ ExplorerPanel.scss
│     │  │  ├─ FloatingPlaybackBar.scss
│     │  │  ├─ fonts.scss
│     │  │  ├─ globals.scss
│     │  │  ├─ InspectorPanel.scss
│     │  │  ├─ PlaybackControls.scss
│     │  │  ├─ SceneRendererHost.scss
│     │  │  ├─ SpeedControl.scss
│     │  │  ├─ StatisticsPanel.scss
│     │  │  ├─ StatusBar.scss
│     │  │  ├─ TimelinePanel.scss
│     │  │  ├─ toolbar_selectors.scss
│     │  │  ├─ topbar_actions.scss
│     │  │  └─ variables.scss
│     │  └─ vite-env.d.ts
│     ├─ tsconfig.app.json
│     ├─ tsconfig.json
│     ├─ tsconfig.node.json
│     └─ vite.config.ts
├─ build-output.txt
├─ eslint.config.js
├─ package.json
├─ packages
│  ├─ algorithms
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ array
│  │  │  │  ├─ binary-search
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ bubble-sort
│  │  │  │  │  └─ BubbleSort.ts
│  │  │  │  ├─ heap-sort
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ index.ts
│  │  │  │  ├─ insertion-sort
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  ├─ InsertionSort.ts
│  │  │  │  │  └─ InsertionSortAlgorithm.ts
│  │  │  │  ├─ kadane
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ linear-search
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  ├─ LinearSearch.ts
│  │  │  │  │  └─ LinearSearchAlgorithm.ts
│  │  │  │  ├─ merge-sort
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  └─ MergeSortAlgorithm.ts
│  │  │  │  ├─ prefix-sum
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ quick-sort
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  ├─ QuickSort.ts
│  │  │  │  │  └─ QuickSortAlgorithm.ts
│  │  │  │  ├─ selection-sort
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  ├─ SelectionSort.ts
│  │  │  │  │  └─ SelectionSortAlgorithm.ts
│  │  │  │  └─ sliding-window
│  │  │  │     └─ index.ts
│  │  │  ├─ hashmap
│  │  │  │  ├─ group-anagrams
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ HashMapAlgorithm.ts
│  │  │  │  ├─ lru-cache
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ top-k-frequent
│  │  │  │  │  └─ index.ts
│  │  │  │  └─ two-sum
│  │  │  │     ├─ index.ts
│  │  │  │     └─ TwoSum.ts
│  │  │  ├─ hashset
│  │  │  │  ├─ dedup
│  │  │  │  │  └─ Dedup.ts
│  │  │  │  ├─ distinct-subarrays
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ HashSetAlgorithm.ts
│  │  │  │  ├─ intersection
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ longest-consecutive
│  │  │  │  │  └─ index.ts
│  │  │  │  └─ union
│  │  │  │     └─ index.ts
│  │  │  ├─ IAlgorithm.ts
│  │  │  ├─ index.ts
│  │  │  ├─ queue
│  │  │  │  ├─ bfs
│  │  │  │  │  ├─ index.ts
│  │  │  │  │  └─ QueueTraversal.ts
│  │  │  │  ├─ circular-queue
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ QueueAlgorithm.ts
│  │  │  │  ├─ round-robin
│  │  │  │  │  └─ index.ts
│  │  │  │  └─ sliding-window-max
│  │  │  │     └─ index.ts
│  │  │  ├─ registry
│  │  │  │  ├─ AlgorithmPluginContext.ts
│  │  │  │  ├─ AlgorithmRegistry.ts
│  │  │  │  └─ LinearSearchPlugin.ts
│  │  │  ├─ runner
│  │  │  │  └─ AlgorithmRunner.ts
│  │  │  ├─ stack
│  │  │  │  ├─ balanced-parens
│  │  │  │  │  └─ BalancedParens.ts
│  │  │  │  ├─ balanced-parentheses
│  │  │  │  │  ├─ BalancedParens.ts
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ largest-rectangle
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ monotonic-stack
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ next-greater-element
│  │  │  │  │  └─ index.ts
│  │  │  │  ├─ StackAlgorithm.ts
│  │  │  │  └─ stock-span
│  │  │  │     └─ index.ts
│  │  │  └─ __verify__
│  │  │     ├─ bubblesort.smoke.ts
│  │  │     └─ phase7.smoke.ts
│  │  └─ tsconfig.json
│  ├─ core
│  │  ├─ package.json
│  │  └─ src
│  │     ├─ algorithms
│  │     │  ├─ Algorithm.ts
│  │     │  ├─ AlgorithmMetadata.ts
│  │     │  └─ BaseAlgorithm.ts
│  │     ├─ builders
│  │     │  └─ StepBuilder.ts
│  │     ├─ engine
│  │     │  ├─ commands
│  │     │  │  └─ EngineCommand.ts
│  │     │  ├─ context
│  │     │  │  └─ EngineContext.ts
│  │     │  ├─ events
│  │     │  │  └─ EngineEvents.ts
│  │     │  ├─ handlers
│  │     │  │  ├─ CommandHandlers.ts
│  │     │  │  └─ ICommandHandler.ts
│  │     │  ├─ index.ts
│  │     │  ├─ registry
│  │     │  │  └─ CommandHandlerRegistry.ts
│  │     │  ├─ services
│  │     │  │  ├─ ExecutionEngine.ts
│  │     │  │  └─ PlaybackLoopService.ts
│  │     │  └─ state
│  │     │     ├─ PlaybackConfig.ts
│  │     │     └─ PlaybackState.ts
│  │     ├─ events
│  │     │  ├─ AlgorithmEventMap.ts
│  │     │  ├─ EngineEvent.ts
│  │     │  ├─ EngineEventBus.ts
│  │     │  ├─ EngineEventMap.ts
│  │     │  ├─ ErrorEventMap.ts
│  │     │  ├─ Event.ts
│  │     │  ├─ EventBus.ts
│  │     │  ├─ EventHandler.ts
│  │     │  ├─ EventMap.ts
│  │     │  ├─ index.ts
│  │     │  └─ PlaybackEventMap.ts
│  │     ├─ factories
│  │     │  ├─ AlgorithmFactory.ts
│  │     │  ├─ HighlightFactory.ts
│  │     │  ├─ PointerFactory.ts
│  │     │  └─ SnapshotFactory.ts
│  │     ├─ index.ts
│  │     ├─ interfaces
│  │     │  ├─ Algorithm.ts
│  │     │  ├─ IAlgorithmDescriptor.ts
│  │     │  ├─ ICommandHandler.ts
│  │     │  ├─ IEngine.ts
│  │     │  ├─ IExporter.ts
│  │     │  ├─ index.ts
│  │     │  ├─ IParser.ts
│  │     │  ├─ IPlugin.ts
│  │     │  ├─ IRenderer.ts
│  │     │  ├─ ISnapshotFactory.ts
│  │     │  ├─ IStep.ts
│  │     │  └─ IStepGenerator.ts
│  │     ├─ models
│  │     │  ├─ actions
│  │     │  │  └─ StepAction.ts
│  │     │  ├─ AlgorithmMetadata.ts
│  │     │  ├─ AlgorithmStep.ts
│  │     │  ├─ Entry.ts
│  │     │  ├─ Highlight.ts
│  │     │  ├─ highlights
│  │     │  │  └─ HighlightType.ts
│  │     │  ├─ HighlightType.ts
│  │     │  ├─ index.ts
│  │     │  ├─ Pointer.ts
│  │     │  ├─ pointers
│  │     │  │  └─ PointerType.ts
│  │     │  ├─ snapshots
│  │     │  │  └─ Snapshot.ts
│  │     │  ├─ SourceLocation.ts
│  │     │  ├─ Step.ts
│  │     │  └─ StepMetadata.ts
│  │     ├─ providers
│  │     │  └─ AlgorithmProvider.ts
│  │     ├─ registry
│  │     │  └─ AlgorithmRegistry.ts
│  │     ├─ runtime
│  │     │  ├─ array
│  │     │  │  └─ ArrayCollection.ts
│  │     │  ├─ builders
│  │     │  │  └─ StepBuilder.ts
│  │     │  ├─ callstack
│  │     │  │  ├─ CallStack.ts
│  │     │  │  └─ StackFrame.ts
│  │     │  ├─ collections
│  │     │  │  └─ IRuntimeCollection.ts
│  │     │  ├─ context
│  │     │  │  └─ ArrayExecutionContext.ts
│  │     │  ├─ executor
│  │     │  │  ├─ ExecutionGuard.ts
│  │     │  │  ├─ IOperationExecutor.ts
│  │     │  │  └─ OperationExecutor.ts
│  │     │  ├─ factory
│  │     │  │  └─ RuntimeFactory.ts
│  │     │  ├─ hashmap
│  │     │  │  └─ HashMapCollection.ts
│  │     │  ├─ hashset
│  │     │  │  └─ HashSetCollection.ts
│  │     │  ├─ index.ts
│  │     │  ├─ memory
│  │     │  │  └─ MemoryReference.ts
│  │     │  ├─ operations
│  │     │  │  ├─ AssignOperation.ts
│  │     │  │  ├─ CompareOperation.ts
│  │     │  │  ├─ DecrementOperation.ts
│  │     │  │  ├─ FunctionCallOperation.ts
│  │     │  │  ├─ IncrementOperation.ts
│  │     │  │  ├─ MarkSortedOperation.ts
│  │     │  │  ├─ Operation.ts
│  │     │  │  ├─ ReturnOperation.ts
│  │     │  │  ├─ RuntimeOperation.ts
│  │     │  │  ├─ SetOperation.ts
│  │     │  │  └─ SwapOperation.ts
│  │     │  ├─ queue
│  │     │  │  └─ QueueCollection.ts
│  │     │  ├─ scopes
│  │     │  │  ├─ Scope.ts
│  │     │  │  └─ ScopeType.ts
│  │     │  ├─ stack
│  │     │  │  └─ StackCollection.ts
│  │     │  ├─ statistics
│  │     │  │  └─ StatisticsCollector.ts
│  │     │  └─ variables
│  │     │     └─ VariableStore.ts
│  │     ├─ statistics
│  │     │  └─ AlgorithmStatistics.ts
│  │     └─ utils
│  │        ├─ ArrayUtils.ts
│  │        ├─ deepClone.ts
│  │        └─ StringUtils.ts
│  ├─ parser
│  │  ├─ package.json
│  │  ├─ SETUP.md
│  │  └─ src
│  │     ├─ ast
│  │     │  ├─ AlgorithmAST.ts
│  │     │  ├─ ArrayMirror.ts
│  │     │  ├─ ASTNode.ts
│  │     │  ├─ ASTWalker.ts
│  │     │  ├─ ExpressionEvaluator.ts
│  │     │  └─ visitors
│  │     │     └─ ASTVisitor.ts
│  │     ├─ CppUploadPipeline.ts
│  │     ├─ generators
│  │     │  ├─ AlgorithmGenerator.ts
│  │     │  └─ OperationGenerator.ts
│  │     ├─ index.ts
│  │     ├─ mappers
│  │     │  ├─ AlgorithmMapper.ts
│  │     │  ├─ ASTToOperationMapper.ts
│  │     │  ├─ ASTToRuntimeMapper.ts
│  │     │  └─ StlCallMapper.ts
│  │     ├─ parsers
│  │     │  ├─ AlgorithmParser.ts
│  │     │  ├─ clang
│  │     │  │  └─ ClangParser.ts
│  │     │  ├─ IParser.ts
│  │     │  ├─ ollama
│  │     │  │  └─ OllamaParser.ts
│  │     │  ├─ tree-sitter
│  │     │  │  └─ TreeSitterParser.ts
│  │     │  └─ TreeSitterCppParser.ts
│  │     └─ visitors
│  │        ├─ AlgorithmVisitor.ts
│  │        └─ SupportedConstructVisitor.ts
│  ├─ plugins
│  │  └─ src
│  │     ├─ Plugin.ts
│  │     └─ PluginManager.ts
│  ├─ renderer
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ index.ts
│  │  │  ├─ IRenderer.ts
│  │  │  ├─ primitives
│  │  │  │  └─ svgPrimitives.ts
│  │  │  ├─ renderers
│  │  │  │  ├─ ArrayRenderer.ts
│  │  │  │  ├─ GraphRenderer.ts
│  │  │  │  ├─ HashMapRenderer.ts
│  │  │  │  ├─ QueueRenderer.ts
│  │  │  │  └─ StackRenderer.ts
│  │  │  ├─ rough
│  │  │  │  └─ RoughRenderer.ts
│  │  │  ├─ svg
│  │  │  │  └─ SvgRenderer.ts
│  │  │  ├─ themes
│  │  │  │  ├─ colors
│  │  │  │  │  └─ ColorPalette.ts
│  │  │  │  └─ ExcalidrawTheme.ts
│  │  │  └─ __verify__
│  │  │     └─ bubblesort.scene.smoke.ts
│  │  └─ tsconfig.json
│  ├─ scene
│  │  ├─ package.json
│  │  └─ src
│  │     ├─ builders
│  │     │  └─ SceneBuilder.ts
│  │     ├─ components
│  │     │  └─ SceneComponent.ts
│  │     ├─ index.ts
│  │     ├─ models
│  │     │  └─ Scene.ts
│  │     ├─ nodes
│  │     │  └─ SceneNode.ts
│  │     └─ styles
│  │        └─ tokens.ts
│  └─ shared
│     ├─ package.json
│     └─ src
│        ├─ constants.ts
│        ├─ enums.ts
│        ├─ errors
│        │  ├─ AlgorithmNotFoundError.ts
│        │  ├─ CommandHandlerNotFoundError.ts
│        │  ├─ InvalidOperationError.ts
│        │  └─ InvalidSnapshotError.ts
│        ├─ errors.ts
│        ├─ index.ts
│        └─ types
│           ├─ DeepReadonly.ts
│           ├─ Dictionary.ts
│           ├─ index.ts
│           └─ Nullable.ts
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ pnpm.cmd
├─ README.md
├─ RepoStruct Tree
├─ SUPPORTED_CPP_SUBSET.md
├─ tsconfig.base.json
└─ turbo.json

```
