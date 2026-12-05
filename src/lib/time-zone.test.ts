import assert from "node:assert/strict";
import test from "node:test";
import { getTimeZoneDayRange, getTimeZoneWeekRange } from "./time-zone";

test("computes a clinic-local day as UTC bounds", () => {
  const { start, end } = getTimeZoneDayRange(
    new Date("2026-12-03T12:00:00.000Z"),
    "Africa/Cairo",
  );

  assert.equal(start.toISOString(), "2026-12-02T22:00:00.000Z");
  assert.equal(end.toISOString(), "2026-12-03T22:00:00.000Z");
});

test("uses a 23-hour day when the time zone advances its clock", () => {
  const { start, end } = getTimeZoneDayRange(
    new Date("2026-04-24T12:00:00.000Z"),
    "Africa/Cairo",
  );

  assert.equal(end.getTime() - start.getTime(), 23 * 60 * 60 * 1000);
});

test("computes the clinic-local Monday boundary for the current week", () => {
  const { start } = getTimeZoneWeekRange(
    new Date("2026-12-03T12:00:00.000Z"),
    "Africa/Cairo",
  );

  assert.equal(start.toISOString(), "2026-11-29T22:00:00.000Z");
});
