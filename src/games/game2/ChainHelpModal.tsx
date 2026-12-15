import { X } from 'lucide-react';

interface ChainHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChainHelpModal({ open, onClose }: ChainHelpModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffdf9] border border-[#cfc3ac] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ece4d4] pb-3">
          <h2 className="font-display text-xl font-bold text-[#22201d]">
            Bayrak Zinciri — Nasıl Oynanır?
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#ede5d5] text-[#6b6359] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4f4940] leading-relaxed">
          <strong>Başlangıç</strong> bayrağından yola çıkarak her adımda ortak özelliklere sahip
          başka bir ülke bayrağına geçip <strong>Hedef</strong> bayrağa ulaşmaya çalışın.
        </p>

        <ul className="text-xs text-[#4f4940] space-y-2.5 bg-[#f6f1e7] border border-[#dfd5c2] rounded-xl p-4">
          <li>
            <strong>• En Az 2 Farklı Kategoride Ortaklık:</strong> Bir bayraktan diğerine
            geçebilmek için <strong>Renk</strong>, <strong>Biçim</strong> ve{' '}
            <strong>Sembol</strong> kategorilerinden <strong>en az 2 tanesinde</strong> ortak
            özellik bulunmalıdır. Bölge/kıta dikkate alınmaz.
          </li>
          <li>
            <strong>• Tek Kategori Yetmez:</strong> İki bayrağın sadece renkleri ortak olsa (örneğin
            ikisi de kırmızı ve beyaz içerse) bile biçim veya sembol ortaklığı yoksa geçiş yapılamaz.
            İki bayrakta da <strong>Sembol yok</strong> olması ortak sembol sayılmaz.
          </li>
          <li>
            <strong>• Örnek Geçiş:</strong> <em>Renk + Biçim</em> (örn. Kırmızı + Yatay Şerit),{' '}
            <em>Renk + Sembol</em> (örn. Beyaz + Yıldız) veya <em>Biçim + Sembol</em> (örn. Düz
            Zemin + Hilal) ortaklığı geçerlidir.
          </li>
          <li>
            <strong>• Otomatik Hedef Bağlantısı:</strong> Yazdığın bayrak hedef bayrakla en az 2
            kategoride eşleşiyorsa hedef bayrağı ayrıca yazmana gerek kalmaz; zincir otomatik olarak
            tamamlanır.
          </li>
          <li>
            <strong>• Başlangıç ve Hedef Seçimi:</strong> En kısa çözümü en az{' '}
            <strong>2 ara bayrak</strong> gerektiren çiftler seçilir.
          </li>
          <li>
            <strong>• Geri Al:</strong> İstediğiniz zaman son adımı geri alıp farklı bir yoldan
            deneyebilirsiniz.
          </li>
        </ul>
      </div>
    </div>
  );
}
