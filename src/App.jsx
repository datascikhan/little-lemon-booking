import { useMemo, useState } from "react";
import { getAvailableTimes, validateBooking } from "./booking.js";

const initialValues = {
  name: "", email: "", date: "", time: "17:00", guests: "2", occasion: "Birthday", requests: ""
};

function todayString() {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function App() {
  const [values, setValues] = useState(initialValues);
  const [bookings, setBookings] = useState([]);
  const [errors, setErrors] = useState({});
  const [confirmation, setConfirmation] = useState(null);

  const availableTimes = useMemo(
    () => getAvailableTimes(values.date, bookings),
    [values.date, bookings]
  );

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setConfirmation(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateBooking(values);
    if (!nextErrors.time && !availableTimes.includes(values.time)) {
      nextErrors.time = "That time is no longer available. Please choose another time.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const booking = { ...values, id: `${Date.now()}` };
    setBookings((current) => [...current, booking]);
    setConfirmation(booking);
    setValues({ ...initialValues, date: values.date });
    setErrors({});
  }

  return (
    <div className="page-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Little Lemon home">
          <span className="brand-mark" aria-hidden="true">🍋</span>
          <span>LITTLE <b>LEMON</b></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#home">Home</a><a href="#about">About</a><a href="#menu">Menu</a>
          <a href="#reservations" aria-current="page">Reservations</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="home">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">CHICAGO · MEDITERRANEAN</p>
            <h1 id="hero-title">Little Lemon</h1>
            <h2>A little taste of the Mediterranean.</h2>
            <p>Fresh ingredients, family recipes, and a warm welcome. Join us for a meal worth sharing.</p>
            <a className="primary-link" href="#reservations">Reserve a table</a>
          </div>
          <div className="hero-art" role="img" aria-label="Mediterranean-inspired food with fresh lemons">
            <div className="food-plate"><span>🍋</span><span>🥗</span><span>🍅</span></div>
            <p>Fresh. Seasonal. Delicious.</p>
          </div>
        </section>

        <section className="booking-section" id="reservations" aria-labelledby="booking-title">
          <div className="section-intro">
            <p className="eyebrow">WE'RE SAVING YOU A SEAT</p>
            <h2 id="booking-title">Book a table</h2>
            <p>Complete the form below to request your reservation.</p>
          </div>

          {confirmation && (
            <div className="success-message" role="status" aria-live="polite">
              <h3>You're on our guest list, {confirmation.name}!</h3>
              <p>Your table request is confirmed for {confirmation.date} at {confirmation.time} for {confirmation.guests} {confirmation.guests === "1" ? "guest" : "guests"}.</p>
            </div>
          )}

          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" value={values.name} onChange={updateField}
                  autoComplete="name" required aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined} />
                {errors.name && <span className="error" id="name-error">{errors.name}</span>}
              </div>

              <div className="field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" value={values.email} onChange={updateField}
                  autoComplete="email" required aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined} />
                {errors.email && <span className="error" id="email-error">{errors.email}</span>}
              </div>

              <div className="field">
                <label htmlFor="date">Choose date</label>
                <input id="date" name="date" type="date" min={todayString()} value={values.date}
                  onChange={(event) => {
                    updateField(event);
                    const nextTimes = getAvailableTimes(event.target.value, bookings);
                    if (!nextTimes.includes(values.time)) setValues((current) => ({ ...current, date: event.target.value, time: nextTimes[0] || "" }));
                  }}
                  required aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "date-error" : undefined} />
                {errors.date && <span className="error" id="date-error">{errors.date}</span>}
              </div>

              <div className="field">
                <label htmlFor="time">Choose time</label>
                <select id="time" name="time" value={values.time} onChange={updateField} required
                  aria-invalid={Boolean(errors.time)} aria-describedby={errors.time ? "time-error" : undefined}>
                  {availableTimes.length === 0 && <option value="">No times available</option>}
                  {availableTimes.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
                {errors.time && <span className="error" id="time-error">{errors.time}</span>}
              </div>

              <div className="field">
                <label htmlFor="guests">Number of guests</label>
                <select id="guests" name="guests" value={values.guests} onChange={updateField}
                  aria-invalid={Boolean(errors.guests)} aria-describedby={errors.guests ? "guests-error" : undefined}>
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((count) =>
                    <option key={count} value={count}>{count} {count === 1 ? "guest" : "guests"}</option>
                  )}
                </select>
                {errors.guests && <span className="error" id="guests-error">{errors.guests}</span>}
              </div>

              <div className="field">
                <label htmlFor="occasion">Occasion</label>
                <select id="occasion" name="occasion" value={values.occasion} onChange={updateField}>
                  <option>Birthday</option><option>Anniversary</option><option>Engagement</option><option>Other</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="requests">Special requests <span className="optional">(optional)</span></label>
              <textarea id="requests" name="requests" rows="3" maxLength="300"
                placeholder="Accessibility needs, dietary notes, or anything else..." value={values.requests} onChange={updateField} />
            </div>

            <button className="submit-button" type="submit">Confirm reservation</button>
            <p className="form-note">Demo project: reservations are stored in this page's session only.</p>
          </form>
        </section>
      </main>

      <footer id="contact">
        <div className="footer-brand"><span aria-hidden="true">🍋</span><strong>Little Lemon</strong></div>
        <p>123 Citrus Lane, Chicago, IL · (312) 555-0148</p>
        <p>© {new Date().getFullYear()} Little Lemon. Made with care.</p>
      </footer>
    </div>
  );
}
