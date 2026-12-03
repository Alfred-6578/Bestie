import type { Metadata } from "next";
import { PHOTO_CREDITS, photoUrl } from "@/lib/mock/photos";

export const metadata: Metadata = { title: "Photo credits · Bestie" };

/** Attribution for the mock food photos (required by CC BY-SA 4.0). */
export default function CreditsPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4 md:py-6">
      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">Photo credits</h1>
      <p className="text-sm text-ink-muted">
        Food photos are from Wikimedia Commons and are used as sample images until vendors add their own.
      </p>
      <ul className="flex flex-col gap-2">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.key} className="flex items-center gap-3 rounded-card bg-white p-2 shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element -- mock photo thumbnail */}
            <img src={photoUrl(c.key)} alt="" className="size-14 shrink-0 rounded-media object-cover" />
            <p className="min-w-0 text-sm text-ink">
              <a href={c.source} target="_blank" rel="noopener noreferrer" className="font-bold underline-offset-2 hover:underline">
                {c.title}
              </a>
              <span className="block text-xs text-ink-muted">
                by {c.author} · {c.license}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
