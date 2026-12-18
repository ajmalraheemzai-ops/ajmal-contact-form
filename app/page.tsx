 "use client";

import { FormEvent, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      fullName: String(data.get("fullName") || "").trim(),
      email: String(data.get("email") || "").trim(),
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || "") // honeypot anti-spam field
    };

    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");
      setStatus("success");
      setNotice("Thank you! Your message has been sent successfully.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <main className="page">
      <section className="card">
        <div className="eyebrow">GET IN TOUCH</div>
        <h1>Send a Message</h1>
        <p className="intro">Have a question or want to work together? Fill out the form below.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Full Name</label>
          <input id="fullName" name="fullName" type="text" placeholder="Enter your full name" autoComplete="name" minLength={2} maxLength={100} required />

          <label htmlFor="email">Email Address</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required />

          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" placeholder="Write your message here..." rows={6} minLength={5} maxLength={5000} required />

          <div className="trap" aria-hidden="true">
            <label htmlFor="website">Leave this field empty</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <button type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>
          {notice && <p className={`notice ${status}`} role="status">{notice}</p>}
        </form>
        <p className="privacy">Your details are used only to respond to your message.</p>
      </section>
    </main>
  );
}