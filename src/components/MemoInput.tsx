import { useRef, useEffect, useState, type KeyboardEvent } from "react";
import { VoiceButton } from "./VoiceButton";

interface Props {
  onAdd: (text: string, reminder?: number) => void;
  onOpenAI: () => void;
}

export function MemoInput({ onAdd, onOpenAI }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const submit = () => {
    if (value.trim()) {
      onAdd(value);
      setValue("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleVoiceResult = (text: string) => {
    setValue(text);
    textareaRef.current?.focus();
  };

  return (
    <div className="memo-input-area">
      <div className="memo-input-wrapper">
        <textarea
          ref={textareaRef}
          className="memo-input"
          placeholder="今考えていることを書いてください…"
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <div className="memo-actions">
        <div className="memo-actions-left">
          <VoiceButton onResult={handleVoiceResult} />
          <button className="action-btn ai-btn" onClick={onOpenAI} title="スマート入力">
            ✨ スマート
          </button>
        </div>
        <button
          className="memo-submit-btn"
          onClick={submit}
          disabled={!value.trim()}
        >
          メモする
        </button>
      </div>
    </div>
  );
}
