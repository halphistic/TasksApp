import { useState } from "react";

interface Props {
  tags: string[];
  allTags: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
}

export function TagEditor({ tags, allTags, onAdd, onRemove }: Props) {
  const [input, setInput] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = () => {
    const t = input.trim();
    if (t) {
      onAdd(t);
      setInput("");
    }
  };

  const suggestions = allTags.filter((t) => !tags.includes(t));

  return (
    <div className="tag-editor">
      <div className="tag-list">
        {tags.map((tag) => (
          <span key={tag} className="tag-pill">
            {tag}
            <button className="tag-remove" onClick={() => onRemove(tag)}>
              ✕
            </button>
          </span>
        ))}
        <button className="tag-add-btn" onClick={() => setShowAdd(!showAdd)}>
          +
        </button>
      </div>

      {showAdd && (
        <div className="tag-add-form">
          <input
            className="tag-input"
            type="text"
            placeholder="タグ名"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); handleAdd(); }
            }}
            autoFocus
          />
          {suggestions.length > 0 && (
            <div className="tag-suggestions">
              {suggestions.map((t) => (
                <button key={t} className="tag-suggestion" onClick={() => { onAdd(t); setShowAdd(false); }}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
