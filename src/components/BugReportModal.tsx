import { AlertCircle, Bug, CheckCircle2, Loader2, Send, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';

type BugCategory = 'data' | 'gameplay' | 'ui' | 'other';
type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

interface BugReportModalProps {
  open: boolean;
  onClose: () => void;
}

const BUG_REPORT_ENDPOINT = '/api/bug-report';

function getGameName(pathname: string): string {
  if (pathname === '/oyun2') return 'Flag Chain (/oyun2)';
  if (pathname === '/oyun3') return 'Country Wordle (/oyun3)';
  if (pathname === '/review') return 'Review (/review)';
  return `Flagsle (${pathname})`;
}

export function BugReportModal({ open, onClose }: BugReportModalProps) {
  const { t, locale } = useI18n();
  const location = useLocation();

  const [category, setCategory] = useState<BugCategory>('data');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && submitState !== 'submitting') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, submitState]);

  useEffect(() => {
    if (open) {
      setSubmitState('idle');
      setErrorMessage(null);
    }
  }, [open]);

  if (!open) return null;

  const categories: { id: BugCategory; label: string }[] = [
    { id: 'data', label: t('bugReport.categories.data') },
    { id: 'gameplay', label: t('bugReport.categories.gameplay') },
    { id: 'ui', label: t('bugReport.categories.ui') },
    { id: 'other', label: t('bugReport.categories.other') },
  ];

  const handleClose = () => {
    if (submitState === 'submitting') return;
    if (submitState === 'success') {
      setDescription('');
      setEmail('');
      setCategory('data');
    }
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmedDescription = description.trim();
    if (trimmedDescription.length < 5) {
      setErrorMessage(t('bugReport.validationMinLength'));
      return;
    }

    setSubmitState('submitting');
    setErrorMessage(null);

    const gameName = getGameName(location.pathname);
    const payload: Record<string, string> = {
      category,
      game: gameName,
      description: trimmedDescription,
      botcheck: '',
    };

    if (email.trim()) {
      payload.email = email.trim();
    }

    if (includeDiagnostics && typeof window !== 'undefined') {
      payload.locale = locale;
      payload.pageUrl = window.location.href;
      payload.viewport = `${window.innerWidth}x${window.innerHeight}`;
      payload.userAgent = window.navigator.userAgent;
    }

    try {
      const response = await fetch(BUG_REPORT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || t('bugReport.errorGeneric'));
      }

      setSubmitState('success');
    } catch {
      setSubmitState('error');
      setErrorMessage(t('bugReport.errorGeneric'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-report-title"
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#fbeae5] text-[#9e3521] flex items-center justify-center shrink-0">
              <Bug className="w-4 h-4" />
            </div>
            <h2
              id="bug-report-title"
              className="font-display text-lg sm:text-xl font-bold text-[#22201d]"
            >
              {t('bugReport.title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitState === 'submitting'}
            aria-label={t('bugReport.closeAria')}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitState === 'success' ? (
          <div className="py-4 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#e6f3eb] text-[#2d7a4d] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#22201d]">
                {t('bugReport.successTitle')}
              </h3>
              <p className="text-sm text-[#4f4940]">{t('bugReport.successDesc')}</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold transition-colors cursor-pointer"
            >
              {t('bugReport.closeAria')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs sm:text-sm text-[#4f4940] leading-relaxed">
              {t('bugReport.subtitle')}
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6359]">
                {t('bugReport.categoryLabel')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((item) => {
                  const selected = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#22201d] text-[#fffdf9] border-[#22201d]'
                          : 'bg-[#f6f1e7] text-[#4f4940] border-[#dfd5c2] hover:bg-[#ede5d5]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bug-description"
                className="block text-xs font-bold uppercase tracking-wider text-[#6b6359]"
              >
                {t('bugReport.descriptionLabel')}
              </label>
              <textarea
                id="bug-description"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                rows={4}
                maxLength={1500}
                required
                placeholder={t('bugReport.descriptionPlaceholder')}
                className="w-full rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] focus:border-[#22201d] focus:bg-[#fffdf9] focus:outline-none px-3.5 py-2.5 text-sm text-[#22201d] placeholder:text-[#8a8073] resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bug-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#6b6359]"
              >
                {t('bugReport.emailLabel')}
              </label>
              <input
                id="bug-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('bugReport.emailPlaceholder')}
                className="w-full rounded-xl bg-[#f6f1e7] border border-[#dfd5c2] focus:border-[#22201d] focus:bg-[#fffdf9] focus:outline-none px-3.5 py-2 text-sm text-[#22201d] placeholder:text-[#8a8073]"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#4f4940] bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeDiagnostics}
                onChange={(e) => setIncludeDiagnostics(e.target.checked)}
                className="mt-0.5 accent-[#22201d] cursor-pointer"
              />
              <span>{t('bugReport.includeDiagnostics')}</span>
            </label>

            {errorMessage && (
              <div className="flex items-start gap-2 rounded-xl bg-[#fbeae5] border border-[#e3b5a8] px-3.5 py-2.5 text-xs sm:text-sm text-[#9e3521]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                disabled={submitState === 'submitting'}
                className="px-4 py-2 rounded-xl bg-[#f6f1e7] hover:bg-[#ede5d5] border border-[#dfd5c2] text-sm font-semibold text-[#4f4940] transition-colors cursor-pointer disabled:opacity-50"
              >
                {t('bugReport.cancel')}
              </button>
              <button
                type="submit"
                disabled={submitState === 'submitting'}
                className="px-4 py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitState === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('bugReport.submitting')}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {t('bugReport.submit')}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
