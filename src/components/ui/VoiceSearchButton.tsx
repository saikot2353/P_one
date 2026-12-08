import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { toast } from "sonner";

interface VoiceSearchButtonProps {
  onTranscript: (cleanedQuery: string, isFinal: boolean) => void;
  className?: string;
}

/**
 * Strips common voice command prefixes and punctuation to extract the target form/menu name.
 */
export function cleanVoiceQuery(raw: string): string {
  return raw
    .trim()
    .replace(
      /^(please\s+)?(open|go\s+to|navigate\s+to|search\s+for|search|show\s+me|show|find)\s+/i,
      ""
    )
    .replace(/[.!?]+$/g, "")
    .trim();
}

/**
 * Scores and returns the best matching menu/form item for a spoken query.
 */
export function findBestVoiceMatch<
  T extends {
    label: string;
    parent?: string;
    description?: string;
    comingSoon?: boolean;
  },
>(query: string, items: T[]): T | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;

  const activeItems = items.filter((it) => !it.comingSoon);
  const pool = activeItems.length > 0 ? activeItems : items;

  const exact = pool.find((it) => it.label.toLowerCase() === q);
  if (exact) return exact;

  const startsWith = pool.find((it) => it.label.toLowerCase().startsWith(q));
  if (startsWith) return startsWith;

  const labelIncludes = pool.find((it) => it.label.toLowerCase().includes(q));
  if (labelIncludes) return labelIncludes;

  // Token-based match (handles partial or reordered words in speech)
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  if (tokens.length > 0) {
    let best: T | null = null;
    let bestScore = 0;

    for (const it of pool) {
      const haystack = `${it.label} ${it.parent || ""} ${it.description || ""}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (it.label.toLowerCase().includes(tok)) score += 2;
        else if (haystack.includes(tok)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = it;
      }
    }
    if (best && bestScore >= Math.max(2, tokens.length)) {
      return best;
    }
  }

  return null;
}

export function VoiceSearchButton({
  onTranscript,
  className = "",
}: VoiceSearchButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    if (typeof window === "undefined") return;
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      toast.error(
        "Voice command is not supported in this browser. Please use Chrome or Edge."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info("Listening... Speak a form or menu name.");
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        let isFinal = false;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            isFinal = true;
          }
        }
        const cleaned = cleanVoiceQuery(transcript);
        if (cleaned) {
          onTranscriptRef.current(cleaned, isFinal);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event?.error === "not-allowed") {
          toast.error("Microphone permission denied. Please allow mic access.");
        } else if (event?.error !== "aborted" && event?.error !== "no-speech") {
          toast.error(`Voice recognition error: ${event?.error || "unknown"}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      toast.error("Could not start voice recognition.");
    }
  };

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={toggleListening}
      title={isListening ? "Stop voice search" : "Voice search & open form"}
      aria-label={isListening ? "Stop voice search" : "Voice search"}
      className={`size-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
        isListening
          ? "bg-rose-500 text-white animate-pulse shadow-sm ring-2 ring-rose-500/30"
          : "text-slate-400 hover:text-primary hover:bg-white dark:hover:bg-slate-800"
      } ${className}`}
    >
      {isListening ? (
        <MicOff className="size-3.5" />
      ) : (
        <Mic className="size-3.5" />
      )}
    </button>
  );
}
