export type SpeechRecognitionStatus = "idle" | "listening" | "processing";

export type SpeechRecognitionErrorCode =
  | "not-supported"
  | "permission-denied"
  | "no-speech"
  | "recognition-failed"
  | "aborted";

export interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

export interface SpeechRecognitionCallbacks {
  onResult?: (result: SpeechRecognitionResult) => void;
  onError?: (code: SpeechRecognitionErrorCode, message: string) => void;
  onStatusChange?: (status: SpeechRecognitionStatus) => void;
}

export interface SpeechRecognitionProvider {
  isSupported(): boolean;
  start(callbacks: SpeechRecognitionCallbacks): void;
  stop(): void;
  abort(): void;
}
