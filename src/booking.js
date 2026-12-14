export const TIMES = [
  "17:00", "17:30", "18:00", "18:30", "19:00",
  "19:30", "20:00", "20:30", "21:00"
];

export function getAvailableTimes(date, bookings = []) {
  if (!date) return TIMES;
  // Demo availability: remove a time after three reservations for that date.
  const counts = bookings
    .filter((booking) => booking.date === date)
    .reduce((result, booking) => {
      result[booking.time] = (result[booking.time] || 0) + 1;
      return result;
    }, {});
  return TIMES.filter((time) => (counts[time] || 0) < 3);
}

export function validateBooking(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.date) errors.date = "Choose a date.";
  else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${values.date}T00:00:00`);
    if (chosen < today) errors.date = "The booking date cannot be in the past.";
  }
  if (!values.time) errors.time = "Choose an available time.";
  if (!Number.isInteger(Number(values.guests)) || Number(values.guests) < 1 || Number(values.guests) > 10) {
    errors.guests = "Choose between 1 and 10 guests.";
  }
  return errors;
}
