"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  sendChatMessage,
  type AiChatResult,
  type AiSpecialist,
} from "@/api/ai";
import { useSession } from "@/api/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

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
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Nirog AI Health Assistant
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Describe your symptoms or health question for initial triage guidance, a
        suggested department, and verified specialists you can book.
      </p>

      <div
        role="note"
        className="mt-6 rounded-lg border border-nirog-mint bg-nirog-bg p-3 text-small text-nirog-ink/80"
      >
        <strong>Medical safety notice:</strong> {DISCLAIMER}
      </div>

      {isPending && (
        <p className="mt-6 text-small text-nirog-ink/70">Loading…</p>
      )}

      {!isPending && role !== "patient" && (
        <Card className="mt-6 border-nirog-mint">
          <CardContent className="flex flex-col items-start gap-3 p-5">
            {user ? (
              <>
                <p className="text-body text-nirog-ink">
                  The AI Health Assistant is available to patient accounts only.
                </p>
                <Link
                  href={`/dashboard/${role}`}
                  className="text-small font-medium text-nirog-primary underline underline-offset-4"
                >
                  Back to your dashboard
                </Link>
              </>
            ) : (
              <>
                <p className="text-body text-nirog-ink">
                  Log in with a patient account to use the AI Health Assistant.
                </p>
                <Link
                  href="/login?callbackUrl=%2Fai-assistant"
                  className="text-small font-medium text-nirog-primary underline underline-offset-4"
                >
                  Log in
                </Link>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {!isPending && role === "patient" && (
        <>
          <section
            role="log"
            aria-live="polite"
            className="mt-6 flex flex-col gap-3"
          >
            {messages.length === 0 && (
              <p className="text-small text-nirog-ink/70">
                Start with a short description of what you are feeling, for
                example: &ldquo;I have had a headache and fever since
                yesterday.&rdquo;
              </p>
            )}
            {messages.map((message) => (
              <Card
                key={message.id}
                className={
                  message.role === "user"
                    ? "ml-auto max-w-[85%] border-nirog-primary/30 bg-nirog-bg"
                    : "mr-auto max-w-[95%] border-nirog-mint"
                }
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <p className="text-body whitespace-pre-wrap text-nirog-ink">
                    {message.text}
                  </p>

                  {message.role === "assistant" && (
                    <>
                      {message.suggestedDepartment && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-small text-nirog-ink/70">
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
                          <div className="border-t border-nirog-mint pt-3">
                            <p className="text-small font-medium text-nirog-ink">
                              Specialists on Nirog
                            </p>
                            <ul className="mt-2 flex flex-col gap-2">
                              {message.specialists.map((specialist) => (
                                <li key={specialist._id} className="text-small">
                                  <Link
                                    href={`/doctors/${specialist._id}`}
                                    className="font-medium text-nirog-primary underline underline-offset-4"
                                  >
                                    {specialist.name}
                                  </Link>
                                  <span className="text-nirog-ink/70">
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
                        <p className="border-t border-nirog-mint pt-2 text-small text-nirog-ink/70">
                          {message.disclaimer}
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </section>

          <form
            onSubmit={(event) => void submit(event)}
            className="mt-6 flex flex-col gap-2"
          >
            <Textarea
              aria-label="Describe your symptoms"
              placeholder="Describe your symptoms…"
              maxLength={1000}
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-small text-nirog-ink/70">
                {input.length}/1000 characters
              </p>
              <Button type="submit" disabled={isSending || input.trim() === ""}>
                {isSending ? "Sending…" : "Send"}
              </Button>
            </div>
          </form>
        </>
      )}
    </main>
  );
}
