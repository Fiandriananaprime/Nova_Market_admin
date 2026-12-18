import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe,
  ShieldCheck,
  LayoutDashboard,
  Users,
  Store,
  Settings,
} from "lucide-react";

import { Button, Input } from "../components/ui";
import { useApp } from "../contexts/AppContext";
import { useTranslation } from "react-i18next";
import { LoginRequest } from "../type/auth";
import { login, forgotPassword } from "../api/auth.api";
import { getApiErrorMessage } from "../api/errorMessage";
import { useToast } from "../contexts/ToastContext";
import i18n from "../i18n";
import largeLogo from "../assets/LargeNova.png";
import novaSign from "../assets/NovaSign.png";
import loginPhoto from "../assets/login.jpg";

export default function Login() {
  const navigate = useNavigate();
  const { setUserRole } = useApp();
  const { t } = useTranslation();
  const { toast } = useToast();

  const [form, setForm] = useState<LoginRequest>({
    email: "",
    password: "",
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!form.email.trim() || !form.password.trim()) {
      const message = t("Please enter your email and password.");
      setError(message);
      return;
    }

    setLoading(true);

    try {
      const data = await login({ ...form, email: form.email.trim() });

      /**
       * Admin-only portal.
       * Even if the API returns a valid user with another role,
       * this application must not create a session for that role.
       */
      if (data.user.role !== "admin") {
        const message = t("Access denied. This portal is reserved for administrators.");
        setError(message);
        toast(message, "error");
        return;
      }

      localStorage.setItem("accessToken", data.tokens.accessToken);
      localStorage.setItem("refreshToken", data.tokens.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUserRole("admin");
      toast(t("Signed in successfully."));
      navigate("/admin");
    } catch (caught) {
      console.error("Login failed:", caught);
      const message = getApiErrorMessage(
        caught,
        t("Invalid email or password.")
      );
      setError(message);
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (resetLoading) return;
    setError(null);
    if (!form.email.trim()) {
      setError(t("Please enter your email and password."));
      return;
    }
    setResetLoading(true);
    try {
      await forgotPassword(form.email.trim());
      setResetSent(true);
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          t("Unable to send reset instructions. Please try again.")
        )
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setError(null);
    setForm((prevForm) => ({
      ...prevForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleLanguage = () =>
    void i18n.changeLanguage(i18n.language.startsWith("fr") ? "en" : "fr");

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#16262E] p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(165deg, rgba(22,38,46,0.9) 0%, rgba(22,38,46,0.72) 45%, rgba(0,60,92,0.88) 100%), url("${loginPhoto}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-80 rounded-full bg-[#5ABCB9]/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-2xl bg-white px-3 py-2 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.55)]">
            <img src={largeLogo} alt="NovaMarket" className="h-8 w-auto object-contain" />
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#a7b7c3] uppercase">
            {t("Admin Panel")}
          </span>
        </div>

        <div className="relative z-10 max-w-[440px]">
          <h2 className="font-display text-[clamp(30px,3vw,44px)] leading-[1.1] font-bold break-words">
            {t("Admin Dashboard")}
          </h2>
          <p className="mt-4 max-w-[380px] text-sm leading-7 text-[#a7b7c3]">
            {t("Your trusted multi-vendor marketplace.")}
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              { icon: LayoutDashboard, label: t("Dashboard") },
              { icon: Users, label: t("Users") },
              { icon: Store, label: t("Stores") },
              { icon: Settings, label: t("Settings") },
            ].map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium text-white/85"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#5ABCB9]" aria-hidden="true" />
                <span className="min-w-0 truncate">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4 text-[11px] text-[#8da8b5]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("Admin access only")}</span>
          </span>
          <span className="inline-flex shrink-0 items-center rounded-xl bg-white/90 px-2.5 py-1.5">
            <img src={novaSign} alt="" aria-hidden="true" className="h-6 w-auto object-contain" />
          </span>
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-[100dvh] min-w-0 flex-col px-4 py-5 sm:px-8 sm:py-8 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <div className="flex min-w-0 items-center">
            <img src={largeLogo} alt="NovaMarket" className="h-7 w-auto max-w-[170px] object-contain sm:h-8" />
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            aria-label={t("Language")}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {i18n.language.toUpperCase()}
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-6 sm:py-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t("Admin Panel")}
            </span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
              aria-label={t("Language")}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {i18n.language.toUpperCase()}
            </button>
          </div>

          <div className="w-full min-w-0 rounded-3xl border border-border bg-card p-5 shadow-[0_24px_60px_-24px_rgba(22,38,46,0.25)] sm:p-8">
            <h1 className="font-display text-[clamp(24px,2.6vw,30px)] leading-tight font-bold break-words text-secondary-foreground">
              {resetMode ? t("Forgot password?") : t("Sign in")}
            </h1>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              {resetMode
                ? t("Enter your email to receive reset instructions.")
                : t("Welcome back! Please sign in to continue.")}
            </p>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {resetMode ? (
              <div className="mt-5">
                {resetSent ? (
                  <div className="space-y-4">
                    <p
                      role="status"
                      className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                    >
                      {t("If an account matches this email, reset instructions have been sent.")}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setResetMode(false);
                        setResetSent(false);
                      }}
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      {t("Back to sign in")}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <Input
                      label={t("Email-Adresse-email")}
                      type="email"
                      name="email"
                      placeholder="admin@email.com"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                      icon={<Mail className="h-4 w-4" />}
                    />
                    <Button
                      className="w-full"
                      size="lg"
                      type="submit"
                      loading={resetLoading}
                    >
                      {t("Send reset instructions")}
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(false);
                        setError(null);
                      }}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      {t("Back to sign in")}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5">
                <div className="space-y-4">
                  <Input
                    label={t("Email-Adresse-email")}
                    type="email"
                    name="email"
                    placeholder="admin@email.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="username"
                    required
                    disabled={loading}
                    icon={<Mail className="h-4 w-4" />}
                  />

                  <Input
                    label={t("Password")}
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    icon={<Lock className="h-4 w-4" />}
                    iconRight={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:text-secondary-foreground"
                        aria-label={showPassword ? t("Hide password") : t("Show password")}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />
                </div>

                <div className="mt-3 mb-5 flex flex-wrap items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.remember}
                      onChange={handleChange}
                      name="remember"
                      className="h-4 w-4 rounded border-border text-primary"
                    />
                    <span className="text-xs text-muted-foreground">
                      {t("Remember me")}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setResetSent(false);
                      setError(null);
                    }}
                    className="min-h-9 text-xs font-medium text-primary hover:underline"
                  >
                    {t("Forgot password?")}
                  </button>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  type="submit"
                  loading={loading}
                  disabled={loading}
                >
                  {loading ? t("Signing in...") : t("Sign-in-Se-connecter")}
                </Button>
              </form>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            {t("Admin access only")}
          </p>
        </div>
      </div>
    </div>
  );
}
