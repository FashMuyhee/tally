import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList } from 'react-native';

const AUTO_PLAY_INTERVAL = 4000;

// Extended layout: [cloneOfLast, slide0, slide1, ..., slideN, cloneOfFirst]
// Real slides live at extIndex 1..count. Edges are clones for seamless looping.
const OFFSET = 1;

export function useWelcomeSlider(count: number) {
  const [activeIndex, setActiveIndex] = useState(0); // real dot index 0..count-1
  const listRef = useRef<FlatList>(null);
  const extIndexRef = useRef(OFFSET); // tracks current extended index
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Convert extended index → real dot index
  const toReal = useCallback(
    (extIndex: number) => {
      if (extIndex === 0) return count - 1;
      if (extIndex === count + 1) return 0;
      return extIndex - OFFSET;
    },
    [count],
  );

  // Silent reposition — no animation so the user never sees the jump
  const jumpTo = useCallback((extIndex: number) => {
    listRef.current?.scrollToIndex({ index: extIndex, animated: false });
    extIndexRef.current = extIndex;
  }, []);

  const stopAutoPlay = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAutoPlay = useCallback(() => {
    stopAutoPlay();
    timerRef.current = setInterval(() => {
      const nextExt = extIndexRef.current + 1;
      listRef.current?.scrollToIndex({ index: nextExt, animated: true });
      extIndexRef.current = nextExt;
      setActiveIndex(toReal(nextExt));
    }, AUTO_PLAY_INTERVAL);
  }, [stopAutoPlay, toReal]);

  // Start positioned at first real slide (extIndex = 1)
  useEffect(() => {
    const t = setTimeout(() => jumpTo(OFFSET), 0);
    return () => clearTimeout(t);
  }, [jumpTo]);

  useEffect(() => {
    startAutoPlay();
    return stopAutoPlay;
  }, [startAutoPlay, stopAutoPlay]);

  const onScrollBeginDrag = useCallback(() => stopAutoPlay(), [stopAutoPlay]);

  const onMomentumScrollEnd = useCallback(
    (e: {
      nativeEvent: { contentOffset: { x: number }; layoutMeasurement: { width: number } };
    }) => {
      const extIndex = Math.round(
        e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width,
      );
      extIndexRef.current = extIndex;
      setActiveIndex(toReal(extIndex));

      if (extIndex === 0) {
        // Swiped back past first — silently jump to real last slide
        setTimeout(() => jumpTo(count), 20);
      } else if (extIndex === count + 1) {
        // Swiped forward past last — silently jump to real first slide
        setTimeout(() => jumpTo(OFFSET), 20);
      }

      startAutoPlay();
    },
    [count, toReal, jumpTo, startAutoPlay],
  );

  return { activeIndex, listRef, onMomentumScrollEnd, onScrollBeginDrag };
}
