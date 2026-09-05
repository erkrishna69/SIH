import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
} from 'lucide-react';

interface DateTimePickerProps {
  value: string; // formatted as "YYYY-MM-DDTHH:mm" or ISO string
  onChange: (value: string) => void;
  label?: string;
}

const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  label = 'Date & Time *',
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse initial date from value or fallback to now
  const parsedDate = value ? new Date(value) : new Date();
  const validDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

  // View state for calendar month navigation
  const [viewYear, setViewYear] = useState<number>(validDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(validDate.getMonth());

  // Extracted current parts
  const selectedYear = validDate.getFullYear();
  const selectedMonth = validDate.getMonth();
  const selectedDay = validDate.getDate();

  const rawHours = validDate.getHours();
  const isPM = rawHours >= 12;
  const displayHour12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const minutes = validDate.getMinutes();

  // Keep view in sync when value changes externally
  useEffect(() => {
    if (!isOpen) {
      setViewYear(validDate.getFullYear());
      setViewMonth(validDate.getMonth());
    }
  }, [value, isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Helper to emit updated date as "YYYY-MM-DDTHH:mm"
  const emitDateTime = (
    year: number,
    month: number,
    day: number,
    hour24: number,
    min: number
  ) => {
    const d = new Date(year, month, day, hour24, min, 0);
    const YYYY = d.getFullYear();
    const MM = String(d.getMonth() + 1).padStart(2, '0');
    const DD = String(d.getDate()).padStart(2, '0');
    const HH = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    onChange(`${YYYY}-${MM}-${DD}T${HH}:${mm}`);
  };

  const handleSelectDay = (day: number) => {
    emitDateTime(viewYear, viewMonth, day, rawHours, minutes);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const handleSetHour12 = (h12: number) => {
    let new24 = h12;
    if (isPM) {
      new24 = h12 === 12 ? 12 : h12 + 12;
    } else {
      new24 = h12 === 12 ? 0 : h12;
    }
    emitDateTime(selectedYear, selectedMonth, selectedDay, new24, minutes);
  };

  const handleSetMinutes = (m: number) => {
    emitDateTime(selectedYear, selectedMonth, selectedDay, rawHours, m);
  };

  const handleToggleAMPM = (targetPM: boolean) => {
    if (isPM === targetPM) return;
    const new24 = targetPM ? (rawHours % 12) + 12 : rawHours % 12;
    emitDateTime(selectedYear, selectedMonth, selectedDay, new24, minutes);
  };

  // Compute calendar grid days
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  // Formatted string for trigger input display
  const formattedDisplay = `${DAYS_SHORT[validDate.getDay()]}, ${validDate.getDate()} ${
    MONTH_NAMES[validDate.getMonth()].slice(0, 3)
  } ${validDate.getFullYear()} • ${String(displayHour12).padStart(2, '0')}:${String(
    minutes
  ).padStart(2, '0')} ${isPM ? 'PM' : 'AM'}`;

  // Common minute options: 00, 05, 10, 15, 20... 55
  const minuteOptions = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  if (!minuteOptions.includes(minutes)) {
    minuteOptions.push(minutes);
    minuteOptions.sort((a, b) => a - b);
  }

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">
        {label}
      </label>

      {/* Trigger Button Input */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full bg-n-surface border ${
          isOpen ? 'border-n-accent ring-1 ring-blue-500/30' : 'border-n-border hover:border-slate-500'
        } rounded-lg p-2.5 text-sm text-left text-n-text-primary flex items-center justify-between transition-all group focus:outline-none cursor-pointer input-field`}
      >
        <div className="flex items-center space-x-2 truncate">
          <CalendarIcon className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <span className="font-medium text-n-text-primary truncate text-xs sm:text-sm">
            {formattedDisplay}
          </span>
        </div>
        <div className="flex items-center space-x-1 flex-shrink-0 ml-1">
          <Clock className="w-3.5 h-3.5 text-n-text-muted group-hover:text-n-text-secondary transition-colors" />
          <ChevronDown
            className={`w-3.5 h-3.5 text-n-text-muted transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-blue-400' : ''
            }`}
          />
        </div>
      </button>

      {/* Compact Popover Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 z-50 bg-n-card border border-n-border rounded-xl shadow-2xl p-3 w-[290px] sm:w-[310px] backdrop-blur-xl animate-fade-in">
          {/* 1. CALENDAR: MONTH HEADER */}
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded bg-n-surface hover:bg-n-elevated text-n-text-secondary hover:text-n-text-primary transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="text-xs font-bold text-n-text-primary">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded bg-n-surface hover:bg-n-elevated text-n-text-secondary hover:text-n-text-primary transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-0.5 text-center mb-0.5 text-[10px] font-bold text-n-text-muted uppercase">
            {DAYS_SHORT.map((d) => (
              <div key={d} className="py-0.5">
                {d}
              </div>
            ))}
          </div>

          {/* Day Grid (Compact) */}
          <div className="grid grid-cols-7 gap-0.5 text-center mb-2.5">
            {/* Prev month days */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => {
              const dayNum = daysInPrevMonth - firstDayOfWeek + i + 1;
              return (
                <div
                  key={`prev-${i}`}
                  className="py-0.5 text-[11px] text-n-text-dim cursor-not-allowed select-none"
                >
                  {dayNum}
                </div>
              );
            })}

            {/* Current month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const isSelected =
                selectedYear === viewYear &&
                selectedMonth === viewMonth &&
                selectedDay === dayNum;

              const isToday =
                new Date().getFullYear() === viewYear &&
                new Date().getMonth() === viewMonth &&
                new Date().getDate() === dayNum;

              return (
                <button
                  key={`curr-${dayNum}`}
                  type="button"
                  onClick={() => handleSelectDay(dayNum)}
                  className={`py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-sm'
                      : isToday
                      ? 'bg-n-surface text-blue-300 hover:bg-n-elevated border border-blue-500/30'
                      : 'text-n-text-secondary hover:bg-n-elevated hover:text-n-text-primary'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* 2. COMPACT TIME SELECTOR ROW */}
          <div className="pt-2 border-t border-n-border">
            <div className="grid grid-cols-3 gap-1.5 bg-n-surface p-2 rounded-lg border border-n-border items-center">
              {/* Hour Dropdown */}
              <div>
                <span className="block text-[9px] text-n-text-muted mb-0.5 font-bold uppercase">
                  Hour
                </span>
                <select
                  value={displayHour12}
                  onChange={(e) => handleSetHour12(parseInt(e.target.value, 10))}
                  className="w-full bg-n-card border border-n-border text-n-text-primary font-mono text-xs font-bold rounded px-1.5 py-1 focus:outline-none focus:border-n-accent cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Minute Dropdown */}
              <div>
                <span className="block text-[9px] text-n-text-muted mb-0.5 font-bold uppercase">
                  Minute
                </span>
                <select
                  value={minutes}
                  onChange={(e) => handleSetMinutes(parseInt(e.target.value, 10))}
                  className="w-full bg-n-card border border-n-border text-n-text-primary font-mono text-xs font-bold rounded px-1.5 py-1 focus:outline-none focus:border-n-accent cursor-pointer"
                >
                  {minuteOptions.map((m) => (
                    <option key={m} value={m}>
                      :{String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>

              {/* AM / PM Toggle */}
              <div>
                <span className="block text-[9px] text-n-text-muted mb-0.5 font-bold uppercase">
                  AM / PM
                </span>
                <div className="flex bg-n-card border border-n-border rounded p-0.5">
                  <button
                    type="button"
                    onClick={() => handleToggleAMPM(false)}
                    className={`flex-1 py-0.5 text-[10px] font-bold rounded transition-all cursor-pointer ${
                      !isPM ? 'bg-blue-600 text-white shadow-sm' : 'text-n-text-muted hover:text-n-text-primary'
                    }`}
                  >
                    AM
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAMPM(true)}
                    className={`flex-1 py-0.5 text-[10px] font-bold rounded transition-all cursor-pointer ${
                      isPM ? 'bg-blue-600 text-white shadow-sm' : 'text-n-text-muted hover:text-n-text-primary'
                    }`}
                  >
                    PM
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Minute Direct Pills: :00, :15, :30, :45 */}
            <div className="flex items-center space-x-1 mt-1.5">
              {[0, 15, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSetMinutes(m)}
                  className={`flex-1 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                    minutes === m
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                      : 'bg-n-surface text-n-text-muted hover:text-n-text-primary hover:bg-n-elevated border border-n-border'
                  }`}
                >
                  :{String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>

          {/* Compact Done Button */}
          <div className="mt-2 pt-1.5 border-t border-n-border flex justify-end">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn-primary w-full py-1 text-xs font-bold flex items-center justify-center space-x-1"
            >
              <Check className="w-3 h-3" />
              <span>Done</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
