import ICAL from "ical.js";

const dayMs = 86400000;
const vienna = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Vienna", year: "numeric", month: "2-digit", day: "2-digit",
});

// A booking blocks nights. The check-out date stays available.
function localDay(property) {
  const value = property?.getFirstValue();
  if (!value) throw new Error("Missing booking date");
  const raw = property.toJSON()[3];
  const date = value.toString().slice(0, 10);
  if (!raw.startsWith(date) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error("Invalid booking date");
  }
  if (value.isDate) return Date.parse(date);
  const zone = property.getParameter("tzid");
  if (value.zone.tzid === "UTC") return Date.parse(vienna.format(value.toJSDate()));
  if (!zone || zone === "Europe/Vienna") return Date.parse(date);
  if (zone === "UTC" || zone === "Etc/UTC") {
    return Date.parse(vienna.format(new Date(value.toString() + "Z")));
  }
  // An unknown zone must not result in apparently free nights.
  throw new Error("Unsupported booking time zone");
}

export function extractUnavailableDates(text) {
  const calendar = new ICAL.Component(ICAL.parse(text.replace(/^\uFEFF/, "").trim()));
  if (calendar.name !== "vcalendar" || !/^END:VCALENDAR\s*$/im.test(text)) {
    throw new Error("Invalid calendar");
  }
  const dates = new Set();
  for (const event of calendar.getAllSubcomponents("vevent")) {
    if (event.getFirstPropertyValue("status")?.toUpperCase() === "CANCELLED") continue;
    if (event.hasProperty("rrule") || event.hasProperty("rdate")) {
      throw new Error("Recurring booking needs confirmation");
    }
    const start = localDay(event.getFirstProperty("dtstart"));
    const end = localDay(event.getFirstProperty("dtend"));
    if (!(end > start) || end - start > 3660 * dayMs) throw new Error("Invalid booking interval");
    for (let day = start; day < end; day += dayMs) {
      dates.add(new Date(day).toISOString().slice(0, 10));
    }
  }
  return [...dates];
}

async function readCalendar(url) {
  if (!url) throw new Error("Missing feed");
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0",
      Accept: "text/calendar,text/plain,*/*",
      "Cache-Control": "no-cache",
    },
  });
  if (!response.ok) throw new Error("Calendar unavailable");
  return extractUnavailableDates(await response.text());
}

export default async function handler(req, res) {
  const calendars = {
    airbnb: process.env.AIRBNB_ICAL_URL,
    booking: process.env.BOOKING_ICAL_URL,
  };
  const names = Object.keys(calendars);
  const results = await Promise.allSettled(names.map(name => readCalendar(calendars[name])));
  const failedSources = names.filter((_, i) => results[i].status === "rejected");
  if (failedSources.length) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      source: "airbnb+booking", available: false, unavailableDates: [],
      partial: failedSources.length < names.length, failedSources, error: "availability_unavailable",
    });
  }
  const unavailableDates = [...new Set(results.flatMap(result => result.value))].sort();
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, must-revalidate");
  return res.status(200).json({
    source: "airbnb+booking", available: true, partial: false, failedSources: [], unavailableDates,
  });
}
