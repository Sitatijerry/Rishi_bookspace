import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function createChapter(formData: FormData) {
  "use server";
  const bookId = String(formData.get("book_id") || "");
  const title = String(formData.get("title") || "");
  const idx = Number(formData.get("idx") || 0);
  const is_preview = Boolean(formData.get("is_preview"));
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from("app.chapters").insert({ book_id: bookId, title, idx, is_preview, created_by: user.id });
  if (error) return;
  redirect(`/dashboard/reader/${bookId}`);
}

export default function NewChapterPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">New Chapter</h1>
      <form action={createChapter} className="mt-6 space-y-4">
        <Input name="book_id" placeholder="Book ID" required />
        <Input name="title" placeholder="Title" required />
        <Input name="idx" type="number" placeholder="Index" required />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_preview" /> Preview
        </label>
        <Button type="submit">Create</Button>
      </form>
    </div>
  );
}
