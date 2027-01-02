import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";

export default function HomePage() {
  // HomeScreen reads ?v= (which vertical is open), so it sits in a Suspense boundary.
  return (
    <Suspense>
      <HomeScreen />
    </Suspense>
  );
}
