import { useState } from "react";

interface Folder {
  name: string;
  count: number;
}

interface Props {
  folders: Folder[];
  currentFolder: string | undefined;
  onSelectFolder: (folder: string | undefined) => void;
  onCreateFolder: (name: string) => void;
  onRenameFolder: (oldName: string, newName: string) => void;
  onDeleteFolder: (name: string) => void;
}

export function FolderSidebar({
  folders,
  currentFolder,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}: Props) {
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const handleCreate = () => {
    const t = newName.trim();
    if (t) { onCreateFolder(t); setNewName(""); setShowNew(false); }
  };

  const handleRename = (oldName: string) => {
    const t = renameValue.trim();
    if (t && t !== oldName) onRenameFolder(oldName, t);
    setRenaming(null);
  };

  return (
    <div className="folder-sidebar">
      <div className="folder-sidebar-header">
        <h3 className="folder-sidebar-title">フォルダ</h3>
        <button className="folder-add-btn" onClick={() => setShowNew(true)} title="新規フォルダ">
          +
        </button>
      </div>

      <div className="folder-list">
        <button
          className={`folder-item ${!currentFolder ? "active" : ""}`}
          onClick={() => onSelectFolder(undefined)}
        >
          <span className="folder-icon">📁</span>
          <span className="folder-name">すべて</span>
          <span className="folder-count">{folders.reduce((s, f) => s + f.count, 0)}</span>
        </button>

        {folders
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((f) => (
            <div key={f.name} className="folder-item-wrap">
              {renaming === f.name ? (
                <input
                  className="folder-rename-input"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => handleRename(f.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRename(f.name);
                    if (e.key === "Escape") setRenaming(null);
                  }}
                  autoFocus
                />
              ) : (
                <button
                  className={`folder-item ${currentFolder === f.name ? "active" : ""}`}
                  onClick={() => onSelectFolder(f.name)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    const action = prompt(`「${f.name}」の操作: rename / delete`);
                    if (action === "rename") { setRenaming(f.name); setRenameValue(f.name); }
                    if (action === "delete" && confirm(`「${f.name}」を削除しますか？`)) onDeleteFolder(f.name);
                  }}
                >
                  <span className="folder-icon">📂</span>
                  <span className="folder-name">{f.name}</span>
                  <span className="folder-count">{f.count}</span>
                </button>
              )}
            </div>
          ))}
      </div>

      {showNew && (
        <div className="folder-new-form">
          <input
            className="folder-new-input"
            placeholder="フォルダ名"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") setShowNew(false); }}
            autoFocus
          />
        </div>
      )}
    </div>
  );
}
