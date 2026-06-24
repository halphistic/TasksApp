import type { AIConfig, AIResult, ChatMessage } from "../types/ai";

const CONFIG_KEY = "satto-memo-ai-config";

const SYSTEM_PROMPT = `あなたはメモアプリ「さっとメモ」のAIアシスタントです。
ユーザーの発言からメモを作成し、リマインダーが必要な場合は日時を抽出してください。

出力は必ず以下のJSON形式にしてください:
{
  "memo": "メモの内容",
  "reminder": "ISO8601形式の日時（リマインダーがない場合はnull）"
}

例:
- 「牛乳を買う」→ {"memo": "牛乳を買う", "reminder": null}
- 「明日の午後3時に会議」→ {"memo": "明日の午後3時に会議", "reminder": "2026-06-23T15:00:00"}
- 「来週の月曜日の朝9時に歯医者の予約を忘れずに」→ {"memo": "歯医者の予約", "reminder": "2026-06-29T09:00:00"}

必ず有効なJSONのみを返してください。説明は不要です。`;

export function loadAIConfig(): AIConfig | null {
  try {
    const data = localStorage.getItem(CONFIG_KEY);
    return data ? (JSON.parse(data) as AIConfig) : null;
  } catch {
    return null;
  }
}

export function saveAIConfig(config: AIConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearAIConfig() {
  localStorage.removeItem(CONFIG_KEY);
}

export async function processWithAI(
  userText: string,
  config: AIConfig,
  history: ChatMessage[] = []
): Promise<AIResult> {
  if (!config.apiKey) {
    throw new Error("APIキーが設定されていません");
  }

  const endpoint = config.endpoint.replace(/\/+$/, "");
  const url = `${endpoint}/chat/completions`;

  const messages: ChatMessage[] = [
    { role: "assistant", content: SYSTEM_PROMPT },
    ...history.slice(-6),
    { role: "user", content: userText },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model || "gpt-4o-mini",
      messages,
      temperature: 0.1,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`AI API エラー (${res.status}): ${body}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || "";

  try {
    const trimmed = content.replace(/```json\s*/i, "").replace(/```\s*$/, "").trim();
    return JSON.parse(trimmed) as AIResult;
  } catch {
    return { memo: content, reminder: undefined };
  }
}
