/** Temporary page body used until each screen is designed and built. */
export function PlaceholderPage({ title, note }: { title: string; note: string }) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl font-extrabold tracking-tight text-neutral-1000 md:text-3xl">{title}</h1>
      <p className="text-neutral-800">{note}</p>
    </section>
  );
}
