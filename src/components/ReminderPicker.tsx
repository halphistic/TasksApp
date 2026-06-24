import { useState } from "react";

interface Props {
  current?: number;
  onSet: (ts?: number) => void;
  onClose: () => void;
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function getDefaultDate(): Date {
  const d = new Date(Date.now() + 3600000);
  d.setMinutes(0, 0, 0);
  return d;
}

function formatTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function ReminderPicker({ current, onSet, onClose }: Props) {
  const initial = current ? new Date(current) : getDefaultDate();
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth());
  const [selectedDate, setSelectedDate] = useState(initial.getDate());
  const [time, setTime] = useState(formatTime(initial));

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const today = new Date();

  const isToday = (d: number) =>
    year === today.getFullYear() && month === today.getMonth() && d === today.getDate();

  const handlePrevMonth = () => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11); }
    else setMonth((m) => m - 1);
  };

  const handleNextMonth = () => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0); }
    else setMonth((m) => m + 1);
  };

  const setDateTime = (offsetHours: number, hour?: number, minute?: number) => {
    const d = new Date(Date.now() + offsetHours * 3600000);
    if (hour !== undefined) d.setHours(hour, minute ?? 0, 0, 0);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setSelectedDate(d.getDate());
    setTime(formatTime(d));
  };

  const handleSave = () => {
    const [h, m] = time.split(":").map(Number);
    const d = new Date(year, month, selectedDate, h, m);
    if (isNaN(d.getTime())) return;
    onSet(d.getTime());
    onClose();
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="reminder-overlay" onClick={onClose}>
      <div className="reminder-modal" onClick={(e) => e.stopPropagation()}>
        <div className="reminder-header">
          <h3 className="reminder-title">リマインダー</h3>
          <button className="reminder-close" onClick={onClose}>✕</button>
        </div>

        <div className="reminder-presets">
          <button className="reminder-preset-btn" onClick={() => setDateTime(1)}>1時間後</button>
          <button className="reminder-preset-btn" onClick={() => setDateTime(3)}>3時間後</button>
          <button className="reminder-preset-btn" onClick={() => setDateTime(0, 21, 0)}>今夜21時</button>
          <button className="reminder-preset-btn" onClick={() => setDateTime(24, 9, 0)}>明日朝9時</button>
          <button className="reminder-preset-btn" onClick={() => setDateTime(24 * 7)}>1週間後</button>
        </div>

        <div className="reminder-calendar">
          <div className="reminder-calendar-header">
            <button className="reminder-cal-nav" onClick={handlePrevMonth} aria-label="前の月">‹</button>
            <span className="reminder-cal-month">{year}年{month + 1}月</span>
            <button className="reminder-cal-nav" onClick={handleNextMonth} aria-label="次の月">›</button>
          </div>
          <div className="reminder-weekdays">
            {WEEKDAYS.map((w) => <span key={w} className="reminder-weekday">{w}</span>)}
          </div>
          <div className="reminder-days">
            {cells.map((d, i) =>
              d === null ? (
                <span key={`e${i}`} className="reminder-day" />
              ) : (
                <button
                  key={d}
                  className={`reminder-day ${d === selectedDate ? "selected" : ""} ${isToday(d) ? "today" : ""}`}
                  onClick={() => setSelectedDate(d)}
                >
                  {d}
                </button>
              )
            )}
          </div>
        </div>

        <div className="reminder-time-row">
          <span className="reminder-time-label">時刻</span>
          <input
            type="time"
            className="reminder-time-input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <div className="reminder-actions">
          {current && (
            <button className="reminder-btn danger" onClick={() => { onSet(undefined); onClose(); }}>
              解除
            </button>
          )}
          <button className="reminder-btn primary" onClick={handleSave}>
            設定
          </button>
        </div>
      </div>
    </div>
  );
}
