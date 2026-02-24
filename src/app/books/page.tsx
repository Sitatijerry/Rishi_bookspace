import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase-server";

export default async function BooksPage() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("app.books")
    .select("id,title,author,description")
    .eq("published", true)
    .limit(20);
  const books = data || [];
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-bold">Books</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {books.map((b) => (
          <Card key={b.id}>
            <CardHeader>
              <CardTitle>{b.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {b.author}
              </p>
              <p className="mt-2 text-sm">{b.description}</p>
              <div className="mt-4">
                <Link href={`/dashboard/reader/${b.id}`}>Read</Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {books.length === 0 && <p>No books yet.</p>}
      </div>
    </div>
  );
}
