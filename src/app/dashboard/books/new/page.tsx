import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function createBook(formData: FormData) {
  "use server";
  const title = String(formData.get("title") || "");
  const author = String(formData.get("author") || "");
  const description = String(formData.get("description") || "");
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data, error } = await supabase.from("app.books").insert({ title, author, description, created_by: user.id }).select("id").single();
  if (error) return;
  redirect(`/dashboard/reader/${data.id}`);
}

export default function NewBookPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">New Book</h1>
      <form action={createBook} className="mt-6 space-y-4">
        <Input name="title" placeholder="Title" required />
        <Input name="author" placeholder="Author" required />
        <Textarea name="description" placeholder="Description" />
        <Button type="submit">Create</Button>
      </form>
    </div>
  );
}
