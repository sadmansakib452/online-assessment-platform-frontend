import { useEffect, useState, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { EmployerShell } from "@/app/components/employer/EmployerShell";
import { useAuth } from "@/app/auth/AuthContext";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    const from = (location.state as any)?.from as string | undefined;
    navigate(from ?? "/dashboard", { replace: true });
  }, [isAuthenticated, location.state, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      const from = (location.state as any)?.from as string | undefined;
      navigate(from ?? "/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <EmployerShell navbarLabel="Akij Resource" showUser={false}>
      <div className="flex items-center justify-center py-10 sm:py-[60px] px-4">
        <div className="w-full max-w-[571px] flex flex-col gap-[24px]">
          <h1 className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[24px] text-[#334155] text-center">
            Sign In
          </h1>
          
          <form onSubmit={handleSubmit} className="bg-white rounded-[16px] border border-[#e5e7eb] p-[24px] flex flex-col gap-[24px]">
            {errorMessage ? (
              <div className="rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[10px] text-[#991b1b] text-[14px]">
                {errorMessage}
              </div>
            ) : null}

            {/* Email Field */}
            <div className="flex flex-col gap-[12px]">
              <p className="font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#334155]">
                Email
              </p>
              <div className="bg-white rounded-[8px] border border-[#e5e7eb] p-[12px]">
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your primary email address"
                  className="w-full font-['Inter:Regular',sans-serif] text-[14px] text-[#334155] placeholder:text-[#94a3b8] outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-[12px]">
              <p className="font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#334155]">
                Password
              </p>
              <div className="bg-white rounded-[8px] border border-[#e5e7eb] p-[12px] flex items-center gap-[10px]">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full font-['Inter:Regular',sans-serif] text-[14px] text-[#334155] placeholder:text-[#94a3b8] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="shrink-0 size-[24px] flex items-center justify-center text-[#94a3b8] hover:text-[#64748b] transition-colors"
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </div>

            {/* Switch login (left) / Forget Password (right) */}
            <div className="flex flex-col gap-[10px] sm:flex-row sm:items-center sm:justify-between">
              <Link
                to="/candidate"
                className="font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#6633ff] hover:text-[#5522dd] transition-colors"
              >
                Are you a candidate? Sign in here
              </Link>
              <button
                type="button"
                className="text-left sm:text-right font-['Inter:Medium',sans-serif] font-medium text-[14px] text-[#334155] hover:text-[#6633ff] transition-colors"
              >
                Forget Password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#6633ff] rounded-[12px] px-[32px] py-[12px] flex items-center justify-center hover:bg-[#5522dd] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="font-['Inter:Semi_Bold',sans-serif] font-semibold text-[16px] text-white">
                {isSubmitting ? "Submitting..." : "Submit"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </EmployerShell>
  );
}
