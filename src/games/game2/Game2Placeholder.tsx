import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Game2Placeholder() {
  return (
    <main className="max-w-2xl mx-auto px-6 py-16 text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#ede5d5] border border-[#dfd5c2] flex items-center justify-center mx-auto text-[#22201d]">
        <Sparkles className="w-6 h-6" />
      </div>
      <h1 className="font-display text-3xl font-bold text-[#22201d]">2. Oyun Yakında</h1>
      <p className="text-sm text-[#6b6359] leading-relaxed">
        195 ülkelik bayrak veri tabanı, arama motoru ve kategori karşılaştırma çekirdeği
        (<code className="px-1.5 py-0.5 rounded bg-[#ede5d5]">src/core/</code>) ikinci oyun için
        ortak altyapı olarak hazırlandı.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22201d] text-[#fffdf9] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          1. Oyuna Dön (Bayrak Wordle)
        </Link>
      </div>
    </main>
  );
}
