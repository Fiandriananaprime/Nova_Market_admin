import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import {
  LayoutDashboard,
  Users,
  Package,
  Store,
  ShoppingCart,
  CreditCard,
  Tag,
  BarChart3,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  LogOut,
  UserCheck,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useApp } from '../contexts/AppContext';
import { logout } from '@/api/auth.api';
import { useToast } from '../contexts/ToastContext';
import Logo from '../assets/NovaLogo.png';
import i18n from '../i18n';
import { useTranslation } from 'react-i18next';

type StoredAdmin = { name?: string; firstName?: string; lastName?: string; email?: string };

const readStoredAdmin = (): StoredAdmin => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as StoredAdmin) : {};
  } catch {
    return {};
  }
};

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const { setUserRole } = useApp();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);

  const admin = useMemo(readStoredAdmin, []);
  const adminName =
    admin.name ||
    [admin.firstName, admin.lastName].filter(Boolean).join(' ') ||
    t('Administrator');
  const adminInitial = adminName.trim().charAt(0).toUpperCase() || 'A';

  const navItems = [
    { icon: <LayoutDashboard className="h-4.5 w-4.5" />, label: t('Dashboard'), to: '/admin' },
    { icon: <Users className="h-4.5 w-4.5" />, label: t('Users'), to: '/admin/users' },
    { icon: <UserCheck className="h-4.5 w-4.5" />, label: t('Seller Applications'), to: '/admin/sellers/applications' },
    { icon: <Package className="h-4.5 w-4.5" />, label: t('Products'), to: '/admin/products' },
    { icon: <Store className="h-4.5 w-4.5" />, label: t('Stores'), to: '/admin/sellers' },
    { icon: <ShoppingCart className="h-4.5 w-4.5" />, label: t('Orders'), to: '/admin/orders' },
    { icon: <CreditCard className="h-4.5 w-4.5" />, label: t('Payments'), to: '/admin/payments' },
    { icon: <Tag className="h-4.5 w-4.5" />, label: t('Promotions'), to: '/admin/promotions' },
    { icon: <BarChart3 className="h-4.5 w-4.5" />, label: t('Reports'), to: '/admin/reports' },
    { icon: <Settings className="h-4.5 w-4.5" />, label: t('Settings'), to: '/admin/settings' },
  ];

  const isNavItemActive = (to: string) => {
    if (to === '/admin' || to === '/admin/sellers') return location.pathname === to;
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    if (logoutPending) return;
    setLogoutPending(true);
    try {
      await logout();
      toast(t('You have been signed out.'));
      navigate('/');
    } finally {
      setUserRole(null);
      setLogoutPending(false);
    }
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex h-full flex-col bg-[#16262E] text-[#F5EFFF] ${mobile ? 'w-full' : 'w-56'}`}>
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary-foreground">
          <img src={Logo} alt="Nova Market" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-sm font-bold">Nova Market</div>
          <div className="text-[10px] text-[#8da8b5]">{t('Admin Panel')}</div>
        </div>
        {mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('Close menu')}
            className="rounded-lg p-2 text-[#8da8b5] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label={t('Main navigation')}>
        {navItems.map((item) => {
          const active = isNavItemActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => mobile && setSidebarOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#5ABCB9] text-[#16262E]'
                  : 'text-[#8da8b5] hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-1 flex items-center gap-2.5 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0077B6] text-sm font-bold text-white">
            {adminInitial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{adminName}</div>
            <div className="truncate text-xs text-[#8da8b5]">{admin.email ?? 'Super Admin'}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={logoutPending}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#8da8b5] transition-colors hover:bg-white/10 hover:text-red-400 disabled:opacity-50"
        >
          {logoutPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          {t('Logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:text-xs focus:font-semibold focus:text-white"
      >
        {t('Skip to main content')}
      </a>

      <aside className="hidden flex-shrink-0 flex-col md:flex">
        <Sidebar />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={t('Main navigation')}>
          <button
            type="button"
            aria-label={t('Close menu')}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex w-64 max-w-[82vw] flex-col shadow-2xl animate-fade-in">
            <Sidebar mobile />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 flex-shrink-0 items-center gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-6">
          <button
            type="button"
            aria-label={t('Open menu')}
            aria-expanded={sidebarOpen}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="hidden truncate font-display text-sm font-semibold text-secondary-foreground sm:block">
              {navItems.find((i) => isNavItemActive(i.to))?.label || t('Admin Dashboard')}
            </h1>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="relative">
              <Globe className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select
                aria-label={t('Language')}
                value={i18n.language.startsWith('fr') ? 'fr' : 'en'}
                onChange={(e) => void i18n.changeLanguage(e.target.value)}
                className="cursor-pointer appearance-none rounded-lg border border-border bg-card py-2 pr-7 pl-8 text-xs font-medium text-foreground outline-none transition-colors hover:bg-secondary focus:border-primary sm:text-sm"
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label={t('Toggle theme')}
              title={t('Toggle theme')}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <div className="ml-1 flex items-center gap-2 border-l border-border pl-2 sm:pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0077B6] text-sm font-bold text-white">
                {adminInitial}
              </div>
              <span className="hidden max-w-32 truncate text-sm font-medium text-secondary-foreground sm:block">
                {adminName}
              </span>
            </div>
          </div>
        </header>

        <main id="admin-main-content" tabIndex={-1} className="flex-1 overflow-y-auto p-4 outline-none sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
