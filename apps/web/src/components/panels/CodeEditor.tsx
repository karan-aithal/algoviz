import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import { useRef, useCallback, useEffect } from "react";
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

  const handleMount: OnMount = useCallback(
    (editor, monaco: Monaco) => {
      editorRef.current = editor;

      // Register C++ language defaults if needed
      monaco.editor.defineTheme("algoviz-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "keyword",      foreground: "569cd6", fontStyle: "bold" },
          { token: "type",         foreground: "4ec9b0" },
          { token: "comment",      foreground: "6a9955", fontStyle: "italic" },
          { token: "number",       foreground: "b5cea8" },
          { token: "string",       foreground: "ce9178" },
          { token: "delimiter",    foreground: "d4d4d4" },
        ],
        colors: {
          "editor.background":              "#1e1e1e",
          "editor.lineHighlightBackground": "#282c34",
          "editor.lineHighlightBorder":     "#282c34",
          "editorLineNumber.foreground":    "#858585",
          "editorLineNumber.activeForeground": "#e6c44c",
          "editor.selectionBackground":     "#264f78",
          "editor.inactiveSelectionBackground": "#3a3d41",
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
            overviewRuler: { color: "#c8a900", position: monaco.editor.OverviewRulerLane.Full },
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
          fontSize: 13,
          fontFamily: "'Cascadia Code', 'Fira Code', 'Consolas', monospace",
          fontLigatures: true,
          lineNumbers: "on",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: "off",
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
