import { formatTime } from '../utils/format';

const LABELS = { free: 'Open', held: 'Held', booked: 'Booked', past: 'Passed' };

/**
 * Hour-by-hour timetable.
 * `states[i]` is one of free | held | booked | past; only free slots can be selected.
 */
export default function SlotGrid({ slots, states, selection, onSelect, busy = false }) {
  return (
    <div className={`slot-grid ${busy ? 'slot-grid-busy' : ''}`} role="group" aria-label="Time slots" aria-busy={busy ? 'true' : 'false'}>
      {slots.map((slot, i) => {
        const state = states[i];
        const selected = selection && i >= selection.from && i <= selection.to;
        const disabled = busy || state !== 'free';
        return (
          <button
            key={`${slot.startTime}-${slot.endTime}`}
            type="button"
            className={`slot slot-${state} ${selected ? 'slot-selected' : ''}`}
            disabled={disabled}
            aria-pressed={selected ? 'true' : 'false'}
            onClick={() => onSelect(i)}
          >
            <span className="slot-time">{formatTime(slot.startTime)}</span>
            <span className="slot-state">{selected ? 'Selected' : LABELS[state]}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SlotLegend() {
  return (
    <ul className="slot-legend" aria-label="Slot legend">
      <li><span className="swatch swatch-free" /> Open</li>
      <li><span className="swatch swatch-selected" /> Selected</li>
      <li><span className="swatch swatch-held" /> Held (pending)</li>
      <li><span className="swatch swatch-booked" /> Booked</li>
    </ul>
  );
}
