import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import { useRef, useCallback, useEffect } from "react";
import { useUiStore } from "../../store/useUiStore";
import "../../styles/CodeEditor.scss";

interface CodeEditorProps {
  fileId: string;
  content: string;
  language?: string;
  activeLine?: number;    // 1-based, highlighted during playback
  readOnly?: boolean;
  onChange?(content: string): void;
  onEditorMount?(editor: Parameters<OnMount>[0]): void;
}

export function CodeEditor({
  fileId,
  content,
  language = "cpp",
  activeLine,
  readOnly = false,
  onChange,
  onEditorMount,
}: CodeEditorProps) {
  const decorationsRef = useRef<string[]>([]);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const fontSize = useUiStore((s) => s.fontSize);
  const wordWrap = useUiStore((s) => s.wordWrap);
  const minimapEnabled = useUiStore((s) => s.minimapEnabled);

  const handleMount: OnMount = useCallback(
    (editor, monaco: Monaco) => {
      editorRef.current = editor;

      // Register C++ language defaults if needed
      monaco.editor.defineTheme("algoviz-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "keyword",   foreground: "f5a623" },
          { token: "type",      foreground: "00b7d7" },
          { token: "comment",   foreground: "6b6b6b", fontStyle: "italic" },
          { token: "number",    foreground: "fac800" },
          { token: "string",    foreground: "00c758" },
          { token: "delimiter", foreground: "e2e2e2" },
        ],
        colors: {
          "editor.background":                 "#141414",
          "editor.foreground":                 "#e2e2e2",
          "editor.lineHighlightBackground":    "#1b1b1b",
          "editor.lineHighlightBorder":        "#1b1b1b",
          "editorLineNumber.foreground":       "#6b6b6b",
          "editorLineNumber.activeForeground": "#f5a623",
          "editorCursor.foreground":           "#f5a623",
          "editor.selectionBackground":        "#26262680",
          "editor.inactiveSelectionBackground":"#26262650",
          "editorGutter.background":           "#141414",
          "editorWidget.background":           "#141414",
          "editorWidget.border":               "#262626",
        },
      });
      monaco.editor.setTheme("algoviz-dark");

      onEditorMount?.(editor);
    },
    [onEditorMount]
  );

  // Apply active-line decoration whenever activeLine changes
  const handleEditorDidMount: OnMount = useCallback(
    (editor, monaco: Monaco) => {
      handleMount(editor, monaco);
    },
    [handleMount]
  );

  // Sync active line decoration imperatively when prop changes
  const applyLineDecoration = useCallback(
    (editor: Parameters<OnMount>[0], monaco: Monaco, line: number | undefined) => {
      const old = decorationsRef.current;
      if (!line) {
        decorationsRef.current = editor.deltaDecorations(old, []);
        return;
      }
      // Use Monaco's built-in full-line cursor highlight (covers gutter + line numbers)
      editor.setPosition({ lineNumber: line, column: 1 });
      // Keep a custom decoration for the overview ruler tick
      decorationsRef.current = editor.deltaDecorations(old, [
        {
          range: new monaco.Range(line, 1, line, 1),
          options: {
            isWholeLine: true,
            overviewRuler: { color: "#f5a623", position: monaco.editor.OverviewRulerLane.Full },
          },
        },
      ]);
      editor.revealLineInCenterIfOutsideViewport(line, 0);
    },
    []
  );

  // Re-apply decoration whenever activeLine changes (playback stepping)
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    applyLineDecoration(editor, monaco, activeLine);
  }, [activeLine, applyLineDecoration]);

  return (
    <div className="code-editor">
      <Editor
        key={fileId}
        height="100%"
        language={language}
        value={content}
        theme="algoviz-dark"
        options={{
          readOnly,
          fontSize,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontLigatures: true,
          lineNumbers: "on",
          minimap: { enabled: minimapEnabled },
          scrollBeyondLastLine: false,
          wordWrap,
          renderLineHighlight: "all",
          renderLineHighlightOnlyWhenFocus: false,
          glyphMargin: true,
          folding: true,
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          cursorStyle: readOnly ? "underline-thin" : "line",
          scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
          overviewRulerBorder: false,
          padding: { top: 12, bottom: 12 },
        }}
        onChange={(val) => {
          if (!readOnly && val !== undefined) onChange?.(val);
        }}
        onMount={(editor, monaco) => {
          editorRef.current  = editor;
          monacoRef.current  = monaco;
          handleEditorDidMount(editor, monaco);
          // Apply initial decoration
          if (activeLine) applyLineDecoration(editor, monaco, activeLine);
        }}
      />
    </div>
  );
}
