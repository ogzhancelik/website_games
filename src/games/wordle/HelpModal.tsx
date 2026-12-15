import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 shadow-2xl space-y-3.5 sm:space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#22201d]">
            Nasıl Oynanır? (Kurallar)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4f4940] leading-relaxed">
          Gizli ülke bayrağını <strong>8 tahminde</strong> bulmaya çalışın. Her tahmininizden sonra
          6 sütunun rengi hedefe ne kadar yaklaştığınızı gösterir:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
          <div className="rounded-xl bg-[#2d7a4d] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">Yeşil</div>
            Özellik hedef bayrakla birebir aynı.
          </div>
          <div className="rounded-xl bg-[#de9e24] text-[#1f180c] p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">Sarı</div>
            Ortak eleman var (örn. <strong>"2 ortak"</strong>) veya yakın kategori.
          </div>
          <div className="rounded-xl bg-[#c44932] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">Kırmızı</div>
            Ortak özellik yok.
          </div>
          <div className="rounded-xl bg-[#7c766e] text-white p-2.5 sm:p-3">
            <div className="font-bold text-sm mb-0.5">Gri (Sayılar)</div>
            Sayı farklı; ok hedef yönünü gösterir.
          </div>
        </div>

        <ul className="text-xs text-[#4f4940] space-y-2 bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-3.5 sm:p-4">
          <li>
            <strong>• Arma Tek Parça Kuralı:</strong> Bayrakta devlet arması varsa yalnızca{' '}
            <em>Arma</em> (1 sembol) olarak kabul edilir; armanın içindeki küçük renkler ve
            figürler ayrıca sayılmaz.
          </li>
          <li>
            <strong>• Yön Okları (↑ / ↓):</strong> Renk Sayısı ve Sembol Sayısı kutuları doğruysa{' '}
            <strong>Yeşil</strong>, yanlışsa <strong>Gri</strong> yanar ve ok hedef yönünü gösterir.
          </li>
          <li>
            <strong>• Biçim Aileleri:</strong> Yatay/dikey şeritlerde şerit sayısı önemsenmez.
            Yatay, dikey ve çapraz şeritler aynı ailededir (birbirine <strong>Sarı</strong> verir);
            haç türleri de kendi aralarında sarı verir.
          </li>
        </ul>
      </div>
    </div>
  );
}
