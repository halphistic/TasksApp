import { useVoiceInput } from "../hooks/useVoiceInput";

interface Props {
  onResult: (text: string) => void;
}

export function VoiceButton({ onResult }: Props) {
  const { listening, error, start, stop, supported } = useVoiceInput();

  const toggle = () => {
    if (listening) {
      stop();
    } else {
      start((text) => onResult(text));
    }
  };

  if (!supported) return null;

  return (
    <div className="voice-button-wrapper">
      <button
        className={`voice-btn ${listening ? "listening" : ""}`}
        onClick={toggle}
        title={listening ? "録音を停止" : "音声でメモ"}
      >
        {listening ? "■" : "🎤"}
      </button>
      {error && <span className="voice-error">{error}</span>}
    </div>
  );
}
