import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Building2, FileText, MapPin } from "lucide-react";
import { Button, Input } from "../../components/ui";
import { getMe, registerSeller } from "../../api/auth.api";
import type { AuthUser, RegisterSellerRequest, SellerDocumentType } from "../../type/auth";
import { getApiErrorMessage } from "../../api/errorMessage";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";
const documentTypes: Array<{ value: SellerDocumentType; label: string }> = [
  { value: "identity", label: "Identity document" },
  { value: "business_registration", label: "Business registration" },
  { value: "tax_document", label: "Tax document" },
  { value: "bank_account", label: "Bank account document" },
];
export default function RegisterSeller({ onBack }: { onBack?: () => void }) {
  const navigate = useNavigate();
  const { t } = useApp();
  const { toast } = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", location: "", businessType: "individual" as "individual" | "company",
    documentType: "identity" as SellerDocumentType, fileUrl: "",
  });
  useEffect(() => {
    let active = true;
    getMe().then((currentUser) => { if (active) setUser(currentUser); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, []);
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!user) {
      setError(t("Sign in before submitting a seller application.", "Connectez-vous avant de soumettre une candidature vendeur."));
      return;
    }
    const fileUrl = form.fileUrl.trim();
    if (!form.name.trim() || !form.location.trim() || !fileUrl) {
      setError(t("Complete all required fields.", "Veuillez remplir tous les champs obligatoires."));
      return;
    }
    const payload: RegisterSellerRequest = {
      store: { name: form.name.trim(), location: form.location.trim(), businessType: form.businessType,
        documents: [{ type: form.documentType, fileUrl }] },
    };
    setLoading(true);
    try {
      const result = await registerSeller(payload);
      if (result.status === "pending") {
        toast(t("Your seller application has been submitted.", "Votre candidature vendeur a été envoyée."));
        navigate("/received");
      } else {
        setError(t("The application was not submitted. Please check its current status.", "La candidature n'a pas été envoyée. Vérifiez son statut."));
      }
    } catch (submitError) {
      const message = getApiErrorMessage(submitError, t("Unable to submit the seller application.", "Impossible de soumettre la candidature vendeur."));
      setError(message); toast(message, "error");
    } finally { setLoading(false); }
  };
  if (checkingSession) return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">{t("Checking your session...", "Vérification de votre session...")}</div>;
  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <h1 className="text-xl font-bold text-foreground">{t("Sign in to apply as a seller", "Connectez-vous pour devenir vendeur")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("Seller applications require an authenticated account. Create a buyer account first, verify your email, then sign in.", "Une candidature vendeur exige un compte connecté. Créez d'abord un compte acheteur, vérifiez votre email, puis connectez-vous.")}</p>
        <Link to="/login" className="mt-5 inline-flex"><Button>{t("Sign in", "Se connecter")}</Button></Link>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold font-display text-foreground mb-1">{t("Seller application", "Candidature vendeur")}</h1>
          <p className="text-sm text-muted-foreground">{user.email || user.phone}</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
          <Input value={form.name} label={t("Store name", "Nom de la boutique")} placeholder="My Store MG" icon={<Building2 className="w-4 h-4" />} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <Input value={form.location} label={t("Location", "Localisation")} placeholder="Antananarivo" icon={<MapPin className="w-4 h-4" />} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t("Business type", "Type d'entreprise")}</label>
            <select value={form.businessType} onChange={(event) => setForm((current) => ({ ...current, businessType: event.target.value as "individual" | "company" }))} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
              <option value="individual">{t("Individual", "Particulier")}</option><option value="company">{t("Company", "Entreprise")}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">{t("Document type", "Type de document")}</label>
            <select value={form.documentType} onChange={(event) => setForm((current) => ({ ...current, documentType: event.target.value as SellerDocumentType }))} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
              {documentTypes.map((document) => <option key={document.value} value={document.value}>{document.label}</option>)}
            </select>
          </div>
          <Input value={form.fileUrl} label={t("Firebase Storage object path", "Chemin du document dans Firebase Storage")} placeholder={`seller-kyc/${user.id ?? user.userId}/identity/document.pdf`} icon={<FileText className="w-4 h-4" />} onChange={(event) => setForm((current) => ({ ...current, fileUrl: event.target.value }))} />
          <p className="text-xs text-muted-foreground">{t("Upload the file to your own seller-kyc folder in Firebase Storage first. Enter its object path, not a download URL. The API verifies ownership and file metadata.", "Téléversez d'abord le fichier dans votre dossier seller-kyc sur Firebase Storage. Saisissez son chemin d'objet, pas une URL de téléchargement. L'API vérifie la propriété et les métadonnées du fichier.")}</p>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" size="lg" loading={loading}>{t("Submit application", "Soumettre la candidature")}</Button>
        </form>
        {onBack && <button type="button" onClick={onBack} className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground">← {t("Back", "Retour")}</button>}
      </div>
    </div>
  );
}
