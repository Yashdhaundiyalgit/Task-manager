import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { analyzePassword } from "../utils/passwordStrength";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const showRequirements = form.password.length > 0;
  const { checks, meetsAll } = useMemo(() => {
    const a = analyzePassword(form.password);
    return { checks: a.checks, meetsAll: a.meetsAll };
  }, [form.password]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!meetsAll) {
      toast.error("Password must meet all requirements below");
      return;
    }

    setLoading(true);
    try {
      await signup(form);
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const RequirementRow = ({ ok, text }) => (
    <li className="flex items-start gap-2 py-1 text-sm text-slate-600">
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
          ok ? "border-green-600 bg-green-600 text-white" : "border-slate-300 bg-white"
        }`}
      >
        {ok ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
      </span>
      {text}
    </li>
  );

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-gray-500 ";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Add your details below.</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 ">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="signup-name" className="mb-1 block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                id="signup-name"
                type="text"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                className={inputCls}
                required
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                className={inputCls}
                required
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  className={`${inputCls} pr-20`}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {showRequirements && (
                <>
                  <p className="mb-2 mt-3 text-xs font-medium text-slate-500">Password must include:</p>
                  <ul className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <RequirementRow ok={checks.minLength} text="At least 6 characters" />
                    <RequirementRow ok={checks.uppercase} text="One uppercase letter" />
                    <RequirementRow ok={checks.number} text="One number" />
                    <RequirementRow ok={checks.special} text="One special character (e.g. ! @ #)" />
                  </ul>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !meetsAll}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating…
                </span>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-indigo-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
