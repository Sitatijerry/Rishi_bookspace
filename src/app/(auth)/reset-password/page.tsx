import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createServerClient } from "@/lib/supabase-server";

async function resetAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "");
  const supabase = createServerClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/update-password` });
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Reset password</h1>
      <form action={resetAction} className="mt-6 space-y-4">
        <Input name="email" type="email" placeholder="Email" required />
        <Button type="submit">Send reset link</Button>
      </form>
    </div>
  );
}
