import { Button } from "@/components/ui/button";
import { createServerClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function uploadAction(formData: FormData) {
  "use server";
  const chapterId = String(formData.get("chapter_id") || "");
  const file = formData.get("file") as File | null;
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !file) return;
  const path = `${user.id}/${chapterId}/${Date.now()}-${file.name}`;
  const arrayBuffer = await file.arrayBuffer();
  const body = new Uint8Array(arrayBuffer);
  const { error } = await supabase.storage.from("book-assets").upload(path, body, { contentType: file.type });
  if (error) return;
  await supabase.from("app.chapters").update({ content_path: path }).eq("id", chapterId);
  redirect(`/dashboard/reader/${chapterId}`);
}

export default function UploadChapterAsset({
  params,
}: {
  params: { chapterId: string };
}) {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Upload Asset</h1>
      <form
        action={uploadAction}
        className="mt-6 space-y-4"
        encType="multipart/form-data"
      >
        <input type="hidden" name="chapter_id" value={params.chapterId} />
        <input name="file" type="file" required />
        <Button type="submit">Upload</Button>
      </form>
    </div>
  );
}
