"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getSpeechRecognitionProvider,
  isSpeechRecognitionSupported,
  type SpeechRecognitionErrorCode,
  type SpeechRecognitionStatus,
} from "@/services/speech-recognition";

export interface UseSpeechToTextOptions {
  onTranscript?: (transcript: string) => void;
  onError?: (message: string, code: SpeechRecognitionErrorCode) => void;
}

export interface UseSpeechToTextReturn {
  isSupported: boolean;
  status: SpeechRecognitionStatus;
  isListening: boolean;
  interimTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
}

export function useSpeechToText(
  options: UseSpeechToTextOptions = {}
): UseSpeechToTextReturn {
  const [status, setStatus] = useState<SpeechRecognitionStatus>("idle");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSupported] = useState(() => isSpeechRecognitionSupported());
  const providerRef = useRef(getSpeechRecognitionProvider());
  const optionsRef = useRef(options);

  optionsRef.current = options;

  useEffect(() => {
    return () => {
      providerRef.current.abort();
    };
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      optionsRef.current.onError?.(
        "Speech recognition is not supported in this browser.",
        "not-supported"
      );
      return;
    }

    setInterimTranscript("");

    providerRef.current.start({
      onStatusChange: setStatus,
      onResult: (result) => {
        setInterimTranscript(result.transcript);
        if (result.isFinal) {
          optionsRef.current.onTranscript?.(result.transcript);
          setInterimTranscript("");
        }
      },
      onError: (code, message) => {
        setInterimTranscript("");
        optionsRef.current.onError?.(message, code);
      },
    });
  }, [isSupported]);

  const stopListening = useCallback(() => {
    providerRef.current.stop();
  }, []);

  const toggleListening = useCallback(() => {
    if (status === "listening") {
      stopListening();
    } else if (status === "idle") {
      startListening();
    }
  }, [status, startListening, stopListening]);

  return {
    isSupported,
    status,
    isListening: status === "listening",
    interimTranscript,
    startListening,
    stopListening,
    toggleListening,
  };
}
