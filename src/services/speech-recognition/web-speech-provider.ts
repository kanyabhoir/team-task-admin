import type {
  SpeechRecognitionCallbacks,
  SpeechRecognitionErrorCode,
  SpeechRecognitionProvider,
  SpeechRecognitionStatus,
} from "./types";

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResultItem;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  }
}

function getSpeechRecognitionConstructor():
  | (new () => BrowserSpeechRecognition)
  | undefined {
  if (typeof window === "undefined") return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

function mapErrorCode(error: string): SpeechRecognitionErrorCode {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "permission-denied";
    case "no-speech":
      return "no-speech";
    case "aborted":
      return "aborted";
    default:
      return "recognition-failed";
  }
}

export function getSpeechRecognitionErrorMessage(
  code: SpeechRecognitionErrorCode
): string {
  switch (code) {
    case "not-supported":
      return "Speech recognition is not supported in this browser.";
    case "permission-denied":
      return "Microphone permission was denied. Allow access to use voice input.";
    case "no-speech":
      return "No speech was detected. Try speaking again.";
    case "aborted":
      return "Voice input was stopped.";
    case "recognition-failed":
      return "Speech recognition failed. Please try again.";
  }
}

export class WebSpeechRecognitionProvider implements SpeechRecognitionProvider {
  private recognition: BrowserSpeechRecognition | null = null;
  private callbacks: SpeechRecognitionCallbacks = {};
  private finalTranscripts: string[] = [];
  private stoppedByUser = false;

  isSupported(): boolean {
    return getSpeechRecognitionConstructor() !== undefined;
  }

  start(callbacks: SpeechRecognitionCallbacks): void {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      callbacks.onError?.(
        "not-supported",
        getSpeechRecognitionErrorMessage("not-supported")
      );
      return;
    }

    this.callbacks = callbacks;
    this.finalTranscripts = [];
    this.stoppedByUser = false;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      this.setStatus("listening");
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript?.trim();
        if (!transcript) continue;

        if (result.isFinal) {
          this.finalTranscripts.push(transcript);
        } else {
          interim = transcript;
        }
      }

      const combined = [...this.finalTranscripts, interim]
        .filter(Boolean)
        .join(" ");

      this.callbacks.onResult?.({
        transcript: combined,
        isFinal: false,
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const code = mapErrorCode(event.error);
      if (code === "aborted") return;
      this.callbacks.onError?.(
        code,
        getSpeechRecognitionErrorMessage(code)
      );
      this.cleanup();
    };

    recognition.onend = () => {
      const transcript = this.finalTranscripts.join(" ").trim();

      if (this.stoppedByUser) {
        this.setStatus("processing");
        if (transcript) {
          this.callbacks.onResult?.({ transcript, isFinal: true });
        } else {
          this.callbacks.onError?.(
            "no-speech",
            getSpeechRecognitionErrorMessage("no-speech")
          );
        }
      }

      this.cleanup();
      this.setStatus("idle");
    };

    this.recognition = recognition;
    recognition.start();
  }

  stop(): void {
    if (!this.recognition) return;
    this.stoppedByUser = true;
    this.setStatus("processing");
    this.recognition.stop();
  }

  abort(): void {
    if (!this.recognition) return;
    this.stoppedByUser = false;
    this.recognition.abort();
    this.cleanup();
    this.setStatus("idle");
  }

  private setStatus(status: SpeechRecognitionStatus): void {
    this.callbacks.onStatusChange?.(status);
  }

  private cleanup(): void {
    this.recognition = null;
  }
}
