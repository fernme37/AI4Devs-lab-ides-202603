import { NoticeTone } from '../types/ats';

interface NotificationProps {
  message: string;
  tone: NoticeTone;
  onDismiss: () => void;
}

/**
 * Floating notification for API and browser validation feedback.
 */
export function Notification({ message, tone, onDismiss }: NotificationProps) {
  const toneClass =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : tone === 'error'
        ? 'border-rose-200 bg-rose-50 text-rose-900'
        : 'border-sky-200 bg-sky-50 text-sky-900';

  return (
    <div className={`fixed right-4 top-4 z-50 max-w-sm rounded-lg border px-4 py-3 shadow-soft ${toneClass}`} role="status">
      <div className="flex items-start gap-3">
        <p className="text-sm font-medium">{message}</p>
        <button className="rounded px-2 text-lg leading-none hover:bg-white/70" onClick={onDismiss} aria-label="Dismiss notification">
          x
        </button>
      </div>
    </div>
  );
}
