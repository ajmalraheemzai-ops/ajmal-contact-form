# Ajmal's Contact Form

A responsive Next.js contact form that:
- Collects Full Name, Email Address, and Message.
- Saves each submission to a Supabase database.
- Sends an email notification to Ajmal.abdulrahimzai123@gmail.com using Resend.
- Uses server-side credentials, input validation, and a hidden anti-spam field.

## 1. Create the database
1. Create a project at https://supabase.com.
2. Open **SQL Editor** in your Supabase project.
3. Run the contents of `supabase/schema.sql`.
4. In Project Settings → API, copy the Project URL and `service_role` key. Keep the service-role key secret.

## 2. Configure email
1. Create an account at https://resend.com.
2. Create an API key.
3. For production, verify a domain you own in Resend and use an address on that domain as `RESEND_FROM_EMAIL`.
4. `onboarding@resend.dev` is suitable only for Resend's limited testing; it is not a reliable production sender for arbitrary recipients.

## 3. Configure environment variables
Copy `.env.example` to `.env.local` and replace the placeholders:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `CONTACT_TO_EMAIL` (already set to Ajmal's requested address)

Never put secret keys in code sent to the browser or variables prefixed with `NEXT_PUBLIC_`.

## 4. Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## 5. Deploy to Vercel
1. Push this project to a private or public Git repository.
2. Import it into Vercel.
3. Add the same environment variables in Vercel → Project Settings → Environment Variables.
4. Redeploy after adding or changing environment variables.

## Important
The form cannot deliver real email or save to a live database until you create the Supabase and Resend accounts, run the SQL, and add the secret environment variables. The email notification is sent by the server; visitor replies are directed to the visitor's email through `replyTo`.
