import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatScreen } from "@/components/chat/ChatScreen";

export const metadata: Metadata = { title: "Ask Bestie · Bestie" };

export default function ChatPage() {
  // ChatScreen reads ?budget= (handed over from Home), so it renders behind a Suspense boundary.
  return (
    <Suspense>
      <ChatScreen />
    </Suspense>
  );
}
