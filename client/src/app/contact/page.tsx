"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { submitContact } from "@/api/contact";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await submitContact({ name, email, subject, message });
      toast.success("Your message has been sent");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Unable to send");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Contact Nirog
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Send us a support request or reach our helpline directly.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="font-display text-title">
              Send a support ticket
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="name" className="text-small text-nirog-ink">
                  Name
                </label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="email" className="text-small text-nirog-ink">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="subject" className="text-small text-nirog-ink">
                  Subject
                </label>
                <Input
                  id="subject"
                  required
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="message" className="text-small text-nirog-ink">
                  Message
                </label>
                <Textarea
                  id="message"
                  required
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="mt-1 min-h-32"
                />
              </div>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Send message"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="border-nirog-mint">
            <CardHeader>
              <CardTitle className="font-display text-title">
                Support hotlines
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-small text-nirog-ink/70">
              <p>Appointment support: +880 2 6677 1000</p>
              <p>Doctor verification: +880 2 6677 1001</p>
              <p>Email: support@nirog.com</p>
              <p className="mt-2 font-medium text-status-cancelled">
                Emergency helpline: 999 (National emergency service)
              </p>
            </CardContent>
          </Card>

          <Card className="border-nirog-mint">
            <CardHeader>
              <CardTitle className="font-display text-title">Find us</CardTitle>
            </CardHeader>
            <CardContent>
              <iframe
                title="Map of Nirog support office in Dhaka"
                className="h-64 w-full rounded-md border border-nirog-mint"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.35%2C23.78%2C90.43%2C23.84&layer=mapnik&marker=23.81%2C90.39"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
