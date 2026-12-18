import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  toast: (message: string, type?: Toast['type']) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);
  const { t } = useTranslation();

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    const timer = window.setTimeout(() => remove(id), 3500);
    timers.current.push(timer);
  }, [remove]);

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-400" aria-hidden="true" />,
    error: <XCircle className="h-4 w-4 flex-shrink-0 text-red-400" aria-hidden="true" />,
    info: <Info className="h-4 w-4 flex-shrink-0 text-accent" aria-hidden="true" />,
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-6 z-[100] flex flex-col gap-2 sm:right-6"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto flex min-w-64 max-w-sm items-center gap-3 rounded-xl border border-white/10 bg-foreground px-4 py-3 text-background shadow-2xl"
            style={{ animation: 'slideUp 0.2s ease-out' }}
          >
            {icons[item.type]}
            <span className="flex-1 text-sm leading-snug font-medium">{item.message}</span>
            <button
              type="button"
              onClick={() => remove(item.id)}
              aria-label={t('Close')}
              className="ml-1 text-white/50 transition-colors hover:text-white/80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
