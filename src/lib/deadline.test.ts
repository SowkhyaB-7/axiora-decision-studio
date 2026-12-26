import { afterEach, describe, expect, it, vi } from "vitest";
import { localToday, PAST_DATE_MESSAGE, validateDecideBy } from "./decide-by";
import { deriveTiming, parseDeadline, toInstant, toISODate } from "./deadline";

afterEach(() => vi.useRealTimers());
describe("local decision date validation", () => {
  it("allows blank, today and future dates, rejects yesterday with exact wording", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 26, 0, 5));
    expect(localToday()).toBe("2026-12-26");
    expect(validateDecideBy("")).toBeNull();
    expect(validateDecideBy("2026-12-26")).toBeNull();
    expect(validateDecideBy("2027-01-01")).toBeNull();
    expect(validateDecideBy("2026-12-25")).toBe(PAST_DATE_MESSAGE);
    expect(PAST_DATE_MESSAGE).toBe("Choose today or a future date.");
    expect(validateDecideBy("26/12/2026")).toBe("Enter a valid date.");
  });
  it("uses local calendar day at either side of midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    expect(localToday()).toBe("2026-12-31");
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    expect(localToday()).toBe("2027-01-01");
    expect(validateDecideBy("2026-12-31")).toBe(PAST_DATE_MESSAGE);
  });
});
describe("deadline extraction", () => {
  const reference = new Date(2026, 11, 26, 23, 59);
  it.each(["this week", "next month", "soon", "no rush"])("does not manufacture a date for %s", (text) => {
    expect(parseDeadline(text, "2026-12-26", reference)).toBeNull();
  });
  it("counts relative minutes from submission and crosses midnight", () => {
    const expected = new Date(reference.getTime() + 120000);
    expect(parseDeadline("in 2 minutes", "2026-12-26", reference)).toEqual({ date: "2026-12-27", time: "00:01", instant: expected.toISOString() });
  });
  it("supports an hour and half an hour", () => {
    expect(parseDeadline("within an hour", "2026-12-26", reference)?.instant).toBe(new Date(reference.getTime() + 3600000).toISOString());
    expect(parseDeadline("in half an hour", "2026-12-26", reference)?.instant).toBe(new Date(reference.getTime() + 1800000).toISOString());
  });
  it("extracts dates without inventing a time", () => {
    expect(parseDeadline("tomorrow", "2026-12-31")).toEqual({ date: "2027-01-01", time: null });
    expect(parseDeadline("by 2027-01-10", "2026-12-26")).toEqual({ date: "2027-01-10", time: null });
    expect(parseDeadline("in 2 weeks", "2026-12-26")?.date).toBe("2027-01-09");
  });
  it("handles Monday-based next weekdays and month rollover", () => {
    expect(parseDeadline("next Friday", "2026-12-26")?.date).toBe("2027-01-01");
    expect(parseDeadline("by Friday", "2026-12-26")?.date).toBe("2027-01-01");
    expect(parseDeadline("by Jan 2", "2026-12-26")?.date).toBe("2027-01-02");
  });
  it("converts explicit noon/midnight and offsets correctly", () => {
    expect(parseDeadline("tomorrow at 12 am", "2026-12-26")?.time).toBe("00:00");
    expect(parseDeadline("tomorrow at noon", "2026-12-26")?.time).toBe("12:00");
    expect(toInstant("2026-12-26", "19:08", -330)).toBe("2026-12-26T13:38:00.000Z");
    expect(toInstant("2026-12-26", "08:00", 480)).toBe("2026-12-26T16:00:00.000Z");
  });
});
describe("timing states", () => {
  const now = new Date(2026, 11, 21, 12); // Monday
  const item = (due_date: string | null, due_at: string | null = null, status = "UNSCHEDULED") => ({ due_date, due_at, status });
  it("keeps completed and no-deadline work distinct", () => {
    expect(deriveTiming(item("2026-12-20", null, "COMPLETED"), now).bucket).toBe("COMPLETED");
    expect(deriveTiming(item(null), now)).toEqual({ bucket: "NONE", label: "No deadline", rank: null });
  });
  it("date-only work is due through the end of its local day", () => {
    expect(deriveTiming(item("2026-12-21"), new Date(2026, 11, 21, 23, 59)).label).toBe("Due today");
    expect(deriveTiming(item("2026-12-21"), new Date(2026, 11, 22)).label).toBe("Overdue by 1 day");
  });
  it("groups tomorrow, later this week and next week without synthetic urgency", () => {
    expect(deriveTiming(item("2026-12-22"), now).label).toBe("Due tomorrow");
    expect(deriveTiming(item("2026-12-25"), now).bucket).toBe("WEEK");
    expect(deriveTiming(item("2026-12-28"), now).bucket).toBe("LATER");
  });
  it("uses exact instants for minute countdowns and overdue boundaries", () => {
    const due = new Date(now.getTime() + 120000);
    const timed = item(toISODate(due), due.toISOString());
    expect(deriveTiming(timed, now).label).toBe("Due in 2 minutes");
    expect(deriveTiming(timed, due).bucket).toBe("SOON");
    expect(deriveTiming(timed, new Date(due.getTime() + 1)).bucket).toBe("OVERDUE");
    expect(deriveTiming(timed, now).rank).toBe(due.getTime());
  });
});