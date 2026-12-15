import { CheckCircle2, Flag as FlagIcon, LayoutGrid, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { SharedFeatures } from '../../core/flagChain';
import { COLOR_META, LAYOUT_LABELS, SYMBOL_LABELS } from '../../core/labels';
import type { Flag, FlagColor, FlagSymbol, Layout } from '../../core/types';
import { useChainStore } from './store';

type CategoryKind = 'colors' | 'layouts' | 'symbols';

const CATEGORY_STROKE: Record<CategoryKind, string> = {
  colors: '#4a443c',
  layouts: '#5a7ea3',
  symbols: '#c48f1d',
};

function ColorSwatch({ color, size = 'md' }: { color: FlagColor; size?: 'sm' | 'md' }) {
  const meta = COLOR_META[color];
  const sizeClass = size === 'sm' ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-4 h-4 sm:w-[18px] sm:h-[18px]';
  return (
    <span
      title={meta.tr}
      aria-label={meta.tr}
      className={`${sizeClass} inline-block rounded-full shrink-0 shadow-2xs`}
      style={{
        backgroundColor: meta.hex,
        border: meta.borderHex ? `1.5px solid ${meta.borderHex}` : '1px solid rgba(0,0,0,0.16)',
      }}
    />
  );
}

function LayoutPill({ layout }: { layout: Layout }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3f9] border border-[#c3d5e8] px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-[#233b54] shadow-2xs whitespace-nowrap">
      <LayoutGrid className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#4b6f94] shrink-0" />
      {LAYOUT_LABELS[layout]}
    </span>
  );
}

function SymbolPill({ symbol }: { symbol: FlagSymbol }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#fdf4da] border border-[#e7cc7e] px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-[#6b4d08] shadow-2xs whitespace-nowrap">
      <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#b8820d] shrink-0" />
      {SYMBOL_LABELS[symbol]}
    </span>
  );
}

function StackedAttributeRows({ flag }: { flag: Flag }) {
  return (
    <div className="flex flex-col gap-1.5 items-start">
      {/* Row 1: Colors */}
      <div className="flex flex-wrap items-center gap-1.5">
        {flag.colors.map((c) => (
          <ColorSwatch key={c} color={c} />
        ))}
      </div>

      {/* Row 2: Layouts */}
      <div className="flex flex-wrap items-center gap-1.5">
        {flag.layouts.map((l) => (
          <LayoutPill key={l} layout={l} />
        ))}
      </div>

      {/* Row 3: Symbols or red divider + Sembol yok */}
      {flag.symbols.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {flag.symbols.map((s) => (
            <SymbolPill key={s} symbol={s} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-1 pt-0.5">
          <div className="w-16 sm:w-20 h-[1.5px] rounded-full bg-[#d8644f]" />
          <span className="inline-flex items-center rounded-full bg-[#fbeae5] border border-[#e7bcb1] px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-[#a83622] whitespace-nowrap">
            Sembol yok
          </span>
        </div>
      )}
    </div>
  );
}

function CategoryBadgeStack({
  kind,
  shared,
  align,
}: {
  kind: CategoryKind;
  shared: SharedFeatures;
  align: 'left' | 'right' | 'center';
}) {
  if (kind === 'colors') {
    return (
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[#fffdf9] border border-[#d8cdba] px-2 py-1 shadow-2xs">
        {shared.colors.map((c) => (
          <ColorSwatch key={c} color={c} size="sm" />
        ))}
      </div>
    );
  }

  const alignClass =
    align === 'right' ? 'items-end' : align === 'center' ? 'items-center' : 'items-start';

  return (
    <div className={`flex flex-col gap-1 ${alignClass}`}>
      {kind === 'layouts' && shared.layouts.map((l) => <LayoutPill key={l} layout={l} />)}
      {kind === 'symbols' && shared.symbols.map((s) => <SymbolPill key={s} symbol={s} />)}
    </div>
  );
}

function FlagNodeRow({
  flag,
  badgeLabel,
  badgeTone,
  isCurrent,
  isTarget,
  isDashedTarget,
  animated,
}: {
  flag: Flag;
  badgeLabel: string;
  badgeTone: 'dark' | 'green' | 'warm';
  isCurrent?: boolean;
  isTarget?: boolean;
  isDashedTarget?: boolean;
  animated?: boolean;
}) {
  const badgeStyle =
    badgeTone === 'dark'
      ? 'bg-[#22201d] text-[#fffdf9]'
      : badgeTone === 'green'
        ? 'bg-[#2d7a4d] text-white'
        : 'bg-[#ede5d5] text-[#595248]';

  return (
    <div
      className={`relative z-10 grid grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_172px_minmax(0,1fr)] items-center gap-2 sm:gap-4 ${
        animated ? 'animate-chain-node' : ''
      }`}
    >
      {/* Left column: Role label */}
      <div className="flex flex-col items-end text-right gap-1 sm:pr-1">
        <span
          className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded-full ${badgeStyle}`}
        >
          {isTarget && <FlagIcon className="w-3 h-3" />}
          {badgeLabel}
        </span>
      </div>

      {/* Center column: Sleek Flag Card */}
      <div
        className={`rounded-xl overflow-hidden transition-all ${
          isDashedTarget
            ? 'bg-[#fbf7ef] border-[1.5px] border-dashed border-[#c4b8a1]'
            : isTarget
              ? 'bg-[#eef7f1] border-[1.5px] border-[#2d7a4d] shadow-sm'
              : isCurrent
                ? 'bg-[#fffdf9] border-[1.5px] border-[#22201d] shadow-md'
                : 'bg-[#fffdf9] border border-[#d6cbb6] shadow-xs'
        }`}
      >
        <div className="aspect-[4/3] w-full bg-[#f6f1e7] overflow-hidden">
          <img
            src={flag.image}
            alt={flag.names.tr}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="px-2.5 py-1.5 border-t border-[#ece3d3] flex items-center justify-center gap-1.5">
          <span className="font-display font-bold text-xs sm:text-[13px] text-[#22201d] truncate">
            {flag.names.tr}
          </span>
          {isTarget && !isDashedTarget && (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2d7a4d] shrink-0" />
          )}
        </div>
      </div>

      {/* Right column: 3 stacked category rows */}
      <div className="sm:pl-1">
        <StackedAttributeRows flag={flag} />
      </div>
    </div>
  );
}

function LinkedArcConnector({ shared }: { shared: SharedFeatures }) {
  const matchedKinds: CategoryKind[] = [];
  if (shared.colors.length > 0) matchedKinds.push('colors');
  if (shared.layouts.length > 0) matchedKinds.push('layouts');
  if (shared.symbols.length > 0) matchedKinds.push('symbols');

  const isThree = matchedKinds.length >= 3;
  const leftKind = matchedKinds[0];
  const centerKind = isThree ? matchedKinds[1] : null;
  const rightKind = isThree ? matchedKinds[2] : matchedKinds[1];

  const leftColor = leftKind ? CATEGORY_STROKE[leftKind] : '#4a443c';
  const centerColor = centerKind ? CATEGORY_STROKE[centerKind] : '#2d7a4d';
  const rightColor = rightKind ? CATEGORY_STROKE[rightKind] : '#4a443c';

  return (
    <div className="relative z-0 flex justify-center">
      <div className="relative w-[120px] sm:w-[172px] h-[108px]">
        {/* Left badge anchored tightly next to the left curve */}
        {leftKind && (
          <div className="absolute right-[calc(100%-16px)] top-1/2 -translate-y-1/2 animate-chain-badge">
            <CategoryBadgeStack kind={leftKind} shared={shared} align="right" />
          </div>
        )}

        {/* Sleek vertical curved SVG lines */}
        <svg
          viewBox="0 0 172 108"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          {/* Left slender curve */}
          <path
            d="M 46 0 C 26 32, 26 76, 46 108"
            pathLength={100}
            stroke={leftColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="animate-chain-arc"
          />
          <circle cx="31" cy="54" r="2.6" fill={leftColor} className="animate-chain-badge" />
          <line
            x1="21"
            y1="54"
            x2="28"
            y2="54"
            stroke={leftColor}
            strokeWidth="1.25"
            strokeLinecap="round"
            className="animate-chain-badge"
          />

          {/* Center straight line when all 3 categories match */}
          {isThree && (
            <path
              d="M 86 0 L 86 108"
              pathLength={100}
              stroke={centerColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-chain-arc"
              style={{ animationDelay: '55ms' }}
            />
          )}

          {/* Right slender curve */}
          <path
            d="M 126 0 C 146 32, 146 76, 126 108"
            pathLength={100}
            stroke={rightColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="animate-chain-arc"
            style={{ animationDelay: isThree ? '100ms' : '50ms' }}
          />
          <circle cx="141" cy="54" r="2.6" fill={rightColor} className="animate-chain-badge" />
          <line
            x1="144"
            y1="54"
            x2="151"
            y2="54"
            stroke={rightColor}
            strokeWidth="1.25"
            strokeLinecap="round"
            className="animate-chain-badge"
          />
        </svg>

        {/* Center badge overlay when all 3 categories match */}
        {centerKind && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-chain-badge">
            <div className="bg-[#f6f1e7] px-1.5 py-0.5 rounded-full">
              <CategoryBadgeStack kind={centerKind} shared={shared} align="center" />
            </div>
          </div>
        )}

        {/* Right badge anchored tightly next to the right curve */}
        {rightKind && (
          <div className="absolute left-[calc(100%-16px)] top-1/2 -translate-y-1/2 animate-chain-badge">
            <CategoryBadgeStack kind={rightKind} shared={shared} align="left" />
          </div>
        )}
      </div>
    </div>
  );
}

function PendingDashedConnector() {
  return (
    <div className="relative z-0 flex justify-center">
      <div className="relative w-[120px] sm:w-[172px] h-[112px]">
        <svg
          viewBox="0 0 172 112"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          {/* Top half slender dashed arcs */}
          <path
            d="M 46 0 C 32 18, 29 31, 30 44"
            stroke="#b5a996"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="5 5"
          />
          <path
            d="M 126 0 C 140 18, 143 31, 142 44"
            stroke="#b5a996"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="5 5"
          />

          {/* Subtle horizontal dotted separator in the middle */}
          <line
            x1="24"
            y1="56"
            x2="148"
            y2="56"
            stroke="#c4b9a6"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="1 9"
          />

          {/* Bottom half slender dashed arcs */}
          <path
            d="M 30 68 C 29 81, 32 94, 46 112"
            stroke="#b5a996"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="5 5"
          />
          <path
            d="M 142 68 C 143 81, 140 94, 126 112"
            stroke="#b5a996"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="5 5"
          />
        </svg>
      </div>
    </div>
  );
}

export function ChainBoard() {
  const { start, target, steps, status } = useChainStore();
  const latestNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (steps.length > 0 && latestNodeRef.current) {
      latestNodeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [steps.length]);

  return (
    <section className="max-w-3xl mx-auto w-full py-2 pb-10">
      {/* Start Node */}
      <FlagNodeRow
        flag={start}
        badgeLabel="Başlangıç"
        badgeTone="dark"
        isCurrent={steps.length === 0 && status === 'playing'}
      />

      {/* Player Steps + Animated Curved Connectors */}
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isTarget = step.flag.code === target.code;

        return (
          <div key={step.flag.code} ref={isLast ? latestNodeRef : undefined}>
            <LinkedArcConnector shared={step.sharedWithPrevious} />
            <FlagNodeRow
              flag={step.flag}
              badgeLabel={
                isTarget
                  ? step.autoCompleted
                    ? 'Otomatik Bağlandı'
                    : 'Hedef'
                  : `${index + 1}. Hamle`
              }
              badgeTone={isTarget ? 'green' : 'warm'}
              isCurrent={isLast && !isTarget && status === 'playing'}
              isTarget={isTarget}
              animated
            />
          </div>
        );
      })}

      {/* Pending Dashed 2-Arc Connector + Target Preview while playing */}
      {status === 'playing' && (
        <>
          <PendingDashedConnector />
          <FlagNodeRow
            flag={target}
            badgeLabel="Hedef"
            badgeTone="green"
            isTarget
            isDashedTarget
          />
        </>
      )}
    </section>
  );
}
