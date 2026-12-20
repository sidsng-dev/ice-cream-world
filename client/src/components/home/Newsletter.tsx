import { useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { apiRequest } from "../../lib/api";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      const result = await apiRequest<{ message: string }>("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(result.message);
      setEmail("");
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "The signup could not be saved.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-[#e8e4da] bg-[#fbfaf7] px-5 py-16 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-5xl overflow-hidden bg-[#b84d63] px-6 py-12 text-center sm:px-10 lg:px-16">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border border-white/40 text-white">
          <Mail size={26} />
        </div>

        <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-pink-100">
          Stay in the loop
        </p>

        <h2 className="display-font mt-2 text-4xl text-white sm:text-5xl">
          A note from the scoop shop
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-pink-100 sm:text-base">
          Join the local scoop-shop list for new flavours and offers. Email
          delivery is not connected in this demo.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <div className="flex flex-1 items-center bg-white px-4">
            <Mail size={18} className="shrink-0 text-gray-400" />

            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email address"
              className="w-full bg-transparent px-3 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              aria-label="Email address"
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-[#c64b70] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#a83f60]"
          >
            {submitting ? "Saving…" : "Subscribe"}
            <ArrowRight size={17} />
          </button>
        </form>

        {message && (
          <p role="status" className="mt-4 text-sm font-medium text-white">
            {message}
          </p>
        )}

        <p className="mt-5 text-xs text-pink-100">Your address is saved locally, not sent to an email service.</p>
      </div>
    </section>
  );
};

export default Newsletter;