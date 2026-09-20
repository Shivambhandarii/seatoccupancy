'use client';

import { CLASSROOM_GRID, TABLE_CHAIRS } from '@/lib/data';
import type { SeatStore } from '@/lib/store';

function ChairButton({
  id,
  taken,
  selected,
  onSelect,
}: {
  id: string;
  taken: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      disabled={taken}
      aria-pressed={selected}
      aria-label={`Chair ${id}, ${taken ? 'occupied' : selected ? 'selected' : 'available'}`}
      onClick={onSelect}
      className={`min-h-[26px] flex-1 rounded border text-[11px] font-semibold leading-none transition active:scale-95
        ${taken ? 'cursor-not-allowed border-red-200 bg-red-50 text-red-300' : selected ? 'border-brand bg-brand text-white shadow-sm' : 'border-[#C9D6EC] bg-white text-navy hover:border-brand hover:bg-[#F8FAFF]'}`}
    >
      {id}
    </button>
  );
}

function TableUnit({
  tableId,
  selectedSeat,
  occupied,
  onSelect,
}: {
  tableId: string;
  selectedSeat: string | null;
  occupied: Record<string, string>;
  onSelect: (id: string) => void;
}) {
  const chairs = TABLE_CHAIRS[tableId];

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div
        className="flex h-9 items-center justify-center rounded border border-slate-500 bg-slate-300 text-[15px] font-bold text-navy"
        aria-hidden
      >
        {tableId}
      </div>
      <div className={`flex gap-0.5 ${chairs.length === 2 ? 'pr-[33%]' : ''}`}>
        {chairs.map((n) => {
          const id = String(n);
          return (
            <ChairButton
              key={id}
              id={id}
              taken={!!occupied[id]}
              selected={id === selectedSeat}
              onSelect={() => onSelect(id)}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function ClassroomMap({
  store,
  onSelectSeat,
}: {
  store: SeatStore;
  onSelectSeat: (id: string) => void;
}) {
  return (
    <div className="space-y-3" role="group" aria-label="Classroom seating plan">
      <div className="space-y-1.5">
        <div className="mx-auto h-1.5 max-w-[70%] rounded-sm bg-slate-400" title="Projector" aria-label="Projector" />
        <div className="flex items-end justify-center gap-2 px-2">
          <div className="h-5 w-10 rounded border border-slate-500 bg-slate-200" aria-hidden />
          <div className="h-5 w-10 rounded border border-slate-500 bg-slate-200" aria-hidden />
          <div className="h-7 flex-1 max-w-[140px] rounded border border-slate-500 bg-slate-200" aria-hidden />
        </div>
        <p className="text-center text-[11px] font-medium text-ink">Front of classroom</p>
      </div>

      <div className="space-y-3">
        {CLASSROOM_GRID.map((row, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-x-2">
            {row.flatMap((tableId, colIdx) => {
              const nodes = [
                <TableUnit
                  key={tableId}
                  tableId={tableId}
                  selectedSeat={store.selectedSeat}
                  occupied={store.occupied}
                  onSelect={onSelectSeat}
                />,
              ];
              if (colIdx < row.length - 1) {
                nodes.push(<div key={`aisle-${rowIdx}-${colIdx}`} className="w-2 shrink-0" aria-hidden />);
              }
              return nodes;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
