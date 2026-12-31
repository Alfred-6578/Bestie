import { NewInTownScroll } from "./NewInTownScroll";

/**
 * For people who have just arrived in a new city: a first-24-hours journey (a place to stay, breakfast,
 * groceries) told as a pinned scroll story (see NewInTownScroll). All wording is PLACEHOLDER, and it
 * deliberately names no cities (no location data yet). Whether Stay bookings are live at launch is still
 * to be confirmed. The three photos (town-1..3) show one woman across the day.
 */
export function NewInTownSection() {
  return (
    <section id="new-in-town" className="scroll-mt-20 bg-bz-ink text-white">
      <NewInTownScroll />
    </section>
  );
}
