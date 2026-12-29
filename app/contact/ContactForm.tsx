"use client";

import { useRef, useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { validateEnquiry } from "@/lib/contact-enquiry";

export default function ContactForm() {
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function clearFeedback() {
    setError("");
    setSent(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    clearFeedback();
    const form = event.currentTarget;
    const data = validateEnquiry(Object.fromEntries(new FormData(form)));
    if ("error" in data) {
      setError(data.error);
      return;
    }
    inFlight.current = true;
    setSending(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      const result = await res.json();
      if (res.status !== 201 || result?.ok !== true) {
        setError(result?.error || "We couldn’t send your enquiry. Please try again.");
        return;
      }
      form.reset();
      setSent(true);
      document.dispatchEvent(new Event("mahadev:enquiry-sent"));
    } catch {
      setError("We couldn’t confirm delivery. Check your connection and try again.");
    } finally {
      clearTimeout(timeout);
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <div className="bg-card border border-border p-5 sm:p-8 rounded-2xl shadow-sm">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h3>
      <form className="space-y-5" onSubmit={submit} onChange={clearFeedback} aria-busy={sending}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-semibold text-gray-700">Full Name</label>
            <input
              type="text"
              id="name" name="name" required maxLength={100} autoComplete="name" readOnly={sending}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground"
              placeholder="Your Name"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-semibold text-gray-700">Phone Number</label>
            <input
              type="tel"
              id="phone" name="phone" required maxLength={30} autoComplete="tel" readOnly={sending}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground"
              placeholder="+91 00000 00000"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="message" className="text-sm font-semibold text-gray-700">Your Message</label>
          <textarea
            id="message" name="message" required maxLength={2000} readOnly={sending}
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-y placeholder:text-muted-foreground"
            placeholder="Tell us about your travel plans..."
          ></textarea>
        </div>
        <p className="text-sm leading-5 text-gray-600">
          We’ll use these details to respond to your travel enquiry.
        </p>
        <button
          type="submit"
          disabled={sending}
          className="w-full sm:w-auto bg-primary text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-dark hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          {sending ? "Sending…" : "Send Inquiry"}
        </button>
        <div aria-live="polite" className="empty:hidden">
          {sent && <p className="flex items-start gap-2 rounded-xl bg-teal-50 p-4 text-sm font-medium text-primary-dark">
            <CircleCheck aria-hidden="true" className="size-5 shrink-0" /> Thank you! We received your enquiry and will contact you about your trip.
          </p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        </div>
      </form>
    </div>
  );
}
