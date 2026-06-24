import type { Memo } from "../types/memo";

interface Props {
  memos: Memo[];
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
}

export function TrashView({ memos, onRestore, onPermanentDelete, onEmptyTrash }: Props) {
  if (memos.length === 0) {
    return <div className="trash-empty">ゴミ箱は空です</div>;
  }

  return (
    <div className="trash-view">
      <div className="trash-header">
        <span className="trash-count">{memos.length}件</span>
        <button className="trash-empty-all-btn" onClick={onEmptyTrash}>
          ゴミ箱を空にする
        </button>
      </div>
      <div className="trash-list">
        {memos.map((memo) => {
          const daysLeft = Math.ceil(
            (30 - (Date.now() - memo.deletedAt!) / (24 * 3600000))
          );
          return (
            <div key={memo.id} className="trash-item">
              <div className="trash-item-body">
                <p className="trash-item-text">{memo.text}</p>
                <span className="trash-item-expiry">あと{daysLeft}日で完全削除</span>
              </div>
              <div className="trash-item-actions">
                <button
                  className="trash-btn restore"
                  onClick={() => onRestore(memo.id)}
                  title="復元"
                >
                  戻す
                </button>
                <button
                  className="trash-btn delete-perm"
                  onClick={() => onPermanentDelete(memo.id)}
                  title="完全に削除"
                >
                  削除
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
