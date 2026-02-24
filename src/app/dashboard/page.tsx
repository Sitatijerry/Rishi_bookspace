import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const { data: entitlement } = await supabase
    .from("app.entitlements")
    .select("active,product")
    .eq("user_id", user.id)
    .maybeSingle();
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-2 text-sm">
        {entitlement?.active ? "Pro access" : "Free plan"}
      </p>
      <div className="mt-6 flex gap-4">
        <Link href="/dashboard/books">Manage Books</Link>
        <Link href="/books">Browse</Link>
      </div>
    </div>
  );
}
