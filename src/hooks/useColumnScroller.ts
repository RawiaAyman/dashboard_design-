import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Horizontal scrolling one column at a time, with pinned leading columns.
 * `trailing` is the number of spacer header cells to ignore at the end.
 */
export function useColumnScroller(pinned: number, trailing = 0) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLTableRowElement>(null);
  const [state, setState] = useState({ atStart: true, atEnd: false, scrolled: false, width: 0, lefts: [] as number[] });

  const measure = useCallback(() => {
    const scroller = scrollerRef.current;
    const head = headRef.current;
    if (!scroller || !head) return;
    let offset = 0;
    const lefts = [...head.children].slice(0, pinned).map((th) => {
      const left = offset;
      offset += th.getBoundingClientRect().width;
      return left;
    });
    const max = scroller.scrollWidth - scroller.clientWidth;
    const next = {
      atStart: scroller.scrollLeft <= 1,
      atEnd: scroller.scrollLeft >= max - 1,
      scrolled: scroller.scrollLeft > 0,
      width: scroller.clientWidth,
      lefts,
    };
    setState((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [pinned]);

  // Column widths change with the rows on screen, so re-measure after every render.
  useLayoutEffect(measure);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    scroller.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', measure);
    };
  }, [measure]);

  const step = useCallback(
    (direction: 1 | -1) => {
      const scroller = scrollerRef.current;
      const head = headRef.current;
      if (!scroller || !head) return;
      const cells = [...head.children] as HTMLElement[];
      const stuck = cells.slice(0, pinned).reduce((t, th) => t + th.getBoundingClientRect().width, 0);
      const base = scroller.getBoundingClientRect().left - scroller.scrollLeft;
      const lefts = cells.slice(pinned, cells.length - trailing).map((th) => th.getBoundingClientRect().left - base);
      const current = scroller.scrollLeft + stuck;
      const target = direction > 0 ? lefts.find((l) => l > current + 2) : [...lefts].reverse().find((l) => l < current - 2);
      const left = target === undefined ? (direction > 0 ? scroller.scrollWidth : 0) : Math.max(0, target - stuck);
      scroller.scrollTo({ left, behavior: 'smooth' });
    },
    [pinned, trailing],
  );

  return { scrollerRef, headRef, step, ...state };
}
