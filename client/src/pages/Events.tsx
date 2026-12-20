import { useState, type FormEvent } from "react";
import { apiRequest } from "../lib/api";

interface Estimate {
  guests: number;
  ratePerGuest: number;
  total: number;
  tier: string;
  note: string;
}

const Events = () => {
  const [guests, setGuests] = useState(35);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const calculate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      setEstimate(await apiRequest<Estimate>("/api/events/estimate", {
        method: "POST",
        body: JSON.stringify({ guests }),
      }));
    } catch (requestError) {
      setEstimate(null);
      setError(requestError instanceof Error ? requestError.message : "Could not estimate this event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">Gather around something cold</p>
          <h1 className="display-font mt-3 max-w-3xl text-5xl leading-tight text-[#1d1d18] sm:text-6xl">A little sweetness for the whole table.</h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-[#68665d]">An early estimate for birthdays, studio openings, and the good kind of office gathering.</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:px-10">
        <form onSubmit={calculate} className="border border-[#e4dfd2] bg-white p-7 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Quick estimate</p>
          <h2 className="display-font mt-2 text-3xl text-[#1d1d18]">How many guests?</h2>
          <label className="mt-7 block text-xs font-semibold text-[#68665d]">Guest count · 10–500
            <input type="number" min={10} max={500} step={1} required value={guests} onChange={(event) => setGuests(Number(event.target.value))} className="mt-2 block w-full border border-[#d9d4c8] px-4 py-3 font-mono text-lg text-[#1d1d18]" />
          </label>
          <button type="submit" disabled={loading} className="mt-6 bg-[#c64b70] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#a83f60]">{loading ? "Calculating…" : "Get an estimate"}</button>
          {error && <p role="alert" className="mt-5 text-sm text-[#84364f]">{error}</p>}
        </form>
        <aside className="border border-[#e4dfd2] bg-[#f7f4ec] p-7 sm:p-9">
          {estimate ? (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">{estimate.tier} · {estimate.guests} guests</p>
              <p className="display-font mt-4 text-5xl text-[#1d1d18]">₹{estimate.total.toLocaleString("en-IN")}</p>
              <p className="mt-3 text-sm text-[#68665d]">₹{estimate.ratePerGuest} per guest</p>
              <p className="mt-6 border-t border-[#e4dfd2] pt-5 text-sm leading-6 text-[#68665d]">{estimate.note}</p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">The shape of it</p>
              <h2 className="display-font mt-3 text-3xl text-[#1d1d18]">Thoughtful service, no fuss.</h2>
              <p className="mt-4 text-sm leading-6 text-[#68665d]">Per-person pricing steps down with the guest count. The estimate is a starting point, not a confirmed booking.</p>
              <div className="mt-7 space-y-3 border-t border-[#e4dfd2] pt-5 font-mono text-xs text-[#5d5b53]"><p>10–49 guests · ₹185 each</p><p>50–99 guests · ₹170 each</p><p>100+ guests · ₹155 each</p></div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Events;
