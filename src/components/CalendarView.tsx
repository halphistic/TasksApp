import { useState, useMemo } from "react";
import type { Memo } from "../types/memo";
import { MemoCard } from "./MemoCard";

interface Props {
  memos: Memo[];
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onSetReminder: (id: string, ts?: number) => void;
  onTogglePin: (id: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function getMemosForDate(memos: Memo[], year: number, month: number, day: number): Memo[] {
  return memos.filter((m) => {
    const d = new Date(m.createdAt);
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  });
}

export function CalendarView({
  memos,
  onEdit,
  onDelete,
  onSetReminder,
  onTogglePin,
  onAddTag,
  onRemoveTag,
}: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const dayMemos = useMemo(
    () =>
      selectedDay ? getMemosForDate(memos, year, month, selectedDay) : [],
    [memos, year, month, selectedDay]
  );

  const prevMonth = () => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11); } else setMonth((m) => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0); } else setMonth((m) => m + 1);
    setSelectedDay(null);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d: number) =>
    year === today.getFullYear() && month === today.getMonth() && d === today.getDate();

  return (
    <div className="calendar-view">
      <div className="calendar-nav">
        <button className="calendar-nav-btn" onClick={prevMonth}>‹</button>
        <span className="calendar-nav-title">{year}年{month + 1}月</span>
        <button className="calendar-nav-btn" onClick={nextMonth}>›</button>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="calendar-weekday">{w}</div>
        ))}
        {cells.map((d, i) =>
          d === null ? (
            <div key={`e${i}`} className="calendar-cell empty" />
          ) : (
            <button
              key={d}
              className={`calendar-cell ${isToday(d) ? "today" : ""} ${d === selectedDay ? "selected" : ""} ${getMemosForDate(memos, year, month, d).length > 0 ? "has-memos" : ""}`}
              onClick={() => setSelectedDay(d === selectedDay ? null : d)}
            >
              <span className="calendar-day-num">{d}</span>
              {getMemosForDate(memos, year, month, d).length > 0 && (
                <span className="calendar-dot" />
              )}
            </button>
          )
        )}
      </div>

      {selectedDay !== null && (
        <div className="calendar-day-memos">
          <h4 className="calendar-day-title">{month + 1}月{selectedDay}日のメモ</h4>
          {dayMemos.length === 0 ? (
            <p className="calendar-day-empty">メモはありません</p>
          ) : (
            <div className="memo-list">
              {dayMemos.map((memo) => (
                <MemoCard
                  key={memo.id}
                  memo={memo}
                  onUpdate={(id, text) => onEdit(id, text)}
                  onDelete={onDelete}
                  onSetReminder={onSetReminder}
                  onTogglePin={onTogglePin}
                  onAddTag={onAddTag}
                  onRemoveTag={onRemoveTag}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
