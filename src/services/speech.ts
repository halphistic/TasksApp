const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

let recognition: any = null;

export function isSpeechSupported(): boolean {
  return !!SpeechRecognition;
}

export function startListening(
  onResult: (text: string) => void,
  onError: (err: string) => void,
  onEnd?: () => void
): () => void {
  if (!SpeechRecognition) {
    onError("このブラウザは音声認識に対応していません");
    return () => {};
  }

  recognition = new SpeechRecognition();
  recognition.lang = "ja-JP";
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event: any) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        onResult(transcript);
      }
    }
  };

  recognition.onerror = (event: any) => {
    onError(event.error);
  };

  recognition.onend = () => {
    onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    onError("マイクの起動に失敗しました");
  }

  return () => {
    try {
      recognition?.stop();
    } catch {}
  };
}

export function speakText(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
}
