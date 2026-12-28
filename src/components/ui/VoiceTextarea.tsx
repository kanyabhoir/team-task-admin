"use client";

import { useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { useAppData } from "@/context/AppDataContext";

interface VoiceTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
}

function appendTranscript(existing: string, transcript: string): string {
  const trimmed = transcript.trim();
  if (!trimmed) return existing;
  if (!existing.trim()) return trimmed;
  return `${existing.trimEnd()} ${trimmed}`;
}

export function VoiceTextarea({
  label,
  error,
  value,
  onChange,
  className,
  id,
  placeholder = "Type description here...",
  ...props
}: VoiceTextareaProps) {
  const { showToast } = useAppData();
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  const valueRef = useRef(value);
  valueRef.current = value;

  const { isSupported, isListening, interimTranscript, toggleListening } =
    useSpeechToText({
      onTranscript: (transcript) => {
        onChange(appendTranscript(valueRef.current, transcript));
      },
      onError: (message, code) => {
        if (code === "aborted") return;
        showToast(message, code === "no-speech" ? "info" : "error");
      },
    });

  const displayValue =
    isListening && interimTranscript
      ? appendTranscript(value, interimTranscript)
      : value;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {props.required && <span className="text-red-500"> *</span>}
        </label>
      )}
      <div className="relative">
        <textarea
          id={inputId}
          value={displayValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20",
            error &&
              "border-red-500 focus:border-red-500 focus:ring-red-500/20",
            isListening && "border-indigo-400 ring-2 ring-indigo-500/20",
            className
          )}
          rows={3}
          readOnly={isListening}
          {...props}
        />
        <button
          type="button"
          onClick={toggleListening}
          disabled={!isSupported}
          title={
            !isSupported
              ? "Speech recognition is not supported in this browser"
              : isListening
                ? "Stop recording"
                : "Start voice input"
          }
          aria-label={
            isListening ? "Stop voice recording" : "Start voice input"
          }
          aria-pressed={isListening}
          className={cn(
            "absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/30",
            isListening
              ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600",
            !isSupported && "cursor-not-allowed opacity-40"
          )}
        >
          {isListening ? (
            <span className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-60" />
              <MicOff className="relative h-4 w-4" />
            </span>
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </button>
      </div>
      {isListening && (
        <p className="flex items-center gap-2 text-xs text-indigo-600">
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-red-500" />
          Listening… Click the microphone again to stop.
        </p>
      )}
      {!isSupported && (
        <p className="text-xs text-slate-500">
          Voice input is unavailable in this browser. You can still type your
          description.
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
