import { useState, useRef, useEffect, useCallback } from "react";
import type { Memo } from "../types/memo";
import { ReminderPicker } from "./ReminderPicker";
import { TagEditor } from "./TagEditor";
import { FormatToolbar } from "./FormatToolbar";

interface Props {
  memo: Memo;
  onUpdate: (id: string, text: string, html?: string) => void;
  onDelete: (id: string) => void;
  onSetReminder: (id: string, ts?: number) => void;
  onTogglePin: (id: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
}

const TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export function MemoCard({
  memo,
  onUpdate,
  onDelete,
  onSetReminder,
  onTogglePin,
  onAddTag,
  onRemoveTag,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(memo.text);
  const [showReminder, setShowReminder] = useState(false);
  const [richMode, setRichMode] = useState(!!memo.html);
  const richRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (editing) {
      if (richMode) {
        richRef.current?.focus();
      } else {
        textareaRef.current?.focus();
        textareaRef.current?.select();
      }
    }
  }, [editing, richMode]);

  const doAutoSave = useCallback(
    (newText: string, newHtml?: string) => {
      if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
      autoSaveRef.current = setTimeout(() => {
        onUpdate(memo.id, newText, newHtml);
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }, 800);
    },
    [memo.id, onUpdate]
  );

  const handleTextChange = (val: string) => {
    setText(val);
    doAutoSave(val);
  };

  const handleRichInput = () => {
    if (!richRef.current) return;
    const html = richRef.current.innerHTML;
    const plain = richRef.current.textContent || "";
    setText(plain);
    doAutoSave(plain, html);
  };

  const handleSave = () => {
    if (richMode && richRef.current) {
      const html = richRef.current.innerHTML;
      const plain = richRef.current.textContent || "";
      onUpdate(memo.id, plain, html);
    } else {
      onUpdate(memo.id, text);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      setText(memo.text);
      setEditing(false);
    }
  };

  const handleImageInsert = () => {
    const url = prompt("画像のURLを入力してください:");
    if (url && richRef.current) {
      richRef.current.focus();
      document.execCommand("insertImage", false, url);
      handleRichInput();
    }
  };

  const timeStr = new Date(memo.updatedAt).toLocaleString("ja-JP", TIME_OPTIONS);
  const reminderTime =
    memo.reminder && !memo.reminderDone
      ? new Date(memo.reminder).toLocaleString("ja-JP", TIME_OPTIONS)
      : null;

  return (
    <>
      <div className={`memo-card ${editing ? "editing" : ""} ${memo.pinned ? "pinned" : ""}`}>
        <div className="memo-card-top">
          {memo.pinned && <span className="memo-pin-badge">📌</span>}
          {editing ? (
            <>
              <div className="memo-edit-actions">
                <button
                  className={`memo-format-toggle ${richMode ? "active" : ""}`}
                  onClick={() => {
                    if (!richMode && richRef.current) {
                      richRef.current.innerHTML = text;
                    }
                    setRichMode(!richMode);
                  }}
                  title="書式切り替え"
                >
                  {richMode ? "テキスト" : "書式"}
                </button>
                {richMode && (
                  <FormatToolbar editorRef={richRef} onImageInsert={handleImageInsert} />
                )}
                {saved && <span className="memo-saved-indicator">保存済み</span>}
              </div>
              {richMode ? (
                <div
                  ref={richRef}
                  className="memo-card-richtext"
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleRichInput}
                  onKeyDown={handleKeyDown}
                  dangerouslySetInnerHTML={{ __html: memo.html || memo.text }}
                />
              ) : (
                <textarea
                  ref={textareaRef}
                  className="memo-card-edit"
                  value={text}
                  onChange={(e) => handleTextChange(e.target.value)}
                  onBlur={handleSave}
                  onKeyDown={handleKeyDown}
                />
              )}
              <TagEditor
                tags={memo.tags}
                allTags={[]}
                onAdd={(tag) => onAddTag(memo.id, tag)}
                onRemove={(tag) => onRemoveTag(memo.id, tag)}
              />
            </>
          ) : (
            <>
              <div
                className="memo-card-text"
                onClick={() => setEditing(true)}
              >
                {memo.html ? (
                  <div dangerouslySetInnerHTML={{ __html: memo.html }} />
                ) : (
                  memo.text
                )}
              </div>
              {memo.tags.length > 0 && (
                <div className="memo-card-tags">
                  {memo.tags.map((tag) => (
                    <span key={tag} className="tag-pill">{tag}</span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="memo-card-footer">
          <div className="memo-card-footer-left">
            <span className="memo-card-time">{timeStr}</span>
            {reminderTime && (
              <span className="memo-reminder-badge" onClick={() => setShowReminder(true)}>
                🔔 {reminderTime}
              </span>
            )}
          </div>
          <div className="memo-card-footer-right">
            <button
              className="memo-footer-btn pin"
              onClick={() => onTogglePin(memo.id)}
              title={memo.pinned ? "ピン解除" : "ピン留め"}
            >
              📌
            </button>
            <button
              className="memo-footer-btn"
              onClick={() => setShowReminder(true)}
              title="リマインダー設定"
            >
              🔔
            </button>
            <button className="memo-footer-btn danger" onClick={() => onDelete(memo.id)} title="削除">
              🗑
            </button>
          </div>
        </div>
      </div>

      {showReminder && (
        <ReminderPicker
          current={memo.reminder}
          onSet={(ts) => onSetReminder(memo.id, ts)}
          onClose={() => setShowReminder(false)}
        />
      )}
    </>
  );
}
