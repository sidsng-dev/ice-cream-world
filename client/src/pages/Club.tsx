import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, type Flavor } from "../lib/api";

interface ClubInfo {
  plan: { name: string; price: number; pintsPerMonth: number; renewal: string };
  signedIn: boolean;
  subscription: { status: string; nextPint: string; nextDeliveryDate: string } | null;
}

const Club = () => {
  const [info, setInfo] = useState<ClubInfo | null>(null);
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [selectedFlavor, setSelectedFlavor] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest<ClubInfo>("/api/club"), apiRequest<Flavor[]>("/api/flavors")])
      .then(([club, menu]) => {
        setInfo(club);
        setFlavors(menu.filter((flavor) => flavor.stock > 0));
        if (menu[0]) setSelectedFlavor(String(menu[0].id));
      })
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "Club details are unavailable."));
  }, []);

  const control = async (action: "start" | "skip" | "swap" | "pause" | "resume") => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest<{ status: string; action: string }>("/api/club/control", {
        method: "POST",
        body: JSON.stringify({ action, ...(action === "swap" ? { flavorId: Number(selectedFlavor) } : {}) }),
      });
      setMessage(`Your club is ${result.status}. The ${result.action} request is saved.`);
      const refreshed = await apiRequest<ClubInfo>("/api/club");
      setInfo(refreshed);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The club setting could not be changed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="bg-[#11151f] px-5 py-16 text-[#fbfaf7] sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e9a1b4]">A standing date with the freezer</p>
          <h1 className="display-font mt-3 max-w-3xl text-5xl leading-tight sm:text-6xl">The Pint Club.</h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-[#d3d4d8]">A monthly edit of the flavors we’re happiest to share. Skip, swap, or pause whenever life gets full.</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:px-10">
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Your plan</p>
          <h2 className="display-font mt-2 text-4xl text-[#1d1d18]">{info?.plan.name ?? "The Pint Club"}</h2>
          <p className="mt-4 text-3xl font-semibold text-[#1d1d18]">₹{info?.plan.price ?? 799}<span className="ml-2 text-sm font-normal text-[#68665d]">/ month</span></p>
          <p className="mt-3 text-sm leading-6 text-[#68665d]">{info?.plan.pintsPerMonth ?? 4} pints, on a monthly cadence. Your membership controls are available when signed in.</p>
          {info?.subscription && <p className="mt-3 text-xs font-mono text-[#84364f]">{info.subscription.status.toUpperCase()} · next dispatch {info.subscription.nextDeliveryDate || "to be scheduled"}</p>}
          <div className="mt-8 border-y border-[#e8e4da] py-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Your next pint</p>
            <label className="mt-4 block max-w-sm text-xs font-semibold text-[#68665d]">Swap in a flavor
              <select value={selectedFlavor} onChange={(event) => setSelectedFlavor(event.target.value)} className="mt-2 block w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm text-[#1d1d18]">
                {flavors.map((flavor) => <option key={flavor.id} value={flavor.id}>{flavor.name}</option>)}
              </select>
            </label>
          </div>
          {error && <p role="alert" className="mt-5 text-sm text-[#84364f]">{error}</p>}
          {message && <p role="status" className="mt-5 bg-[#faeaef] px-4 py-3 text-sm text-[#70404f]">{message}</p>}
          {info?.signedIn ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {!info.subscription ? (
                <button type="button" disabled={busy} onClick={() => control("start")} className="bg-[#c64b70] px-5 py-3 text-sm font-bold text-white">Start demo membership</button>
              ) : (
                <>
                  {info.subscription.status === "paused" ? (
                    <button type="button" disabled={busy} onClick={() => control("resume")} className="bg-[#c64b70] px-5 py-3 text-sm font-bold text-white">Resume membership</button>
                  ) : (
                    <>
                      <button type="button" disabled={busy} onClick={() => control("skip")} className="border border-[#d9d4c8] px-5 py-3 text-sm font-semibold">Skip this month</button>
                      <button type="button" disabled={busy} onClick={() => control("swap")} className="bg-[#c64b70] px-5 py-3 text-sm font-bold text-white">Swap flavor</button>
                      <button type="button" disabled={busy} onClick={() => control("pause")} className="border border-[#d9d4c8] px-5 py-3 text-sm font-semibold">Pause membership</button>
                    </>
                  )}
                </>
              )}
            </div>
          ) : <Link to="/login" className="mt-6 inline-block bg-[#c64b70] px-6 py-3 text-sm font-bold text-white">Sign in to manage your club</Link>}
          <p className="mt-5 text-xs leading-5 text-[#898579]">Demo controls save a local subscription preference; billing is not connected.</p>
        </section>
        <aside className="border border-[#e4dfd2] bg-[#f7f4ec] p-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">The little details</p>
          <ul className="mt-5 space-y-4 text-sm leading-6 text-[#5d5b53]">
            <li className="border-b border-[#e4dfd2] pb-4">Four rotating pints chosen from the small-batch menu.</li>
            <li className="border-b border-[#e4dfd2] pb-4">A monthly flavor note from the kitchen.</li>
            <li>Skip or pause without a phone call. This local demo does not charge a payment method.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
};

export default Club;
