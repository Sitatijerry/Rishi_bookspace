import { createServerClient } from "@/lib/supabase-server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function UserBooksPage() {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const { data } = await supabase
    .from("app.books")
    .select("id,title,published")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });
  const books = data || [];
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Books</h1>
        <Link href="/dashboard/books/new">New</Link>
      </div>
      <ul className="mt-6 space-y-2">
        {books.map((b) => (
          <li key={b.id} className="text-sm">
            <Link href={`/dashboard/reader/${b.id}`}>{b.title}</Link>
          </li>
        ))}
        {books.length === 0 && <li>No books</li>}
      </ul>
    </div>
  );
}
