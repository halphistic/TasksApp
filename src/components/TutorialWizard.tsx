import { useState, useEffect, useCallback } from "react";
import { isSpeechSupported } from "../services/speech";

const TUTORIAL_KEY = "satto-memo-tutorial";

interface TutorialData {
  done: boolean;
  micGranted: boolean;
  notificationGranted: boolean;
}

function loadTutorial(): TutorialData {
  try {
    const data = localStorage.getItem(TUTORIAL_KEY);
    return data
      ? (JSON.parse(data) as TutorialData)
      : { done: false, micGranted: false, notificationGranted: false };
  } catch {
    return { done: false, micGranted: false, notificationGranted: false };
  }
}

function saveTutorial(data: TutorialData) {
  localStorage.setItem(TUTORIAL_KEY, JSON.stringify(data));
}

interface Props {
  onComplete: () => void;
}

const STEPS = [
  {
    title: "さっとメモへようこそ",
    desc: "声やスマート入力を使うだけで、即座にメモを残せます。\n「やらなきゃ」と思ったその瞬間に、さっとメモ。",
    icon: "👋",
  },
  {
    title: "音声入力の設定",
    desc: "話しかけるだけでメモが作れます。\nマイクの使用を許可してください。",
    icon: "🎤",
  },
  {
    title: "通知の設定",
    desc: "設定したリマインダーをデスクトップ通知でお知らせします。\n通知を許可してください。",
    icon: "🔔",
  },
  {
    title: "準備完了！",
    desc: "これでセットアップは完了です。\nさっそく話しかけてみましょう！",
    icon: "🎉",
  },
];

export function TutorialWizard({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [tutorial, setTutorial] = useState<TutorialData>(loadTutorial);

  useEffect(() => {
    if (tutorial.done) {
      onComplete();
    }
  }, [tutorial.done, onComplete]);

  const updateTutorial = useCallback((patch: Partial<TutorialData>) => {
    setTutorial((prev) => {
      const next = { ...prev, ...patch };
      saveTutorial(next);
      return next;
    });
  }, []);

  const handleMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      updateTutorial({ micGranted: true });
      return true;
    } catch {
      return false;
    }
  };

  const handleNotification = async () => {
    if (!("Notification" in window)) return false;
    const result = await Notification.requestPermission();
    const granted = result === "granted";
    updateTutorial({ notificationGranted: granted });
    return granted;
  };

  const canNext = () => {
    if (step === 1) return tutorial.micGranted || !isSpeechSupported();
    return true;
  };

  const handleNext = async () => {
    if (step === 1) await handleMic();
    if (step === 2) await handleNotification();

    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      updateTutorial({ done: true });
      onComplete();
    }
  };

  if (tutorial.done) return null;

  const s = STEPS[step];

  return (
    <div className="tutorial-overlay">
      <div className="tutorial-card">
        <div className="tutorial-steps">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`tutorial-dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
            />
          ))}
        </div>

        <div className="tutorial-icon">{s.icon}</div>
        <h2 className="tutorial-title">{s.title}</h2>
        <p className="tutorial-desc">{s.desc}</p>

        {step === 1 && isSpeechSupported() && (
          <div className="tutorial-action">
            {tutorial.micGranted ? (
              <span className="tutorial-ok">✅ マイク許可済み</span>
            ) : (
              <button className="tutorial-btn primary" onClick={handleMic}>
                マイクを許可する
              </button>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="tutorial-action">
            {tutorial.notificationGranted ? (
              <span className="tutorial-ok">✅ 通知許可済み</span>
            ) : (
              <button className="tutorial-btn primary" onClick={handleNotification}>
                通知を許可する
              </button>
            )}
          </div>
        )}

        <div className="tutorial-nav">
          {step > 0 && (
            <button className="tutorial-btn secondary" onClick={() => setStep((s) => s - 1)}>
              戻る
            </button>
          )}
          <button
            className="tutorial-btn primary"
            onClick={handleNext}
            disabled={!canNext()}
          >
            {step < STEPS.length - 1 ? (step === 1 || step === 2 ? "スキップ" : "次へ") : "はじめる"}
          </button>
        </div>
      </div>
    </div>
  );
}
