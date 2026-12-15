import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  label: string;
  text: string;
}

export function InfoTooltip({ label, text }: InfoTooltipProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeBelow: boolean } | null>(
    null,
  );
  const btnRef = useRef<HTMLButtonElement>(null);

  const open = hovered || pinned;

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const updatePosition = () => {
      if (!btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const tooltipWidth = 248;
      const pad = 12;
      let left = rect.right - tooltipWidth;
      if (left < pad) left = pad;
      if (left + tooltipWidth > window.innerWidth - pad) {
        left = window.innerWidth - tooltipWidth - pad;
      }
      const placeBelow = rect.top < 140;
      const top = placeBelow ? rect.bottom + 8 : rect.top - 8;
      setCoords({ top, left, placeBelow });
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open]);

  useEffect(() => {
    if (!pinned) return;
    const handleOutside = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pinned]);

  return (
    <div
      className="relative inline-flex shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        ref={btnRef}
        type="button"
        aria-label={`About ${label}`}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setPinned((prev) => !prev);
        }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="flex h-6 w-6 items-center justify-center rounded-[4px] opacity-75 transition-opacity duration-[160ms] hover:opacity-100 focus:opacity-100 cursor-pointer"
        style={{ color: 'var(--text-secondary)' }}
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            role="tooltip"
            className="pointer-events-none fixed z-[9999] w-[256px] rounded-[4px] border p-3 text-left rh-text-sm leading-relaxed shadow-xl"
            style={{
              top: coords.top,
              left: coords.left,
              transform: coords.placeBelow ? 'translateY(0)' : 'translateY(-100%)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="mb-0.5 block font-semibold">{label}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{text}</span>
          </div>,
          document.body,
        )}
    </div>
  );
}
