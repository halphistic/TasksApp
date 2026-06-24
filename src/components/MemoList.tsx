import type { Memo } from "../types/memo";
import { MemoCard } from "./MemoCard";

interface Props {
  memos: Memo[];
  onUpdate: (id: string, text: string, html?: string) => void;
  onDelete: (id: string) => void;
  onSetReminder: (id: string, ts?: number) => void;
  onTogglePin: (id: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
}

export function MemoList({
  memos,
  onUpdate,
  onDelete,
  onSetReminder,
  onTogglePin,
  onAddTag,
  onRemoveTag,
}: Props) {
  if (memos.length === 0) {
    return <div className="memo-empty">メモはありません</div>;
  }

  return (
    <div className="memo-list">
      {memos.map((memo) => (
        <MemoCard
          key={memo.id}
          memo={memo}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onSetReminder={onSetReminder}
          onTogglePin={onTogglePin}
          onAddTag={onAddTag}
          onRemoveTag={onRemoveTag}
        />
      ))}
    </div>
  );
}
