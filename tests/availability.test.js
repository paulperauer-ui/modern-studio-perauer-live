import test from "node:test";
import assert from "node:assert/strict";
import handler, { extractUnavailableDates } from "../api/availability.js";

const cal = (...events) => ["BEGIN:VCALENDAR", "VERSION:2.0", ...events, "END:VCALENDAR"].join("\r\n");
const event = (from, to, extra = "") => ["BEGIN:VEVENT", "DTSTART" + from, "DTEND" + to, extra, "END:VEVENT"].filter(Boolean).join("\r\n");
const allDay = event(";VALUE=DATE:20261230", ";VALUE=DATE:20270102");

test("year change, overlaps and exclusive departure", () => {
  assert.deepEqual(extractUnavailableDates(cal(allDay, allDay)), ["2026-12-30", "2026-12-31", "2027-01-01"]);
  assert.deepEqual(extractUnavailableDates(cal()), []);
});
test("local timestamps, summer time, UTC and cancellation", () => {
  const timed = event(";TZID=Europe/Vienna:20270327T150000", ";TZID=Europe/Vienna:20270329T100000");
  assert.deepEqual(extractUnavailableDates(cal(timed)), ["2027-03-27", "2027-03-28"]);
  assert.deepEqual(extractUnavailableDates(cal(event(":20270601T220000Z", ":20270603T220000Z"))), ["2027-06-02", "2027-06-03"]);
  assert.deepEqual(extractUnavailableDates(cal(event(":20270101", ":20270103", "STATUS:CANCELLED"))), []);
});
test("incomplete or unsupported data cannot look available", () => {
  for (const raw of ["error", cal("BEGIN:VEVENT\nDTSTART;VALUE=DATE:20261229\nEND:VEVENT"), cal(event(":20270230", ":20270305")), cal(event(":20270102", ":20270101")), cal(event(":20270101", ":20270102", "RRULE:FREQ=DAILY"))]) {
    assert.throws(() => extractUnavailableDates(raw));
  }
});
test("cache only complete results and return no private feed data", async t => {
  const old = { ...process.env };
  t.after(() => { process.env = old; });
  process.env.AIRBNB_ICAL_URL = "first";
  process.env.BOOKING_ICAL_URL = "second";
  let feeds = {first: cal(allDay), second: cal(event(";VALUE=DATE:20270101", ";VALUE=DATE:20270103"))};
  t.mock.method(globalThis, "fetch", async url => new Response(feeds[url] || "bad", {status: feeds[url] ? 200 : 503}));
  const res = { setHeader(k,v){ this.cache=v; }, status(n){ this.code=n; return this; }, json(data){ return data; } };
  const good = await handler({},res);
  assert.equal(res.code,200);
  assert.match(res.cache,/s-maxage=300/);
  assert.deepEqual(good.unavailableDates, ["2026-12-30","2026-12-31","2027-01-01","2027-01-02"]);
  for (const bad of [{ first:cal(allDay) }, { second:cal(), first:"bad" }, {}]) {
    feeds=bad;
    const result = await handler({},res);
    assert.equal(result.available,false);
    assert.equal(res.code,503);
    assert.equal(res.cache,"no-store");
    assert.deepEqual(result.unavailableDates,[]);
    assert(!JSON.stringify(result).includes("first"));
  }
});
