import { useState } from "react";
import { useAI } from "../hooks/useAI";
import { useVoiceInput } from "../hooks/useVoiceInput";
import { loadAIConfig } from "../services/ai";
import { isSpeechSupported } from "../services/speech";
import type { AIResult } from "../types/ai";

interface Props {
  onMemoCreated: (text: string, reminder?: number) => void;
  onClose: () => void;
  onOpenSettings: () => void;
}

function parseReminder(reminderStr?: string): number | undefined {
  if (!reminderStr) return undefined;
  const ts = Date.parse(reminderStr);
  return isNaN(ts) ? undefined : ts;
}

export function AIPanel({ onMemoCreated, onClose, onOpenSettings }: Props) {
  const { processing, error, process } = useAI();
  const voice = useVoiceInput();
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const hasConfig = !!loadAIConfig();

  const handleSubmit = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const aiResult: AIResult | null = await process(trimmed);
    if (!aiResult) return;

    const reminder = parseReminder(aiResult.reminder);
    onMemoCreated(aiResult.memo, reminder);
    setInput("");

    const parts = ["✅ メモを作成しました"];
    if (reminder) {
      const time = new Date(reminder).toLocaleString("ja-JP", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      parts.push(`🔔 ${time} にリマインダー設定`);
    }
    setMessage(parts.join("\n"));
    setTimeout(() => setMessage(null), 4000);
  };

  const handleVoiceResult = (text: string) => {
    setInput(text);
    handleSubmit(text);
  };

  if (!hasConfig) {
    return (
      <div className="ai-panel ai-panel-unset">
        <div className="ai-panel-header">
          <h3>✨ スマート入力</h3>
          <button className="ai-close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="ai-panel-body">
          <div className="ai-unset-icon">💡</div>
          <p className="ai-unset-text">
            話しかけるだけでメモとリマインダーを自動で作成します。
          </p>
          <p className="ai-unset-sub">
            設定画面で連携設定をすると利用可能になります。
          </p>
          <div className="ai-unset-actions">
            <button className="tutorial-btn primary" onClick={onOpenSettings}>
              ⚙️ 設定を開く
            </button>
            <button className="tutorial-btn secondary" onClick={onClose}>
              あとで
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <h3>✨ スマート入力</h3>
        <button className="ai-close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="ai-panel-body">
        <p className="ai-hint">
          「明日の10時に歯医者をリマインドして」のように話しかけると、
          メモとリマインダーを自動で作成します。
        </p>

        <div className="ai-input-row">
          <input
            className="ai-input"
            placeholder="話しかけるか、入力してください..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(input);
              }
            }}
          />
          {isSpeechSupported() && (
            <button
              className={`ai-voice-btn ${voice.listening ? "listening" : ""}`}
              onClick={() =>
                voice.listening ? voice.stop() : voice.start(handleVoiceResult)
              }
              title="音声入力"
            >
              🎤
            </button>
          )}
        </div>

        {processing && <div className="ai-loading">処理中...</div>}
        {error && <div className="ai-error">{error}</div>}
        {message && <div className="ai-success">{message}</div>}
      </div>
    </div>
  );
}
