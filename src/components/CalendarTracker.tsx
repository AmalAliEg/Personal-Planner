import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, CheckSquare, Square, ArrowUpRight } from 'lucide-react';
import type { PlannerSettings, TaskStatus } from '../data/syllabi.ts';
import {
  buildCalendarMonthGrid,
  getApproachingDeadlines,
  type PlannerTask,
  type SpacedRepetitionItem,
} from '../utils/plannerEngine.ts';

interface CalendarTrackerProps {
  settings: PlannerSettings;
  tasks: PlannerTask[];
  spacedQueue: SpacedRepetitionItem[];
  onToggleTaskDone: (taskId: string, nextStatus: TaskStatus) => void;
  onAddTaskOnDate: (dateIso: string) => void;
  onOpenDaySchedule: (dateIso: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function shiftYearMonth(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split('-');
  const dt = new Date(Date.UTC(Number(yStr) || 2026, (Number(mStr) || 12) - 1 + delta, 1));
  return dt.toISOString().slice(0, 7);
}

function formatMonthHeading(ym: string): string {
  const [yStr, mStr] = ym.split('-');
  const dt = new Date(Date.UTC(Number(yStr) || 2026, (Number(mStr) || 12) - 1, 1));
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function CalendarTracker({
  settings,
  tasks,
  spacedQueue,
  onToggleTaskDone,
  onAddTaskOnDate,
  onOpenDaySchedule,
}: CalendarTrackerProps) {
  const [currentMonth, setCurrentMonth] = useState(settings.startDate.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(settings.startDate);

  const cells = buildCalendarMonthGrid(
    currentMonth,
    settings.startDate,
    settings.examDate,
    tasks,
    spacedQueue,
  );

  const { overdue, dueSoon, completedCount, upcomingCount } = getApproachingDeadlines(
    settings.startDate,
    tasks,
    3,
  );

  const approaching = [...overdue, ...dueSoon].slice(0, 6);
  const selectedCell = cells.find((c) => c.dateIso === selectedDate);
  const selectedDayTasks = tasks.filter((t) => t.dueDate === selectedDate);
  const selectedDayReviews = spacedQueue.filter((s) => s.dueDate === selectedDate);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
            Calendar &amp; Deadlines Tracker
            <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
              التقويم ومتابعة المهام والمشاوير
            </span>
          </h1>
          <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-1 text-left">
            شوفي المهام اللي قربت (خلال 3 أيام)، اللي خلصت، والمشاوير والمهام الشخصية على كل يوم.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAddTaskOnDate(selectedDate)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1E3A5F] text-white text-xs font-medium hover:bg-[#162D4A] shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Errand / Task on {selectedDate}</span>
        </button>
      </div>

      {/* 4-Metric Tracker Bar */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
        <div className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
            Overdue · متأخر
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#B45309] mt-1">
            {overdue.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
            Due in 3 Days · قربت جداً
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#1E3A5F] mt-1">
            {dueSoon.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
            Upcoming · المهام الجاية
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#111827] mt-1">
            {upcomingCount}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
            Completed · اللي خلصت
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#0F766E] mt-1">
            {completedCount}
          </p>
        </div>
      </section>

      {/* Approaching Deadlines Strip */}
      {approaching.length > 0 && (
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
          <div className="px-5 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827]">
              Due Soon &amp; Overdue · حاجات قربت أو موعدها النهاردة
            </h2>
            <span className="font-mono-num text-xs text-[#6B7280]">
              Window: up to +3 days
            </span>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {approaching.map((t) => {
              const isOverdue = t.dueDate < settings.startDate;
              return (
                <div
                  key={t.id}
                  className="px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTaskDone(t.id, 'done')}
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <Square className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-[#111827]">{t.titleEn}</p>
                      <p dir="rtl" className="font-arabic text-[11px] text-[#6B7280] text-left">
                        {t.titleAr}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 text-xs shrink-0">
                    {t.scheduledTimeStart && (
                      <span className="font-mono-num text-[#1E3A5F]">
                        {t.scheduledTimeStart}–{t.scheduledTimeEnd}
                      </span>
                    )}
                    <span
                      className={`font-mono-num font-medium ${
                        isOverdue ? 'text-[#B45309]' : 'text-[#111827]'
                      }`}
                    >
                      {t.dueDate}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDate(t.dueDate);
                        setCurrentMonth(t.dueDate.slice(0, 7));
                      }}
                      className="text-[#1E3A5F] hover:underline cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main 12-Col Layout: 8 Cols Monthly Grid + 4 Cols Selected Day Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg overflow-hidden">
          {/* Calendar Header Controls */}
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCurrentMonth((m) => shiftYearMonth(m, -1))}
                className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#F8F9FA] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#374151]" />
              </button>
              <h2 className="text-sm font-semibold text-[#111827] min-w-[140px] text-center">
                {formatMonthHeading(currentMonth)}
              </h2>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCurrentMonth((m) => shiftYearMonth(m, 1))}
                className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#F8F9FA] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#374151]" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(settings.startDate.slice(0, 7));
                  setSelectedDate(settings.startDate);
                }}
                className="px-2.5 py-1 rounded border border-[#E2E8F0] hover:bg-[#F8F9FA] cursor-pointer"
              >
                Today ({settings.startDate})
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(settings.examDate.slice(0, 7));
                  setSelectedDate(settings.examDate);
                }}
                className="px-2.5 py-1 rounded border border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Exam ({settings.examDate})
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] text-center"
              >
                {w}
              </div>
            ))}
          </div>

          {/* 42 Day Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E8F0]">
            {cells.map((cell) => {
              const isSelected = cell.dateIso === selectedDate;
              const itiTag =
                cell.dayType === 'friday_open'
                  ? 'Open'
                  : cell.dayType === 'saturday_iti'
                    ? '12–7'
                    : '9–4';

              return (
                <button
                  key={cell.dateIso}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateIso)}
                  className={`min-h-[96px] p-2 text-left align-top transition-colors flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFF6FF]'
                      : cell.inCurrentMonth
                        ? 'bg-white hover:bg-[#F8F9FA]'
                        : 'bg-[#F8F9FA] text-[#94A3B8]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        cell.isToday
                          ? 'text-[#0F766E] underline'
                          : cell.isExamDay
                            ? 'text-[#B45309]'
                            : cell.inCurrentMonth
                              ? 'text-[#111827]'
                              : 'text-[#94A3B8]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    <span className="font-mono-num text-[10px] text-[#6B7280]">
                      {cell.isExamDay ? 'EXAM' : itiTag}
                    </span>
                  </div>

                  <div className="w-full mt-1 space-y-0.5">
                    {cell.tasks.slice(0, 2).map((t) => (
                      <p
                        key={t.id}
                        className={`text-[10px] truncate ${
                          t.status === 'done'
                            ? 'line-through text-[#0F766E]'
                            : t.category === 'Personal_Errand'
                              ? 'text-[#B45309] font-medium'
                              : 'text-[#1E3A5F]'
                        }`}
                      >
                        {t.status === 'done' ? '✓ ' : ''}
                        {t.scheduledTimeStart ? `${t.scheduledTimeStart} ` : ''}
                        {t.titleEn}
                      </p>
                    ))}
                    {cell.spacedItems.length > 0 && (
                      <p className="font-mono-num text-[10px] text-[#0F766E] truncate">
                        ↻ {cell.spacedItems.length} review
                      </p>
                    )}
                    {cell.tasks.length > 2 && (
                      <p className="font-mono-num text-[10px] text-[#6B7280]">
                        +{cell.tasks.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Side Panel: Selected Day Agenda */}
        <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="font-mono-num text-sm font-semibold text-[#111827]">
                {selectedDate}
              </h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {selectedCell?.dayType === 'friday_open'
                  ? 'Friday Open Day + Protected Rest Block'
                  : selectedCell?.dayType === 'saturday_iti'
                    ? 'Saturday ITI 12:00–19:00'
                    : 'Sun–Thu ITI 09:00–16:00'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDaySchedule(selectedDate)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              <span>Day View</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {selectedDate === settings.examDate && (
            <div className="border border-[#FDE68A] bg-[#FFFBEB] rounded-md p-3 text-xs text-[#92400E] font-medium">
              ISTQB Exam Target Day ({settings.examTrack === 'ISTQB_CTFL' ? 'CTFL v4.0.1' : 'CT-GenAI v1.1'})
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#111827]">
                Tasks &amp; Personal Errands ({selectedDayTasks.length})
              </p>
              <button
                type="button"
                onClick={() => onAddTaskOnDate(selectedDate)}
                className="text-xs font-medium text-[#0F766E] hover:underline cursor-pointer"
              >
                + Add Here
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                No tasks or errands scheduled on {selectedDate}.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
                {selectedDayTasks.map((t) => {
                  const isDone = t.status === 'done';
                  return (
                    <div key={t.id} className="p-3 flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleTaskDone(t.id, isDone ? 'todo' : 'done')}
                        className="flex items-start gap-2 text-left cursor-pointer"
                      >
                        {isDone ? (
                          <CheckSquare className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#94A3B8] mt-0.5 shrink-0" />
                        )}
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              isDone ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                            }`}
                          >
                            {t.titleEn}
                          </p>
                          <p dir="rtl" className="font-arabic text-[11px] text-[#6B7280] text-left">
                            {t.titleAr}
                          </p>
                          <p className="font-mono-num text-[11px] text-[#4B5563] mt-0.5">
                            {t.scheduledTimeStart
                              ? `${t.scheduledTimeStart}–${t.scheduledTimeEnd}`
                              : `${t.estimatedMinutes}m`}{' '}
                            · {t.category.replace(/_/g, ' ')}
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#111827]">
              Spaced Reviews on This Day ({selectedDayReviews.length})
            </p>
            {selectedDayReviews.length === 0 ? (
              <p className="text-xs text-[#6B7280]">No spaced reviews scheduled.</p>
            ) : (
              <ul className="space-y-1.5 text-xs text-[#374151]">
                {selectedDayReviews.map((r) => (
                  <li key={r.id} className="border border-[#E2E8F0] rounded px-3 py-2">
                    <p className="font-medium text-[#111827]">{r.titleEn}</p>
                    <p className="text-[11px] text-[#0F766E] mt-0.5">{r.intervalLabel}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
