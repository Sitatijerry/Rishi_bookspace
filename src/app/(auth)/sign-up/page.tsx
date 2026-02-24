import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createServerClient } from "@/lib/supabase-server";
import { Resend } from "resend";
import { redirect } from "next/navigation";

async function signUpAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const supabase = createServerClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return;
  const userId = data.user?.id;
  if (userId) {
    await supabase.from("app.profiles").insert({ id: userId, email });
    const resend = new Resend(process.env.RESEND_API_KEY as string);
    await resend.emails.send({ to: email, from: "onboarding@resend.dev", subject: "Welcome to Rishi Bookspace", html: "<p>Welcome</p>" });
  }
  redirect("/dashboard");
}

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Sign up</h1>
      <form action={signUpAction} className="mt-6 space-y-4">
        <Input name="email" type="email" placeholder="Email" required />
        <Input
          name="password"
          type="password"
          placeholder="Password"
          required
        />
        <Button type="submit">Create account</Button>
      </form>
    </div>
  );
}
