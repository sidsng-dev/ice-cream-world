import { useState, type FormEvent } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";
import { useCart } from "../context/useCart";

const Register = () => {
  const navigate = useNavigate();
  const { mergeGuestCart } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setNotice("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 10) {
      setError("Password must contain at least 10 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await apiRequest<{ user: { id: string } }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      await mergeGuestCart(user.id);
      setNotice("Your account is ready. Your saved scoops are here.");
      navigate("/cart");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Account creation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#f4efe3] px-5 py-12 sm:px-8">
      <div className="w-full max-w-lg">

        {/* Card */}
        <div className="border border-[#e4dfd2] bg-[#fbfaf7] p-7 sm:p-10">

          {/* Header */}
          <div className="text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#dfd5c1] bg-[#f4efe3]">
              <UserPlus
                size={28}
                className="text-[#a33c55]"
              />
            </div>

            <h1 className="display-font mt-5 text-4xl text-[#1d1d18]">
              {submitting ? "Creating account…" : "Create Account"}
            </h1>

            <p className="mt-2 text-sm text-[#68665d]">
              A little sweetness is better when you know where to find it.
            </p>

          </div>

          {/* Error */}
          {error && (
            <div role="alert" className="mt-6 border-l-2 border-red-500 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}
          {notice && (
            <p role="status" className="mt-6 border-l-2 border-[#c64b70] bg-[#faeaef] px-4 py-3 text-sm leading-6 text-[#70404f]">
              {notice}
            </p>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-5"
          >

            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#393830]"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Enter your name"
                className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm text-[#1d1d18] outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm text-[#1d1d18] outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Create a password"
                  className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 pr-12 text-sm text-[#1d1d18] outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#898579] transition hover:text-[#a33c55]"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Repeat your password"
                  className="w-full border border-[#d9d4c8] bg-transparent px-4 py-3 pr-12 text-sm text-[#1d1d18] outline-none transition placeholder:text-[#989487] focus:border-[#a33c55]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#898579] transition hover:text-[#a33c55]"
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-[#c64b70] py-3.5 text-sm font-bold text-white transition hover:bg-[#a83f60]"
            >
              Create Account
            </button>

          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-[#68665d]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[#a33c55] underline underline-offset-4"
            >
              Login
            </Link>
          </p>
          <Link to="/menu" className="mt-5 block text-center text-xs font-semibold text-[#77746a] hover:text-[#a33c55]">
            Continue browsing without an account
          </Link>

        </div>

      </div>
    </div>
  );
};

export default Register;