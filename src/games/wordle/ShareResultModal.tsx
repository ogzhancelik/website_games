import { useMemo } from 'react';
import { ShareResultModal as BaseShareResultModal } from '../../components/ShareResultModal';
import type { GameMode } from '../../core/gameMode';
import type { Flag, GuessRecord } from '../../core/types';
import { useI18n } from '../../i18n';
import { buildWordleShareText, getPublicShareUrl } from './share';
import type { GameStatus } from './store';

interface ShareResultModalProps {
  open: boolean;
  onClose: () => void;
  guesses: GuessRecord[];
  target: Flag;
  status: Exclude<GameStatus, 'playing'>;
  mode: GameMode;
  dailyDate: string | null;
}

export function ShareResultModal({
  open,
  onClose,
  guesses,
  target,
  status,
  mode,
  dailyDate,
}: ShareResultModalProps) {
  const { t, getCountryName } = useI18n();

  const { spoilerFreeText, withSpoilersText } = useMemo(() => {
    const common = {
      guesses,
      target,
      status,
      mode,
      dailyDate,
      endlessLabel: t('wordle.share.endlessLabel'),
      getCountryName,
      shareUrl: getPublicShareUrl(),
    };
    return {
      spoilerFreeText: buildWordleShareText({ ...common, includeSpoilers: false }),
      withSpoilersText: buildWordleShareText({ ...common, includeSpoilers: true }),
    };
  }, [guesses, target, status, mode, dailyDate, t, getCountryName]);

  return (
    <BaseShareResultModal
      open={open}
      onClose={onClose}
      spoilerFreeText={spoilerFreeText}
      withSpoilersText={withSpoilersText}
    />
  );
}
