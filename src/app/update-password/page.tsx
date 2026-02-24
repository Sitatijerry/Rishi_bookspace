import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function updateAction(formData: FormData) {
  "use server";
  const password = String(formData.get("password") || "");
  const supabase = createServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return;
  redirect("/dashboard");
}

export default function UpdatePasswordPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Update password</h1>
      <form action={updateAction} className="mt-6 space-y-4">
        <Input
          name="password"
          type="password"
          placeholder="New password"
          required
        />
        <Button type="submit">Update</Button>
      </form>
    </div>
  );
}
