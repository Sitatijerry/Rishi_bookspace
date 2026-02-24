import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

async function updateProgressAction(formData: FormData) {
  "use server";
  const chapterId = String(formData.get("chapter_id") || "");
  const progress = Number(formData.get("progress") || 0);
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("app.reader_progress").upsert({ user_id: user.id, chapter_id: chapterId, progress });
}

export default async function ReaderPage({
  params,
}: {
  params: { bookId: string };
}) {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const { data: entitlement } = await supabase
    .from("app.entitlements")
    .select("active")
    .eq("user_id", user.id)
    .maybeSingle();
  const { data: book } = await supabase
    .from("app.books")
    .select("id,title")
    .eq("id", params.bookId)
    .single();
  const { data: chapters } = await supabase
    .from("app.chapters")
    .select("id,title,is_preview,idx,content_path")
    .eq("book_id", params.bookId)
    .order("idx");
  const signed = await Promise.all(
    (chapters || []).map(async (c) => {
      if (!c.content_path) return { id: c.id, url: null };
      const { data } = await supabase.storage
        .from("book-assets")
        .createSignedUrl(c.content_path, 60);
      return { id: c.id, url: data?.signedUrl || null };
    })
  );
  const canReadLocked = Boolean(entitlement?.active);
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-2xl font-bold">{book?.title}</h1>
      <ul className="mt-6 space-y-4">
        {(chapters || []).map((c) => (
          <li key={c.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-medium">{c.title}</p>
              {!c.is_preview && !canReadLocked && (
                <span className="text-xs">Pro</span>
              )}
            </div>
            {c.is_preview || canReadLocked ? (
              <div className="rounded border p-4 text-sm">
                {signed.find((s) => s.id === c.id)?.url ? (
                  <a
                    href={signed.find((s) => s.id === c.id)?.url as string}
                    target="_blank"
                  >
                    Open content
                  </a>
                ) : (
                  <span>No content uploaded</span>
                )}
              </div>
            ) : (
              <div className="rounded border p-4 text-sm">Locked</div>
            )}
            <form
              action={updateProgressAction}
              className="flex items-center gap-2"
            >
              <input type="hidden" name="chapter_id" value={c.id} />
              <input
                type="number"
                name="progress"
                min={0}
                max={100}
                className="w-24 rounded border px-2 py-1 text-sm"
                defaultValue={0}
              />
              <Button type="submit" variant="outline">
                Save progress
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
