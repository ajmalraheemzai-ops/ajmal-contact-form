import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const { fullName, email, message, website } = await request.json();

    // Quietly discard bot submissions that fill the hidden honeypot.
    if (website) return NextResponse.json({ ok: true });

    if (
      typeof fullName !== "string" || fullName.trim().length < 2 || fullName.length > 100 ||
      typeof email !== "string" || !emailPattern.test(email) || email.length > 254 ||
      typeof message !== "string" || message.trim().length < 5 || message.length > 5000
    ) {
      return NextResponse.json({ error: "Please enter a valid name, email address, and message." }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendApiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.CONTACT_TO_EMAIL || "Ajmal.abdulrahimzai123@gmail.com";
    const sender = process.env.RESEND_FROM_EMAIL;

    if (!supabaseUrl || !supabaseServiceRoleKey || !resendApiKey || !sender) {
      console.error("Contact form environment variables are incomplete.");
      return NextResponse.json({ error: "The contact form is not configured yet. Please try again later." }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    // Save first so the message is retained even if email delivery has a temporary issue.
    const { data: saved, error: dbError } = await supabase
      .from("contact_messages")
      .insert({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        message: message.trim()
      })
      .select("id")
      .single();

    if (dbError) {
      console.error("Database insert failed:", dbError.message);
      return NextResponse.json({ error: "We could not save your message. Please try again." }, { status: 500 });
    }

    const resend = new Resend(resendApiKey);
    const { error: mailError } = await resend.emails.send({
      from: sender,
      to: [recipient],
      replyTo: email.trim(),
      subject: `New website message from ${fullName.trim()}`,
      text: `New contact form message\n\nName: ${fullName.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}\n\nDatabase message ID: ${saved.id}`
    });

    if (mailError) {
      console.error("Email delivery failed:", mailError.message);
      return NextResponse.json({
        ok: true,
        warning: "Your message was saved, but the email notification could not be sent. Please contact the website owner."
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "Unexpected error. Please try again later." }, { status: 500 });
  }
}