import { useEffect, useState } from 'react';
import { Button, ComingSoon, Input, Toggle } from '../../components/ui';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';
import {
  defaultPlatformSettings,
  getPlatformSettings,
  updatePlatformSettings,
  type PlatformSettings,
} from '../../api/platformSettings.api';
import { getApiErrorMessage, isNotImplementedError } from '../../api/errorMessage';

export default function AdminSettings() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [settings, setSettings] = useState<PlatformSettings>(defaultPlatformSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getPlatformSettings()
      .then((data) => {
        if (!active) return;
        if (data) {
          setSettings({ ...defaultPlatformSettings, ...data });
        } else {
          setNotConfigured(true);
        }
      })
      .catch((caught) => {
        if (!active) return;
        if (isNotImplementedError(caught)) {
          setUnavailable(true);
        } else {
          setError(getApiErrorMessage(caught, t('Unable to load settings.')));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [t]);

  const commissionRate = Number(settings.commissionRate) || 0;
  const exampleSale = 100000;
  const commission = exampleSale * (commissionRate / 100);
  const sellerReceives = exampleSale - commission;

  const update = <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-4 rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 font-display font-semibold text-secondary-foreground">{title}</h2>
      {children}
    </div>
  );

  const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-center justify-between border-b border-border py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium text-secondary-foreground">{value}</span>
    </div>
  );

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await updatePlatformSettings({
        ...settings,
        platformName: settings.platformName.trim(),
        commissionRate: Number(settings.commissionRate),
        defaultDeliveryFee: Number(settings.defaultDeliveryFee),
      });
      setSettings({ ...defaultPlatformSettings, ...saved });
      setNotConfigured(false);
      toast(t('Settings saved successfully.'));
    } catch (caught) {
      if (isNotImplementedError(caught)) {
        setUnavailable(true);
      } else {
        const message = getApiErrorMessage(caught, t('Unable to save settings.'));
        setError(message);
        toast(message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (unavailable) {
    return (
      <div className="max-w-2xl">
        <h1 className="mb-6 font-display text-xl font-bold text-secondary-foreground">
          {t('Platform Settings')}
        </h1>
        <ComingSoon
          title={t('Coming soon')}
          description={t('Platform settings are not available yet.')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 font-display text-xl font-bold text-secondary-foreground">
        {t('Platform Settings')}
      </h1>

      {loading && (
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          {t('Loading settings...')}
        </p>
      )}

      {notConfigured && !loading && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-border bg-muted/50 p-3 text-sm text-muted-foreground"
        >
          {t('No platform settings saved yet. The values below are defaults.')}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <Section title={t('General')}>
        <div className="space-y-3">
          <Input
            label={t('Platform name')}
            value={settings.platformName}
            onChange={(event) => update('platformName', event.target.value)}
            disabled={loading || saving}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="platform-default-language"
                className="mb-1 block text-sm font-medium text-secondary-foreground"
              >
                {t('Default language')}
              </label>
              <select
                id="platform-default-language"
                value={settings.defaultLanguage}
                onChange={(event) => update('defaultLanguage', event.target.value)}
                disabled={loading || saving}
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
            <Input
              label={t('Timezone')}
              value={settings.timezone}
              onChange={(event) => update('timezone', event.target.value)}
              disabled={loading || saving}
            />
          </div>
        </div>
      </Section>

      <Section title={t('Commission settings')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="platform-commission-rate"
                className="mb-1 block text-sm font-medium text-secondary-foreground"
              >
                {t('Default commission rate (%)')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="platform-commission-rate"
                  type="range"
                  min={0}
                  max={30}
                  value={commissionRate}
                  onChange={(event) => update('commissionRate', Number(event.target.value))}
                  disabled={loading || saving}
                  className="flex-1 accent-primary"
                />
                <span className="w-12 text-center font-display text-lg font-bold text-primary">
                  {commissionRate}%
                </span>
              </div>
            </div>
            <Input
              label={t('Default delivery fee (Ar)')}
              type="number"
              min={0}
              value={settings.defaultDeliveryFee}
              onChange={(event) => update('defaultDeliveryFee', Number(event.target.value))}
              disabled={loading || saving}
            />
          </div>
          <div className="rounded-xl bg-secondary p-4">
            <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('Example calculation')}
            </div>
            <Row label={t('Seller sale')} value="100,000 Ar" />
            <Row
              label={`${t('Platform commission')} (${commissionRate}%)`}
              value={`${commission.toLocaleString('fr-MG')} Ar`}
            />
            <Row label={t('Seller receives')} value={`${sellerReceives.toLocaleString('fr-MG')} Ar`} />
          </div>
        </div>
      </Section>

      <Section title={t('Security')}>
        <div className="space-y-4">
          {(
            [
              {
                key: 'maintenanceMode',
                label: t('Maintenance mode'),
                description: t('Only administrators can access the platform.'),
              },
              {
                key: 'allowNewRegistrations',
                label: t('Allow new registrations'),
                description: t('New buyers can create an account.'),
              },
              {
                key: 'allowNewSellerApplications',
                label: t('Allow new seller applications'),
                description: t('Sellers can submit a new application.'),
              },
              {
                key: 'requireSellerApproval',
                label: t('Manual seller approval'),
                description: t('New sellers must be approved by admins.'),
              },
              {
                key: 'requireProductModeration',
                label: t('Product moderation'),
                description: t('New products must be approved before going live.'),
              },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-secondary-foreground">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.description}</div>
              </div>
              <Toggle
                label={item.label}
                checked={Boolean(settings[item.key])}
                disabled={loading || saving}
                onChange={(value) => update(item.key, value)}
              />
            </div>
          ))}
        </div>
      </Section>

      <Button size="lg" loading={saving} disabled={loading || saving} onClick={() => void handleSave()}>
        {t('Save settings')}
      </Button>
    </div>
  );
}
