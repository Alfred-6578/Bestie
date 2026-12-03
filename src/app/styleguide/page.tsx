import type { Metadata } from "next";
import { StyleguideDemo } from "./StyleguideDemo";

// Internal review page for UI components. Not linked from the app; remove or protect before launch.
export const metadata: Metadata = {
  title: "Bestie style guide",
  robots: { index: false, follow: false },
};

export default function StyleguidePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Style guide</h1>
      <p className="mt-2 mb-8 text-neutral-800">
        Every core component in every state. Review here before components are used in real screens.
      </p>
      <StyleguideDemo />
    </main>
  );
}
