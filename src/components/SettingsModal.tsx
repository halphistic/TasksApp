import { useState } from "react";
import { loadAIConfig, saveAIConfig, clearAIConfig } from "../services/ai";
import type { AIConfig } from "../types/ai";

interface Props {
  onClose: () => void;
}

export function SettingsModal({ onClose }: Props) {
  const existing = loadAIConfig();
  const [config, setConfig] = useState<AIConfig>(
    existing ?? { endpoint: "https://api.openai.com/v1", model: "gpt-4o-mini", apiKey: "" }
  );
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleTest = async () => {
    if (!config.apiKey) {
      setTestResult("APIキーを入力してください");
      return;
    }
    setTestResult("接続テスト中...");
    try {
      const res = await fetch(
        config.endpoint.replace(/\/+$/, "") + "/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model || "gpt-4o-mini",
            messages: [{ role: "user", content: "Hello" }],
            max_tokens: 5,
          }),
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTestResult("✅ 接続成功！");
    } catch (e: any) {
      setTestResult(`❌ エラー: ${e?.message || "接続失敗"}`);
    }
  };

  const handleSave = () => {
    if (config.apiKey) {
      saveAIConfig(config);
    } else {
      clearAIConfig();
    }
    onClose();
  };

  const hasConfig = !!loadAIConfig();

  return (
    <div className="reminder-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h3 className="settings-modal-title">設定</h3>
          <button className="ai-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-section">
          <h4 className="settings-section-title">スマート連携（オプション）</h4>
          <p className="settings-desc">
            話しかけるだけでメモとリマインダーを自動生成できるようになります。
            キーをお持ちでない場合は空欄のままで構いません。
          </p>

          <label className="settings-field">
            <span>API Endpoint</span>
            <input
              value={config.endpoint}
              onChange={(e) => setConfig((c) => ({ ...c, endpoint: e.target.value }))}
            />
          </label>

          <label className="settings-field">
            <span>Model</span>
            <input
              value={config.model}
              onChange={(e) => setConfig((c) => ({ ...c, model: e.target.value }))}
            />
          </label>

          <label className="settings-field">
            <span>API Key</span>
            <input
              type="password"
              placeholder="sk-..."
              value={config.apiKey}
              onChange={(e) => setConfig((c) => ({ ...c, apiKey: e.target.value }))}
            />
          </label>

          <div className="settings-actions">
            <button className="settings-btn secondary" onClick={handleTest}>
              接続テスト
            </button>
            {hasConfig && (
              <button
                className="settings-btn danger"
                onClick={() => {
                  clearAIConfig();
                  setConfig({ endpoint: config.endpoint, model: config.model, apiKey: "" });
                  setTestResult(null);
                }}
              >
                設定をクリア
              </button>
            )}
          </div>

          {testResult && <p className="settings-test-result">{testResult}</p>}
        </div>

        <div className="settings-modal-footer">
          <button className="tutorial-btn primary" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
