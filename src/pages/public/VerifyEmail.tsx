import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Button, Input } from "../../components/ui";
import { verifyEmail } from "../../api/auth.api";
import { getApiErrorMessage } from "../../api/errorMessage";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { t } = useApp();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!/^\\d{6}$/.test(code)) {
      setError(t("Enter the six-digit verification code.", "Saisissez le code de vérification à six chiffres."));
      return;
    }
    setLoading(true);
    try {
      await verifyEmail(code);
      toast(t("Email verified. You can now sign in.", "Email vérifié. Vous pouvez maintenant vous connecter."));
      navigate("/login");
    } catch (verificationError) {
      const message = getApiErrorMessage(verificationError, t("The verification code is invalid or expired.", "Le code de vérification est invalide ou expiré."));
      setError(message);
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h1 className="text-xl font-bold text-foreground">{t("Verify your email", "Vérifiez votre email")}</h1>
        <p className="text-sm text-muted-foreground">{t("Enter the six-digit code sent to the email address used during registration.", "Saisissez le code à six chiffres envoyé à l'adresse utilisée lors de l'inscription.")}</p>
        <Input value={code} onChange={(event) => setCode(event.target.value.replace(/\\D/g, "").slice(0, 6))} label={t("Verification code", "Code de vérification")} placeholder="000000" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button type="submit" className="w-full" loading={loading}>{t("Verify email", "Vérifier l'email")}</Button>
        <p className="text-center text-sm text-muted-foreground"><Link to="/register" className="hover:underline">{t("Back to registration", "Retour à l'inscription")}</Link></p>
      </form>
    </div>
  );
}
