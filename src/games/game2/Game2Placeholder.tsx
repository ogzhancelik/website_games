import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ALL_FLAGS } from '../../core/flags';
import { useI18n } from '../../i18n';

export function Game2Placeholder() {
  const { t } = useI18n();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16 text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#ede5d5] border border-[#dfd5c2] flex items-center justify-center mx-auto text-[#22201d]">
        <Sparkles className="w-6 h-6" />
      </div>
      <h1 className="font-display text-3xl font-bold text-[#22201d]">
        {t('chain.placeholder.title')}
      </h1>
      <p className="text-sm text-[#6b6359] leading-relaxed">
        {t('chain.placeholder.bodyPrefix', { count: ALL_FLAGS.length })}
        <code className="px-1.5 py-0.5 rounded bg-[#ede5d5]">src/core/</code>
        {t('chain.placeholder.bodySuffix')}
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22201d] text-[#fffdf9] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('chain.placeholder.backToGame1')}
        </Link>
      </div>
    </main>
  );
}
