import type { AIResult } from "../types/ai";

let pipeline: any = null;
let modelLoading = false;
let modelReady = false;
let loadPromise: Promise<void> | null = null;

type TaskType = "text-generation" | "zero-shot-classification";

export function isLocalAIAvailable(): boolean {
  return modelReady;
}

export function isLocalAILoading(): boolean {
  return modelLoading;
}

export async function loadLocalAI(task: TaskType = "text-generation"): Promise<void> {
  if (modelReady || loadPromise) return loadPromise ?? Promise.resolve();
  modelLoading = true;
  loadPromise = (async () => {
    try {
      const mod = await import("@xenova/transformers");
      if (task === "text-generation") {
        pipeline = await mod.pipeline("text2text-generation", "Xenova/LaMini-Flan-T5-783M");
      } else {
        pipeline = await mod.pipeline("zero-shot-classification", "Xenova/distilbert-base-uncased-mnli");
      }
      modelReady = true;
    } catch (e) {
      console.warn("Local AI model failed to load:", e);
      pipeline = null;
    } finally {
      modelLoading = false;
    }
  })();
  return loadPromise;
}

export async function processLocalAI(userText: string): Promise<AIResult | null> {
  if (!modelReady || !pipeline) {
    await loadLocalAI();
    if (!pipeline) return null;
  }

  const prompt = `Extract a memo and optional reminder from: "${userText}"
Output JSON: {"memo": "...", "reminder": "ISO date or null"}`;

  try {
    const result = await pipeline(prompt, {
      max_new_tokens: 64,
      temperature: 0.1,
    });
    const text = typeof result === "string" ? result : result[0]?.generated_text ?? "";
    const jsonMatch = text.match(/\{.*\}/s);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AIResult;
    }
    return { memo: userText, reminder: undefined };
  } catch {
    return { memo: userText, reminder: undefined };
  }
}

export async function suggestTagsLocalAI(
  text: string,
  candidates: string[]
): Promise<string[]> {
  if (!candidates.length) return [];
  if (!modelReady || !pipeline) {
    await loadLocalAI("zero-shot-classification");
    if (!pipeline) return [];
  }

  try {
    const result = await pipeline(text, candidates);
    const sorted = (result as any).labels
      .map((label: string, i: number) => ({ label, score: (result as any).scores[i] }))
      .filter((x: any) => x.score > 0.3)
      .sort((a: any, b: any) => b.score - a.score)
      .map((x: any) => x.label);
    return sorted.slice(0, 3);
  } catch {
    return [];
  }
}
