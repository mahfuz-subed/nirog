"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  sendChatMessage,
  type AiChatResult,
  type AiSpecialist,
} from "@/api/ai";
import { useSession } from "@/api/session";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AmbientSurface } from "@/components/ambient-surface";

const DISCLAIMER =
  "AI guidance is for informational purposes only and is not a medical diagnosis or a substitute for professional medical advice. If symptoms are severe or worsening, seek immediate in-person care or contact emergency services.";

const departmentLabels: Record<string, string> = {
  cardiology: "Cardiology",
  neurology: "Neurology",
  pediatrics: "Pediatrics",
  dermatology: "Dermatology",
  orthopedics: "Orthopedics",
  "general-medicine": "General Medicine",
};

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  suggestedDepartment?: string;
  specialists?: AiSpecialist[];
  disclaimer?: string;
}

export default function AiAssistantPage() {
  const { user, role, isPending } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages.length]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;

    const userId = Date.now();
    setMessages((current) => [...current, { id: userId, role: "user", text }]);
    setInput("");
    setIsSending(true);

    try {
      const result: AiChatResult = await sendChatMessage(text);
      setMessages((current) => [
        ...current,
        {
          id: Date.now(),
          role: "assistant",
          text: result.guidance,
          suggestedDepartment: result.suggestedDepartment,
          specialists: result.specialists,
          disclaimer: result.disclaimer,
        },
      ]);
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to get AI guidance",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen flex-col px-4 pb-6 pt-24 text-nirog-ink sm:px-6">
      <AmbientSurface />

      {isPending && (
        <p className="mx-auto text-small text-nirog-ink/60">Loading…</p>
      )}

      {!isPending && role !== "patient" && (
        <div className="mx-auto my-auto w-full max-w-md rounded-xl border border-white/70 bg-white/40 p-7 text-center shadow-sm backdrop-blur-md">
          <h1 className="font-display text-title font-semibold">
            {user
              ? "Patient accounts only"
              : "Log in to use the AI Health Assistant"}
          </h1>
          <p className="mt-2 text-small text-nirog-ink/65">
            {user
              ? "The AI Health Assistant is available to patient accounts only."
              : "Sign in with a patient account for initial triage guidance."}
          </p>
          <div className="mt-5">
            <Link
              href={
                user
                  ? `/dashboard/${role}`
                  : "/login?callbackUrl=%2Fai-assistant"
              }
              className="text-small font-medium text-nirog-primary underline underline-offset-4"
            >
              {user ? "Back to your dashboard" : "Log in"}
            </Link>
          </div>
        </div>
      )}

      {!isPending && role === "patient" && (
        <>
          <section
            ref={logRef}
            role="log"
            aria-live="polite"
            className={`mx-auto flex w-full max-w-3xl flex-col gap-3 ${
              messages.length === 0 ? "hidden" : "flex-1 overflow-y-auto pb-4"
            }`}
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`rounded-2xl border px-4 py-3 text-body whitespace-pre-wrap ${
                  message.role === "user"
                    ? "ml-auto max-w-[85%] border-white/70 bg-white/50 backdrop-blur-md"
                    : "mr-auto max-w-[95%] border-nirog-primary/15 bg-white/40 backdrop-blur-md"
                }`}
              >
                <p>{message.text}</p>

                {message.role === "assistant" && (
                  <>
                    {message.suggestedDepartment && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-small">
                        <span className="text-nirog-ink/65">
                          Suggested department:
                        </span>
                        <Badge variant="secondary">
                          {departmentLabels[message.suggestedDepartment] ??
                            message.suggestedDepartment}
                        </Badge>
                      </div>
                    )}

                    {message.specialists &&
                      message.specialists.length > 0 && (
                        <div className="mt-3 border-t border-nirog-primary/15 pt-3">
                          <p className="text-small font-medium">
                            Specialists on Nirog
                          </p>
                          <ul className="mt-2 flex flex-col gap-2 text-small">
                            {message.specialists.map((specialist) => (
                              <li key={specialist._id}>
                                <Link
                                  href={`/doctors/${specialist._id}`}
                                  className="font-medium text-nirog-primary underline underline-offset-4"
                                >
                                  {specialist.name}
                                </Link>
                                <span className="text-nirog-ink/65">
                                  {" "}
                                  · {specialist.qualification} ·{" "}
                                  {specialist.location} · ৳{specialist.fee}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {message.disclaimer && (
                      <p className="mt-3 border-t border-nirog-primary/15 pt-2 text-caption text-nirog-ink/55">
                        {message.disclaimer}
                      </p>
                    )}
                  </>
                )}
              </div>
            ))}
          </section>

          <div
            className={`mx-auto flex w-full max-w-3xl flex-col ${
              messages.length === 0 ? "my-auto" : ""
            }`}
          >
            {messages.length === 0 && (
              <div className="mb-6 text-center">
                <h1 className="font-display text-page font-semibold">
                  How can we help?
                </h1>
                <p className="mt-2 text-small text-nirog-ink/65">
                  Describe your symptoms or health question to get initial
                  guidance and find the right specialist.
                </p>
              </div>
            )}

            <form
              onSubmit={(event) => void submit(event)}
              className="flex items-end gap-2 rounded-2xl border border-white/70 bg-white/40 p-3 shadow-sm backdrop-blur-md"
            >
              <Textarea
                aria-label="Describe your symptoms"
                placeholder="Describe your symptoms…"
                maxLength={1000}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-body text-nirog-ink placeholder:text-nirog-ink/45 focus-visible:border-0 focus-visible:ring-0"
              />
              <button
                type="submit"
                disabled={isSending || input.trim() === ""}
                aria-label="Send message"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-nirog-primary text-white transition-colors hover:bg-nirog-forest disabled:opacity-40"
              >
                {isSending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUp className="size-4" aria-hidden="true" />
                )}
              </button>
            </form>

            <p className="mt-3 text-center text-caption text-nirog-ink/55">
              {DISCLAIMER}
            </p>
          </div>
        </>
      )}
    </main>
  );
}
