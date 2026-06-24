import { useState, useCallback, useMemo, useRef } from "react";
import { useMemos } from "./hooks/useMemos";
import { useReminders } from "./hooks/useReminders";
import { MemoInput } from "./components/MemoInput";
import { MemoList } from "./components/MemoList";
import { TutorialWizard } from "./components/TutorialWizard";
import { AIPanel } from "./components/AIPanel";
import { SettingsModal } from "./components/SettingsModal";
import { SearchSortBar } from "./components/SearchSortBar";
import { CalendarView } from "./components/CalendarView";
import { TrashView } from "./components/TrashView";
import { FolderSidebar } from "./components/FolderSidebar";
import { exportJSON, importJSON, exportICS } from "./services/exportImport";
import { isLocalAIAvailable, loadLocalAI } from "./services/localAI";
import type { SortMode } from "./hooks/useMemos";
import "./App.css";

type ViewMode = "list" | "calendar" | "trash";

function App() {
  const {
    activeMemos: allActiveMemos,
    trashMemos,
    allTags,
    addMemo,
    updateMemo,
    deleteMemo,
    permanentDeleteMemo,
    restoreMemo,
    togglePin,
    addTag,
    removeTag,
    setReminder,
    markReminderDone,
    getFilteredMemos,
    emptyTrash,
    setAllMemos,
    folders,
    renameFolder,
    deleteFolder,
  } = useMemos();

  const [showAI, setShowAI] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("updated");
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | undefined>(undefined);
  const [showFolderSidebar, setShowFolderSidebar] = useState(false);

  const importRef = useRef<HTMLInputElement>(null);
  const [localAIReady, setLocalAIReady] = useState(false);
  const [localAILoading, setLocalAILoading] = useState(false);

  const filteredMemos = useMemo(
    () => getFilteredMemos(query, sortMode, filterTags, currentFolder),
    [getFilteredMemos, query, sortMode, filterTags, currentFolder]
  );

  useReminders(allActiveMemos, markReminderDone);

  const handleMemoCreated = useCallback(
    (text: string, reminder?: number) => {
      addMemo(text, reminder, currentFolder);
    },
    [addMemo, currentFolder]
  );

  const handleAdd = useCallback(
    (text: string) => {
      addMemo(text, undefined, currentFolder);
    },
    [addMemo, currentFolder]
  );

  const handleExportJSON = () => exportJSON(allActiveMemos);
  const handleExportICS = () => exportICS(allActiveMemos);
  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = (await importJSON(file)) as any[];
      const merged = [...data, ...allActiveMemos];
      const unique = merged.filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i);
      setAllMemos(unique);
    } catch (err: any) {
      alert(err.message ?? "インポートに失敗しました");
    }
    if (importRef.current) importRef.current.value = "";
  };

  const handleLoadLocalAI = async () => {
    setLocalAILoading(true);
    await loadLocalAI();
    setLocalAIReady(isLocalAIAvailable());
    setLocalAILoading(false);
  };

  return (
    <div className="app">
      {showTutorial && <TutorialWizard onComplete={() => setShowTutorial(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      <header className="app-header">
        <div className="app-header-left">
          <button className="app-menu-btn" onClick={() => setShowFolderSidebar((p) => !p)} title="フォルダ">
            ☰
          </button>
          <h1 className="app-title">さっとメモ</h1>
          <span className="app-subtitle">
            {viewMode === "trash"
              ? `${trashMemos.length}件`
              : `${allActiveMemos.length}件`}
          </span>
        </div>
        <div className="app-header-right">
          <button
            className={`app-ai-toggle ${showAI ? "active" : ""}`}
            onClick={() => setShowAI((p) => !p)}
            title="スマート入力"
          >
            ✨ スマート
          </button>
          <button
            className="app-settings-btn"
            onClick={() => setShowSettings(true)}
            title="設定"
          >
            ⚙️
          </button>
        </div>
      </header>

      <div className="app-view-tabs">
        <button
          className={`view-tab ${viewMode === "list" ? "active" : ""}`}
          onClick={() => setViewMode("list")}
        >
          メモ
        </button>
        <button
          className={`view-tab ${viewMode === "calendar" ? "active" : ""}`}
          onClick={() => setViewMode("calendar")}
        >
          カレンダー
        </button>
        <button
          className={`view-tab ${viewMode === "trash" ? "active" : ""}`}
          onClick={() => setViewMode("trash")}
        >
          ゴミ箱
        </button>
        <button className="view-tab view-tab-icon" onClick={handleExportJSON} title="JSONエクスポート">
          📥
        </button>
        <button className="view-tab view-tab-icon" onClick={handleExportICS} title="カレンダー(.ics)エクスポート">
          📅
        </button>
        <button className="view-tab view-tab-icon" onClick={() => importRef.current?.click()} title="JSONインポート">
          📤
        </button>
        <input ref={importRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleImportJSON} />
      </div>

      <div className={`app-layout ${showFolderSidebar ? "sidebar-open" : ""}`}>
        {showFolderSidebar && (
          <FolderSidebar
            folders={folders}
            currentFolder={currentFolder}
            onSelectFolder={setCurrentFolder}
            onCreateFolder={() => {
              // folder is virtual; memo assignment happens on memo move
            }}
            onRenameFolder={renameFolder}
            onDeleteFolder={deleteFolder}
          />
        )}

        <main className="app-main">
          {showAI ? (
            <AIPanel
              onMemoCreated={handleMemoCreated}
              onClose={() => setShowAI(false)}
              onOpenSettings={() => {
                setShowAI(false);
                setShowSettings(true);
              }}
            />
          ) : viewMode === "trash" ? (
            <TrashView
              memos={trashMemos}
              onRestore={restoreMemo}
              onPermanentDelete={permanentDeleteMemo}
              onEmptyTrash={emptyTrash}
            />
          ) : (
            <>
              <SearchSortBar
                query={query}
                onQueryChange={setQuery}
                sortMode={sortMode}
                onSortModeChange={setSortMode}
                allTags={allTags}
                filterTags={filterTags}
                onFilterTagsChange={setFilterTags}
              />

              <MemoInput
                onAdd={handleAdd}
                onOpenAI={() => setShowAI(true)}
              />

              {!localAIReady && !localAILoading && (
                <div className="local-ai-banner">
                  <span>🤖 オフラインAIを利用できます</span>
                  <button className="local-ai-load-btn" onClick={handleLoadLocalAI}>
                    読み込む
                  </button>
                </div>
              )}
              {localAILoading && (
                <div className="local-ai-banner loading">
                  AIモデルを読み込み中...（初回のみ数分かかります）
                </div>
              )}
              {localAIReady && (
                <div className="local-ai-banner ready">
                  ✅ オフラインAI利用可能（API不要）
                </div>
              )}

              <div className="current-folder-label">
                {currentFolder ? (
                  <span>📂 {currentFolder} <button className="clear-folder-btn" onClick={() => setCurrentFolder(undefined)}>✕</button></span>
                ) : (
                  <span>📁 すべてのメモ</span>
                )}
              </div>

              {viewMode === "calendar" ? (
                <CalendarView
                  memos={allActiveMemos}
                  onEdit={(id, text) => updateMemo(id, text)}
                  onDelete={deleteMemo}
                  onSetReminder={setReminder}
                  onTogglePin={togglePin}
                  onAddTag={addTag}
                  onRemoveTag={removeTag}
                />
              ) : (
                <MemoList
                  memos={filteredMemos}
                  onUpdate={updateMemo}
                  onDelete={deleteMemo}
                  onSetReminder={setReminder}
                  onTogglePin={togglePin}
                  onAddTag={addTag}
                  onRemoveTag={removeTag}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
