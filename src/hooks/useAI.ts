import { useState, useCallback } from "react";
import { loadAIConfig, processWithAI } from "../services/ai";
import type { AIResult, ChatMessage } from "../types/ai";

export function useAI() {
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AIResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([]);

  const process = useCallback(async (text: string) => {
    const config = loadAIConfig();
    if (!config) {
      setError("AIアシスタントが設定されていません");
      return null;
    }

    setProcessing(true);
    setError(null);

    try {
      const res = await processWithAI(text, config, history);
      setResult(res);
      setHistory((prev) => [
        ...prev,
        { role: "user", content: text },
        { role: "assistant", content: JSON.stringify(res) },
      ]);
      return res;
    } catch (err: any) {
      const msg = err?.message || "AI処理中にエラーが発生しました";
      setError(msg);
      return null;
    } finally {
      setProcessing(false);
    }
  }, [history]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setHistory([]);
  }, []);

  return { processing, result, error, history, process, reset };
}
