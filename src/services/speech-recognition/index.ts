import type { SpeechRecognitionProvider } from "./types";
import { WebSpeechRecognitionProvider } from "./web-speech-provider";

export type {
  SpeechRecognitionCallbacks,
  SpeechRecognitionErrorCode,
  SpeechRecognitionProvider,
  SpeechRecognitionResult,
  SpeechRecognitionStatus,
} from "./types";

export { WebSpeechRecognitionProvider } from "./web-speech-provider";

let defaultProvider: SpeechRecognitionProvider | null = null;

export function createSpeechRecognitionProvider(): SpeechRecognitionProvider {
  return new WebSpeechRecognitionProvider();
}

export function getSpeechRecognitionProvider(): SpeechRecognitionProvider {
  if (!defaultProvider) {
    defaultProvider = createSpeechRecognitionProvider();
  }
  return defaultProvider;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionProvider().isSupported();
}
