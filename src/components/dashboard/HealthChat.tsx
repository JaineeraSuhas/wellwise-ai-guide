import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { toast } from "sonner";

interface Message {
  role: string;
  content: string;
  created_at: string;
}

const HealthChat = ({ userId }: { userId: string }) => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const autoSendTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentTranscriptRef = useRef("");

  useEffect(() => {
    loadMessages();
  }, [userId]);

  // The recogniser is created once; its handlers read the latest values through these refs.
  const continuousRef = useRef(false);
  const speakingRef = useRef(false);
  const sendRef = useRef<(text: string) => void>(() => {});
  continuousRef.current = continuousMode;
  sendRef.current = (text) => void sendMessageFromVoice(text);

  const startListening = () => {
    try {
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch {
      // already listening
    }
  };

  useEffect(() => {
    synthRef.current = window.speechSynthesis ?? null;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += transcript + " ";
        else interim += transcript;
      }
      currentTranscriptRef.current += final;
      setInput((currentTranscriptRef.current + interim).trim());

      // In continuous mode, send after 1.5 seconds of silence.
      if (autoSendTimeoutRef.current) clearTimeout(autoSendTimeoutRef.current);
      if (continuousRef.current) {
        autoSendTimeoutRef.current = setTimeout(() => {
          const text = currentTranscriptRef.current.trim();
          currentTranscriptRef.current = "";
          if (text) {
            setInput("");
            sendRef.current(text);
          }
        }, 1500);
      }
    };
    recognition.onerror = (event: any) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      continuousRef.current = false;
      setContinuousMode(false);
      toast.error(t("voiceRecognitionError"));
    };
    recognition.onend = () => {
      if (continuousRef.current && !speakingRef.current) startListening();
      else setIsRecording(false);
    };
    recognitionRef.current = recognition;

    return () => {
      recognition.onend = null;
      recognition.abort();
      synthRef.current?.cancel();
      if (autoSendTimeoutRef.current) clearTimeout(autoSendTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (recognitionRef.current) recognitionRef.current.lang = i18n.language;
  }, [i18n.language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      toast.error("Failed to load messages");
      return;
    }

    setMessages(data || []);
  };

  const sendMessageFromVoice = async (message: string) => {
    await sendMessageInternal(message, true);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    await sendMessageInternal(input.trim(), false);
  };

  const sendMessageInternal = async (userMessage: string, fromVoice: boolean) => {
    if (!userMessage) return;

    if (!fromVoice) {
      setInput("");
    }
    setLoading(true);

    // Save user message
    const { error: saveError } = await supabase
      .from("chat_messages")
      .insert({
        user_id: userId,
        role: "user",
        content: userMessage,
      });

    if (saveError) {
      toast.error("Failed to save message");
      setLoading(false);
      return;
    }

    // Add to UI
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage, created_at: new Date().toISOString() },
    ]);

    try {
      // Call AI edge function
      const { data, error } = await supabase.functions.invoke("health-chat", {
        body: { message: userMessage, language: i18n.language },
      });

      if (error) throw error;

      const assistantMessage = data.response;

      // Save assistant message
      await supabase.from("chat_messages").insert({
        user_id: userId,
        role: "assistant",
        content: assistantMessage,
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: assistantMessage, created_at: new Date().toISOString() },
      ]);
      
      // Speak the response in continuous mode
      if (continuousRef.current) {
        speakText(assistantMessage);
      }
    } catch (error: any) {
      toast.error("Failed to get AI response");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setContinuousMode(false);
      currentTranscriptRef.current = '';
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
    } else {
      try {
        currentTranscriptRef.current = '';
        setInput('');
        recognitionRef.current.start();
        setIsRecording(true);
        toast.success('Listening...');
      } catch (error) {
        toast.error('Failed to start voice recognition');
      }
    }
  };

  const toggleContinuousMode = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported');
      return;
    }

    const newMode = !continuousMode;
    setContinuousMode(newMode);

    if (newMode) {
      // Start continuous listening
      try {
        currentTranscriptRef.current = '';
        setInput('');
        recognitionRef.current.start();
        setIsRecording(true);
        toast.success('Continuous conversation mode activated');
      } catch (error) {
        toast.error('Failed to start continuous mode');
        setContinuousMode(false);
      }
    } else {
      // Stop continuous listening
      if (isRecording) {
        recognitionRef.current.stop();
        setIsRecording(false);
      }
      currentTranscriptRef.current = '';
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
      toast.info('Continuous mode deactivated');
    }
  };

  const speakText = (text: string) => {
    if (!synthRef.current) {
      toast.error('Speech synthesis not supported');
      return;
    }
    
    // Cancel any ongoing speech
    synthRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ""));
    utterance.lang = i18n.language;
    // Stop the microphone while the reply is read aloud, so it does not hear itself.
    speakingRef.current = true;
    recognitionRef.current?.abort();
    const finished = () => {
      speakingRef.current = false;
      setIsSpeaking(false);
      if (continuousRef.current) startListening();
    };
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = finished;
    utterance.onerror = finished;

    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <Card className="flex flex-col h-[600px]">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            <p>{t('typeMessage')}</p>
          </div>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl px-4 py-3">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border p-4">
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !continuousMode && sendMessage()}
              placeholder={continuousMode ? t('listeningContinuously') : t('typeMessage')}
              disabled={loading || continuousMode}
              className="flex-1"
            />
            <Button onClick={sendMessage} disabled={loading || !input.trim() || continuousMode}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
            <Button
              onClick={toggleRecording}
              variant={isRecording && !continuousMode ? "destructive" : "outline"}
              disabled={loading || continuousMode}
              size="icon"
            >
              {isRecording && !continuousMode ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          </div>
          
          <Button
            onClick={toggleContinuousMode}
            variant={continuousMode ? "default" : "secondary"}
            className="w-full"
            disabled={loading}
          >
            {continuousMode ? (
              <>
                <MicOff className="h-4 w-4 mr-2" />
                {t('stopContinuousMode')}
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 mr-2" />
                {t('startContinuousMode')}
              </>
            )}
          </Button>
        </div>
        
        {isSpeaking && (
          <div className="flex items-center justify-between mt-2 p-2 bg-secondary rounded-lg">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 animate-pulse" />
              <span className="text-sm">{t('speaking')}</span>
            </div>
            <Button onClick={stopSpeaking} variant="ghost" size="sm">
              {t('stop')}
            </Button>
          </div>
        )}
        
        {continuousMode && (
          <div className="flex items-center justify-center mt-2 p-2 bg-primary/10 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm font-medium">{t('continuousModeActive')}</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default HealthChat;
