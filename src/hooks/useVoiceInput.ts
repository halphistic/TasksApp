import { useState, useCallback, useRef } from "react";
import { startListening, isSpeechSupported } from "../services/speech";

export function useVoiceInput() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const start = useCallback(
    (onFinal?: (text: string) => void) => {
      if (!isSpeechSupported()) {
        setError("このブラウザは音声認識に対応していません");
        return;
      }
      setError(null);
      setListening(true);
      setTranscript("");

      stopRef.current = startListening(
        (text) => {
          setTranscript(text);
          setListening(false);
          onFinal?.(text);
        },
        (err) => {
          setError(err === "no-speech" ? "音声が検出されませんでした" : err);
          setListening(false);
        },
        () => setListening(false)
      );
    },
    []
  );

  const stop = useCallback(() => {
    stopRef.current?.();
    setListening(false);
  }, []);

  return { listening, transcript, error, start, stop, supported: isSpeechSupported() };
}
