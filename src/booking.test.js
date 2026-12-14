import { describe, expect, it } from "vitest";
import { getAvailableTimes, validateBooking, TIMES } from "./booking.js";

describe("getAvailableTimes", () => {
  it("returns all times when there are no bookings", () => {
    expect(getAvailableTimes("2030-05-01", [])).toEqual(TIMES);
  });

  it("removes a time after three bookings on the selected date", () => {
    const bookings = [1, 2, 3].map((id) => ({ id, date: "2030-05-01", time: "18:00" }));
    expect(getAvailableTimes("2030-05-01", bookings)).not.toContain("18:00");
    expect(getAvailableTimes("2030-05-02", bookings)).toContain("18:00");
  });
});

describe("validateBooking", () => {
  const valid = {
    name: "Sam Example", email: "sam@example.com",
    date: "2030-05-01", time: "18:00", guests: "2"
  };

  it("accepts valid booking details", () => {
    expect(validateBooking(valid)).toEqual({});
  });

  it("requires a name and valid email", () => {
    expect(validateBooking({ ...valid, name: " ", email: "not-an-email" })).toMatchObject({
      name: expect.any(String), email: expect.any(String)
    });
  });

  it("rejects guest counts outside the supported range", () => {
    expect(validateBooking({ ...valid, guests: "11" })).toHaveProperty("guests");
  });

  it("rejects a date in the past", () => {
    expect(validateBooking({ ...valid, date: "2000-01-01" })).toHaveProperty("date");
  });
});
