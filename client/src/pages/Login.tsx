import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";
import { useCart } from "../context/useCart";

const Login = () => {
  const navigate = useNavigate();
  const { mergeGuestCart } = useCart();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const { user } = await apiRequest<{ user: { id: string } }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await mergeGuestCart(user.id);
      setNotice("You're signed in. Your saved scoops are ready.");
      navigate("/cart");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-[#f4efe3] px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <div className="mx-auto grid max-w-[1050px] border border-[#e4dfd2] bg-[#fbfaf7] md:grid-cols-2">
        <div className="relative hidden min-h-[570px] overflow-hidden md:block">
          <img
            src="https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1000&q=85"
            alt="A bowl of ice cream with chocolate sauce"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1d1d18]/20" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em]">
              Welcome back
            </p>
            <p className="display-font mt-3 text-4xl leading-tight">
              Your next favourite is waiting.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-11">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            Your account
          </p>
          <h1 className="display-font mt-3 text-4xl text-[#1d1d18] sm:text-5xl">
            Good to see you.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68665d]">
            Sign in to pick up where you left off.
          </p>

          {error && (
            <p role="alert" className="mt-6 border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="mt-6 border-l-2 border-[#a33c55] bg-[#f7f4ec] px-4 py-3 text-sm leading-6 text-[#5d5b53]"
            >
              {notice}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold text-[#393830]"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-semibold text-[#393830]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#898579] hover:text-[#a33c55]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#c64b70] py-3.5 text-sm font-bold text-white transition hover:bg-[#a83f60]"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#68665d]">
            New around here?{" "}
            <Link
              to="/register"
              className="font-bold text-[#a33c55] underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
          <Link
            to="/menu"
            className="mt-5 text-center text-xs font-semibold text-[#77746a] hover:text-[#a33c55]"
          >
            Continue browsing without signing in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
