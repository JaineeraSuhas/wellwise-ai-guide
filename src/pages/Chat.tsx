import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mic, Send, Square, Volume2 } from "lucide-react";
import Page from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { SPEECH, useLanguage } from "@/lib/i18n";

interface Source { topic: string; section: string; text: string; url: string }
interface Turn { role: "user" | "assistant"; text: string; spoken?: string; urgent?: string | null; sources?: Source[] }

const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const Chat = () => {
  const [params] = useSearchParams();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState(params.get("q") ?? "");
  const [busy, setBusy] = useState(false);
  const [waking, setWaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const { language } = useLanguage();
  const [ai, setAi] = useState(true);
  const recognition = useRef<any>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<{ ai: boolean }>("/api/health").then((d) => setAi(d.ai)).catch(() => undefined);
  }, []);
  useEffect(() => () => {
    recognition.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns]);

  const ask = async (question: string, byVoice = false) => {
    const asked = question.trim();
    if (!asked || busy) return;
    // never ignore a message silently: greetings and very short texts get a reply here
    const greeting = /^(hi+|hii+|hello+|hey+|namaste|namaskara)[\s!.?]*$/i.test(asked);
    if (greeting || asked.length < 3) {
      const reply = greeting ? "Hello! Ask me a health question, for example: What are the symptoms of dengue?" : "Please type a full question.";
      setTurns((all) => [...all, { role: "user", text: asked }, { role: "assistant", text: reply }]);
      setInput("");
      return;
    }
    const history = turns.map((t) => ({ role: t.role, text: t.text }));
    setTurns((all) => [...all, { role: "user", text: question }]);
    setInput("");
    setError("");
    setBusy(true);
    const slow = setTimeout(() => setWaking(true), 6000);
    try {
      const data = await api<{ urgent: string | null; answer: string | null; sources: Source[] }>("/api/ask", { question, history, language });
      const fallback = data.sources.length
        ? (ai ? "The AI is busy right now, so here is what the WHO fact sheets say:" : "Here is what the WHO fact sheets say:")
        : "I found no matching fact sheet. Please try again or ask a health professional.";
      const text = data.answer ?? fallback;
      const spoken = data.answer ?? data.sources[0]?.text ?? text;
      // sources are listed only when the answer actually cites them
      const sources = data.answer && !/\[\d/.test(data.answer) ? [] : data.sources;
      if (byVoice) speak(spoken);
      setTurns((all) => [...all, { role: "assistant", text, spoken, urgent: data.urgent, sources }]);
    } catch (e) {
      setError((e as Error).message);
      setInput(asked);
    } finally {
      clearTimeout(slow);
      setWaking(false);
      setBusy(false);
    }
  };

  const listen = () => {
    if (listening) return recognition.current?.stop();
    window.speechSynthesis?.cancel();
    const r = new Recognition();
    r.lang = SPEECH[language];
    r.onresult = (event: any) => {
      const heard = event.results[0][0].transcript;
      setInput(heard);
      ask(heard, true);
    };
    r.onerror = () => setError("Voice input did not work. Check microphone permission.");
    r.onend = () => setListening(false);
    recognition.current = r;
    r.start();
    setListening(true);
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*#_[\]]/g, ""));
    // without a Gemini answer the text is the English fact sheet
    utterance.lang = ai ? SPEECH[language] : SPEECH.en;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Page title="Ask a health question" intro="Answers come with WHO fact sheets you can check.">
      <Card className="p-4 space-y-4">
        {!ai && language !== "en" && (
          <p className="text-sm text-destructive">Hindi and Kannada need the AI service, which is not set up. Please ask in English.</p>
        )}
        <div aria-live="polite" className="space-y-3 max-h-[55vh] overflow-y-auto">
          {turns.length === 0 && <p className="text-muted-foreground">Try: How much salt should I eat in a day?</p>}
          {turns.map((turn, i) => (
            <div key={i} className={turn.role === "user" ? "ml-auto w-fit max-w-[85%] rounded-2xl bg-primary px-4 py-2 text-primary-foreground" : "space-y-2"}>
              {turn.urgent && <p className="font-bold text-destructive">{turn.urgent}</p>}
              <p className="whitespace-pre-wrap" data-no-translate={turn.role === "user" || turn.text === turn.spoken ? true : undefined}>{turn.text}</p>
              {turn.sources?.map((s, n) => (
                <details key={n} className="rounded-lg border border-border p-2 text-sm">
                  <summary className="cursor-pointer">
                    <span>[{n + 1}] </span><span>{s.topic}</span>
                    {language === "en" && <span data-no-translate>: {s.section}</span>}
                  </summary>
                  {language === "en" && <p className="mt-2 text-muted-foreground">{s.text}</p>}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">Read on who.int</a>
                </details>
              ))}
              {turn.role === "assistant" && window.speechSynthesis && (
                <button type="button" onClick={() => speak(turn.spoken ?? turn.text)} className="flex items-center gap-1 text-sm text-primary">
                  <Volume2 className="h-4 w-4" /> Read aloud
                </button>
              )}
            </div>
          ))}
          {busy && <p className="text-muted-foreground">{waking ? "Waking the free server. This can take up to a minute…" : "Searching…"}</p>}
          <div ref={end} />
        </div>
        {error && (
          <div className="text-destructive">
            <p>{error}</p>
            <p>Press send to try again.</p>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} aria-label="Health question" placeholder="Type your question" />
          {Recognition && (
            <Button type="button" variant="outline" size="icon" onClick={listen} aria-label={listening ? "Stop listening" : "Speak"}>
              {listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          )}
          <Button type="submit" size="icon" disabled={busy} aria-label="Send"><Send className="h-4 w-4" /></Button>
        </form>
      </Card>
    </Page>
  );
};

export default Chat;
