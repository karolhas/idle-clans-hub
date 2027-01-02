"use client";

import { TbX } from "react-icons/tb";
import Art from "@/components/ui/Art";
import { useHolidayEventQuery } from "@/hooks/queries/useGameNewsQuery";
import { hiddenEventStore } from "@/lib/store/preferences";
import { PICTURES } from "@/utils/pictures";

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

/** Says that an event with more XP is on, until the player hides it. */
export default function EventBanner() {
  const { data: event } = useHolidayEventQuery();
  const hiddenEvent = hiddenEventStore.use();
  if (!event?.active) return null;

  // The same event comes back every year, so the date tells it apart
  const eventId = `${event.eventType} ${event.startTime}`;
  if (hiddenEvent === eventId) return null;

  return (
    <div className="ic-event">
      <Art src={PICTURES.event} size={32} />
      <p>
        <span className="ic-strong">
          {event.eventType} event: +{event.experienceBoost}% XP
        </span>{" "}
        until about {formatDay(event.estimatedEndTime)}. Donations are{" "}
        {event.donationsOpen ? "open" : "closed"}.
      </p>
      <button
        type="button"
        aria-label="Hide this message"
        onClick={() => hiddenEventStore.set(eventId)}
        className="ic-iconbtn ml-auto"
      >
        <TbX size={18} />
      </button>
    </div>
  );
}
