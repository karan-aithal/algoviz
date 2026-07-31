import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { useFileStore } from "../../store/useFileStore";
import "../../styles/SearchPanel.scss";

interface ContentHit {
  fileId: string;
  fileName: string;
  line: number;
  text: string;
}

// ponytail: full re-scan of every file on each keystroke, no debounce. Fine at
// current file counts (~15 built-ins + user files). Add debounce/indexing if
// the file set grows large enough to feel slow.
const MAX_CONTENT_HITS = 200;

interface SearchPanelProps {
  /** Open fileId and reveal `line` in the editor (1-based). */
  onJumpToFile(fileId: string, line: number): void;
}

export function SearchPanel({ onJumpToFile }: SearchPanelProps) {
  const files = useFileStore((s) => s.files);
  const [mode, setMode] = useState<"content" | "name">("content");
  const [query, setQuery] = useState("");

  const fuse = useMemo(() => new Fuse(files, { keys: ["name"], threshold: 0.4 }), [files]);

  const nameResults = useMemo(() => {
    if (!query.trim()) return files;
    return fuse.search(query).map((r) => r.item);
  }, [fuse, files, query]);

  const contentResults = useMemo<ContentHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: ContentHit[] = [];
    outer: for (const f of files) {
      const lines = f.content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(q)) {
          hits.push({ fileId: f.id, fileName: f.name, line: i + 1, text: lines[i].trim() });
          if (hits.length >= MAX_CONTENT_HITS) break outer;
        }
      }
    }
    return hits;
  }, [files, query]);

  return (
    <div className="search-panel">
      <div className="search-panel__header">
        Search
        <div className="search-panel__header-actions">
          <span
            className={`search-panel__mode-btn${mode === "content" ? " search-panel__mode-btn--active" : ""}`}
            title="Search file contents"
            onClick={() => setMode("content")}
          >
            Content
          </span>
          <span
            className={`search-panel__mode-btn${mode === "name" ? " search-panel__mode-btn--active" : ""}`}
            title="Find file by name"
            onClick={() => setMode("name")}
          >
            Go to file
          </span>
        </div>
      </div>

      <input
        className="search-panel__input"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={mode === "content" ? "Search across all files…" : "Filter files by name…"}
        spellCheck={false}
      />

      <div className="search-panel__results">
        {mode === "name" &&
          nameResults.map((f) => (
            <div
              key={f.id}
              className="search-panel__row"
              onClick={() => onJumpToFile(f.id, 1)}
            >
              <span className="material-symbols-outlined search-panel__file-icon">description</span>
              <span className="search-panel__label" title={f.name}>{f.name}</span>
            </div>
          ))}

        {mode === "name" && nameResults.length === 0 && (
          <div className="search-panel__empty">No files match "{query}"</div>
        )}

        {mode === "content" && query.trim() === "" && (
          <div className="search-panel__empty">Type to search file contents.</div>
        )}

        {mode === "content" && query.trim() !== "" && contentResults.length === 0 && (
          <div className="search-panel__empty">No matches for "{query}"</div>
        )}

        {mode === "content" &&
          contentResults.map((hit, i) => (
            <div
              key={`${hit.fileId}-${hit.line}-${i}`}
              className="search-panel__row search-panel__row--hit"
              onClick={() => onJumpToFile(hit.fileId, hit.line)}
            >
              <span className="search-panel__hit-file">{hit.fileName}:{hit.line}</span>
              <span className="search-panel__hit-text" title={hit.text}>{hit.text}</span>
            </div>
          ))}

        {mode === "content" && contentResults.length >= MAX_CONTENT_HITS && (
          <div className="search-panel__empty">Showing first {MAX_CONTENT_HITS} matches — narrow your search.</div>
        )}
      </div>
    </div>
  );
}
