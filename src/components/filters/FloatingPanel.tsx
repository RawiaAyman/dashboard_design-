import Portal from '@mui/material/Portal';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';

interface FloatingPanelProps {
  anchor: HTMLElement;
  /** Preferred left edge; it is clamped to the viewport. */
  left: (anchor: DOMRect, width: number) => number;
  className: string;
  label: string;
  onClose: () => void;
  /** Also close when the window is resized or scrolled away from the anchor. */
  closeOnViewportChange?: boolean;
  children: ReactNode;
}

/** Non-modal popover anchored to a button. Outside press or Escape closes it. */
export function FloatingPanel({ anchor, left, className, label, onClose, closeOnViewportChange, children }: FloatingPanelProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const position = (node: HTMLDivElement | null) => {
    ref.current = node;
    if (!node) return;
    const rect = anchor.getBoundingClientRect();
    node.style.top = `${Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - node.offsetHeight - 8))}px`;
    node.style.left = `${Math.max(8, Math.min(left(rect, node.offsetWidth), window.innerWidth - node.offsetWidth - 8))}px`;
  };

  useLayoutEffect(() => {
    // Focus the current choice, else the first field or button.
    const target = ref.current?.querySelector<HTMLElement>('input[type="search"]') ?? ref.current?.querySelector<HTMLElement>('.on') ?? ref.current?.querySelector<HTMLElement>('button');
    target?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const openedAt = window.scrollY;
    const onPress = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!ref.current?.contains(target) && !anchor.contains(target)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onScroll = () => Math.abs(window.scrollY - openedAt) > 40 && onClose();
    document.addEventListener('mousedown', onPress);
    document.addEventListener('keydown', onKey);
    if (closeOnViewportChange) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onClose);
    }
    return () => {
      document.removeEventListener('mousedown', onPress);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onClose);
    };
  }, [anchor, onClose, closeOnViewportChange]);

  return (
    <Portal>
      <div ref={position} className={className} role="dialog" aria-label={label}>
        {children}
      </div>
    </Portal>
  );
}
