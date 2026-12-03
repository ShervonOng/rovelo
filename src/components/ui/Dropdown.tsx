import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion as m } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { color, font, radius, space, touch } from '@/design/tokens';
import { useAppViewport } from '@/design/viewport';
import { haptic } from '@/lib/haptics';

export interface DropdownOption {
  value: string;
  label: string;
  detail?: string;
}

/**
 * Brand dropdown — burgundy glass trigger and menu (the native <select> menu
 * is drawn by the OS in its own colours). Keyboard: ↑/↓ to move, Enter to
 * pick, Esc to close.
 */
export function Dropdown({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: DropdownOption[] }) {
  const { typeScale } = useAppViewport();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, options, value]);

  const pick = (v: string) => {
    haptic('light');
    onChange(v);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation(); // close the menu, not the sheet
      setOpen(false);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      pick(options[active]!.value);
    }
  };

  return (
    <div ref={wrap} style={{ position: 'relative' }} onKeyDown={onKey}>
      <button
        type="button"
        aria-label={`${label}: ${current?.label ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          height: touch.primary,
          padding: `0 ${space.md}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: space.sm,
          borderRadius: radius.sm + 4,
          background: open ? color.surfaceRaised : color.surface,
          boxShadow: `inset 0 0 0 ${open ? 1.5 : 1}px ${open ? color.accent : color.hairline}`,
          color: color.text,
          fontFamily: font.sans,
          fontSize: Math.max(16, 16 * typeScale),
          textAlign: 'left',
          transition: 'background 160ms ease, box-shadow 160ms ease',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{current?.label}</span>
        <ChevronDown size={18} color={color.textSecondary} style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 200ms ease' }} />
      </button>

      <AnimatePresence>
        {open ? (
          <m.ul
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            style={{
              position: 'absolute',
              zIndex: 5,
              left: 0,
              right: 0,
              top: touch.primary + 6,
              margin: 0,
              padding: 6,
              listStyle: 'none',
              borderRadius: radius.sm + 6,
              background: '#4A1714',
              boxShadow: `inset 0 0 0 1px ${color.hairline}, 0 18px 40px rgba(10,2,2,0.5)`,
              maxHeight: 240,
              overflowY: 'auto',
            }}
          >
            {options.map((o, i) => {
              const selected = o.value === value;
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o.value)}
                  style={{
                    minHeight: touch.min,
                    padding: `${space.xs}px ${space.sm}px`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: space.sm,
                    borderRadius: radius.sm,
                    cursor: 'pointer',
                    background: i === active ? 'rgba(255,255,255,0.1)' : 'transparent',
                    color: color.text,
                    fontFamily: font.sans,
                    fontSize: 15,
                    fontWeight: selected ? 700 : 500,
                  }}
                >
                  <span style={{ flex: 1, minWidth: 0 }}>
                    {o.label}
                    {o.detail ? <span style={{ display: 'block', fontSize: 12, fontWeight: 500, color: color.textMuted }}>{o.detail}</span> : null}
                  </span>
                  {selected ? <Check size={18} color={color.accent} strokeWidth={2.4} /> : null}
                </li>
              );
            })}
          </m.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
