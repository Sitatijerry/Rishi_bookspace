import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-4xl px-6 py-24">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">Rishi Bookspace</h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            A production-ready bookshop and reader with paid access.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link href="/pricing">
              <Button>Pricing</Button>
            </Link>
            <Link href="/books">
              <Button variant="outline">Browse Books</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
