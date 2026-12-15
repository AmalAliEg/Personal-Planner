import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  CheckCircle2,
  Circle,
  AlertTriangle,
  HelpCircle,
  CheckSquare,
  Square,
} from 'lucide-react';
import type { PlannerSettings, TaskStatus } from '../data/syllabi.ts';
import {
  diffDaysIso,
  generateDailySchedule,
  type PlannerTask,
  type SpacedRepetitionItem,
} from '../utils/plannerEngine.ts';

interface DailyOverviewProps {
  settings: PlannerSettings;
  onUpdateSettings: (next: PlannerSettings) => void;
  selectedDate: string;
  onChangeDate: (dateIso: string) => void;
  tasks: PlannerTask[];
  onToggleTaskDone: (taskId: string, nextStatus: TaskStatus) => void;
  spacedQueue: SpacedRepetitionItem[];
  onCompleteSpacedItem: (item: SpacedRepetitionItem) => void;
  completedPrayers: Record<string, boolean>;
  onTogglePrayer: (prayerKey: string) => void;
  morningCheckDone: boolean;
  onToggleMorningCheck: () => void;
  weeklyReviewDone: boolean;
  onToggleWeeklyReview: () => void;
}

const PRAYER_LIST: { key: keyof PlannerSettings['prayerTimes']; labelEn: string; labelAr: string }[] = [
  { key: 'fajr', labelEn: 'Fajr', labelAr: 'الفجر' },
  { key: 'dhuhr', labelEn: 'Dhuhr', labelAr: 'الظهر' },
  { key: 'asr', labelEn: 'Asr', labelAr: 'العصر' },
  { key: 'maghrib', labelEn: 'Maghrib', labelAr: 'المغرب' },
  { key: 'isha', labelEn: 'Isha', labelAr: 'العشاء' },
];

export function DailyOverview({
  settings,
  onUpdateSettings,
  selectedDate,
  onChangeDate,
  tasks,
  onToggleTaskDone,
  spacedQueue,
  onCompleteSpacedItem,
  completedPrayers,
  onTogglePrayer,
  morningCheckDone,
  onToggleMorningCheck,
  weeklyReviewDone,
  onToggleWeeklyReview,
}: DailyOverviewProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showSpacedRules, setShowSpacedRules] = useState(false);

  // Pomodoro state (25m focus / 5m short break / 15m long break after 4 sessions)
  const [pomodoroMode, setPomodoroMode] = useState<'focus' | 'short_break' | 'long_break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (pomodoroMode === 'focus') {
            const nextCount = sessionsCompleted + 1;
            setSessionsCompleted(nextCount);
            if (nextCount % 4 === 0) {
              setPomodoroMode('long_break');
              return 15 * 60;
            }
            setPomodoroMode('short_break');
            return 5 * 60;
          }
          setPomodoroMode('focus');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, pomodoroMode, sessionsCompleted]);

  const switchPomodoroMode = (mode: 'focus' | 'short_break' | 'long_break') => {
    setIsRunning(false);
    setPomodoroMode(mode);
    setSecondsLeft(mode === 'focus' ? 25 * 60 : mode === 'short_break' ? 5 * 60 : 15 * 60);
  };

  const schedule = generateDailySchedule(selectedDate, settings, tasks);
  const dayTasks = tasks.filter((t) => t.dueDate === selectedDate);
  const daysToExam = diffDaysIso(settings.startDate, settings.examDate);
  const dueTodayItems = spacedQueue.filter((q) => q.isDueToday).slice(0, 5);
  const activeHorizonEnd = settings.extendScholarshipTo12Months
    ? settings.extendedHorizonEnd
    : settings.horizonEnd;
  const istqbIntervals = settings.istqbIntervalsDays || [1, 3, 7];
  const itiCycles = settings.itiReviewCycleDays || [7, 30, 90];

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      {/* Header Row + Quick Day Presets */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
            Daily Execution &amp; Time Blocks
            <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
              الجدول اليومي الواقعي
            </span>
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Horizon <span className="font-mono-num">{settings.horizonStart}</span> →{' '}
            <span className="font-mono-num">{activeHorizonEnd}</span> · Peak focus at{' '}
            <span className="font-medium text-[#111827]">Night</span> · Sleep target{' '}
            <span className="font-mono-num">{settings.sleepMinHours}h+</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeDate('2026-12-15')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              selectedDate === '2026-12-15'
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
            }`}
          >
            Sun–Thu ITI
          </button>
          <button
            type="button"
            onClick={() => onChangeDate('2026-12-19')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              selectedDate === '2026-12-19'
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
            }`}
          >
            Sat (12–19 ITI)
          </button>
          <button
            type="button"
            onClick={() => onChangeDate('2026-12-18')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              selectedDate === '2026-12-18'
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
            }`}
          >
            Friday Open + Rest
          </button>
          <input
            type="date"
            aria-label="Select schedule date"
            value={selectedDate}
            onChange={(e) => onChangeDate(e.target.value)}
            className="font-mono-num px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-md bg-white text-[#111827]"
          />
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E2E8F0] rounded-md bg-white text-[#374151] hover:bg-[#F8F9FA] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Inline Settings Editor (DRY Settings source of truth) */}
      {showSettings && (
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                Planner Rules &amp; Constraints (Single Source of Truth)
              </h2>
              <p className="font-arabic text-xs text-[#6B7280]">
                إعدادات الخطة القابلة للتعديل: تاريخ امتحان ISTQB، تبديل 9 أو 12 شهراً، ومواعيد الصلاة بالجيزة
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              Done
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                ISTQB Exam Date
              </label>
              <input
                type="date"
                value={settings.examDate}
                onChange={(e) => onUpdateSettings({ ...settings, examDate: e.target.value })}
                className="font-mono-num w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Primary Retake Track (21 Jan)
              </label>
              <select
                value={settings.examTrack}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    examTrack: e.target.value as PlannerSettings['examTrack'],
                  })
                }
                className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-md bg-white"
              >
                <option value="ISTQB_CTFL">ISTQB CTFL v4.0.1 (Retake First)</option>
                <option value="ISTQB_CT_GENAI">ISTQB CT-GenAI v1.1</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Sun–Thu Commute Home
              </label>
              <input
                type="time"
                value={settings.commuteArriveHomeSunThu}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, commuteArriveHomeSunThu: e.target.value })
                }
                className="font-mono-num w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-md"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.extendScholarshipTo12Months}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      extendScholarshipTo12Months: e.target.checked,
                    })
                  }
                />
                <span>Extend ITI Horizon to 12 Months (2027-10-31)</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4 pt-4 border-t border-[#E2E8F0]">
            {PRAYER_LIST.map((p) => (
              <div key={p.key}>
                <label className="block text-xs text-[#4B5563] mb-1">
                  {p.labelEn} <span className="font-arabic">({p.labelAr})</span>
                </label>
                <input
                  type="time"
                  value={settings.prayerTimes[p.key]}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      prayerTimes: { ...settings.prayerTimes, [p.key]: e.target.value },
                    })
                  }
                  className="font-mono-num w-full px-2 py-1 text-xs border border-[#E2E8F0] rounded-md"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3-Metric Strip (No extra decorative bloat, clean hairline surface) */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
        <div className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
            ISTQB Exam Countdown · العد التنازلي
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#111827] mt-1.5">
            {daysToExam} days
          </p>
          <p className="text-xs text-[#4B5563] mt-1">
            Target <span className="font-mono-num">{settings.examDate}</span> ·{' '}
            {settings.examTrack === 'ISTQB_CTFL' ? 'CTFL v4.0.1' : 'CT-GenAI v1.1'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
            {schedule.dayNameEn} Load · <span className="font-arabic">{schedule.dayNameAr}</span>
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#111827] mt-1.5">
            {(schedule.totalStudyMinutes / 60).toFixed(1)}h study
          </p>
          <p className="text-xs text-[#4B5563] mt-1">
            Sleep <span className="font-mono-num">{(schedule.totalSleepMinutes / 60).toFixed(1)}h</span>{' '}
            · Buffer &amp; Rest{' '}
            <span className="font-mono-num">{schedule.totalRestBufferMinutes}m</span>
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
            Spaced Repetition Due · المراجعة المتباعدة
          </p>
          <p className="font-mono-num text-2xl font-semibold text-[#111827] mt-1.5">
            {dueTodayItems.length} due
          </p>
          <p className="text-xs text-[#4B5563] mt-1">
            ISTQB +{istqbIntervals.join('/+')}d · ITI {itiCycles.join('d/')}d
          </p>
        </div>
      </section>

      {/* Main 12-Column Grid: 8 Cols Timeline + 4 Cols Pomodoro/Prayers/Spaced Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Daily Time-Block Schedule */}
        <section className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                {schedule.dayNameEn} Schedule ({schedule.dateIso})
              </h2>
              <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                {schedule.dayType === 'saturday_iti'
                  ? 'السبت: ITI من 12:00 ظهراً حتى 7:00 مساءً + ذروة التركيز الليلية'
                  : schedule.dayType === 'friday_open'
                    ? 'الجمعة: يوم حر يتضمن كتلة راحة محمية + وقت/خروجة ماما + امتحان تجريبي'
                    : 'الأحد–الخميس: خروج 07:20، ITI 09:00–16:00، عودة ~17:45، ذروة مسائية'}
              </p>
            </div>
            <span className="font-mono-num text-xs text-[#6B7280]">
              {schedule.blocks.length} blocks
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {schedule.blocks.map((block) => {
              const isPeak =
                block.category === 'ISTQB_CTFL' || block.category === 'ISTQB_CT_GENAI';
              const isErrand = block.category === 'Personal_Errand' || block.isCustomTask;
              const hasConflict = Boolean(block.conflictsWith);
              return (
                <div
                  key={block.id}
                  className={`px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    hasConflict
                      ? 'bg-[#FFFBEB]'
                      : isErrand
                        ? 'bg-[#F0FDF4]'
                        : isPeak
                          ? 'bg-[#F8FAFC]'
                          : ''
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <span className="font-mono-num text-xs font-medium text-[#374151] w-28 shrink-0">
                      {block.startTime}–{block.endTime}
                    </span>
                    <div>
                      <p
                        className={`text-sm ${
                          isPeak ? 'font-semibold text-[#1E3A5F]' : 'font-medium text-[#111827]'
                        }`}
                      >
                        {block.titleEn}
                      </p>
                      <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                        {block.titleAr}
                      </p>
                      {hasConflict && (
                        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B45309] mt-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Overlaps with: {block.conflictsWith}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#6B7280] shrink-0 sm:pl-4">
                    {block.isCustomTask && (
                      <span className="text-[#0F766E] font-medium">Custom · مشوار/مهمة</span>
                    )}
                    {block.isFlexible && <span>Flexible · مرن</span>}
                    {block.isDualPurpose && <span>Dual-Purpose</span>}
                    <span className="font-mono-num font-medium text-[#374151]">
                      {block.durationMinutes}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tasks & Personal Errands Due on Selected Date */}
          <div className="border-t border-[#E2E8F0] px-5 py-4 bg-[#F8F9FA]/50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-[#111827]">
                Tasks &amp; Personal Errands on {selectedDate} · مهام ومشاوير اليوم ({dayTasks.length})
              </h3>
            </div>
            {dayTasks.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                No custom tasks or errands assigned to {selectedDate}. Use + Add Lab / Task to add one.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-md">
                {dayTasks.map((t) => {
                  const isDone = t.status === 'done';
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onToggleTaskDone(t.id, isDone ? 'todo' : 'done')}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F9FA] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {isDone ? (
                          <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#94A3B8] shrink-0" />
                        )}
                        <span className="min-w-0">
                          <span
                            className={`block text-xs font-medium truncate ${
                              isDone ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                            }`}
                          >
                            {t.titleEn}
                          </span>
                          <span dir="rtl" className="font-arabic block text-[11px] text-[#6B7280] text-left">
                            {t.titleAr}
                          </span>
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#4B5563] shrink-0">
                        {t.scheduledTimeStart
                          ? `${t.scheduledTimeStart}–${t.scheduledTimeEnd}`
                          : `${t.estimatedMinutes}m`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Rail: Pomodoro + Prayers + Daily/Weekly Review + Spaced Repetition */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Built-in 25/5 Pomodoro Timer */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111827]">Focus Timer · بومودورو</h2>
              <span className="font-mono-num text-xs text-[#6B7280]">
                {sessionsCompleted}/4 cycles
              </span>
            </div>

            <div className="flex items-center gap-2 mt-3">
              {(
                [
                  { id: 'focus', label: '25m Focus' },
                  { id: 'short_break', label: '5m Break' },
                  { id: 'long_break', label: '15m Long' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchPomodoroMode(m.id)}
                  className={`px-2.5 py-1 text-xs rounded-md border cursor-pointer ${
                    pomodoroMode === m.id
                      ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] font-medium'
                      : 'bg-white text-[#4B5563] border-[#E2E8F0] hover:bg-[#F8F9FA]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono-num text-3xl font-semibold tracking-tight text-[#111827]">
                {formattedTimer}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#0F766E] text-white hover:bg-[#0D5F59] cursor-pointer"
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isRunning ? 'Pause' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchPomodoroMode(pomodoroMode)}
                  aria-label="Reset timer"
                  className="p-2 rounded-md border border-[#E2E8F0] text-[#4B5563] hover:text-[#111827] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* 5x Daily Prayers (Giza Static Editable) + Morning/Weekly Review */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Daily Prayers (Giza) &amp; Routines
            </h2>
            <p className="font-arabic text-xs text-[#6B7280] mt-0.5">
              الصلوات الخمس ومراجعة الصباح (5 د) ومراجعة السبت (20 د)
            </p>

            <div className="mt-3 divide-y divide-[#E2E8F0]">
              {PRAYER_LIST.map((p) => {
                const checked = Boolean(completedPrayers[p.key]);
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => onTogglePrayer(p.key)}
                    className="w-full py-2 flex items-center justify-between text-left cursor-pointer hover:bg-[#F8F9FA]"
                  >
                    <span className="inline-flex items-center gap-2 text-xs text-[#111827]">
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#CBD5E1]" />
                      )}
                      <span className={checked ? 'line-through text-[#6B7280]' : 'font-medium'}>
                        {p.labelEn}
                      </span>
                      <span className="font-arabic text-[#6B7280]">{p.labelAr}</span>
                    </span>
                    <span className="font-mono-num text-xs text-[#4B5563]">
                      {settings.prayerTimes[p.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-2">
              <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={morningCheckDone}
                  onChange={onToggleMorningCheck}
                />
                <span>Morning 5m Plan Check (مراجعة 5 دقائق صباحاً)</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={weeklyReviewDone}
                  onChange={onToggleWeeklyReview}
                />
                <span>Saturday 20m Weekly Review (مراجعة السبت مساءً)</span>
              </label>
            </div>
          </section>

          {/* Spaced Repetition Due Queue */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#111827]">
                  Spaced Repetition Queue
                </h2>
                <p className="font-mono-num text-[11px] text-[#6B7280]">
                  {spacedQueue.length} tracked · {dueTodayItems.length} due
                </p>
              </div>
              <button
                type="button"
                aria-expanded={showSpacedRules}
                onClick={() => setShowSpacedRules((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showSpacedRules ? 'Hide Rules' : 'Rules · القواعد'}</span>
              </button>
            </div>

            {showSpacedRules && (
              <div className="mt-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-3 text-xs">
                <p dir="rtl" className="font-arabic text-[#374151] text-left leading-relaxed">
                  المواعيد بتتحدد تلقائياً حسب تاريخ أول مذاكرة أو آخر ضغطة على Reviewed: في ISTQB بنمشي على فترات تصاعدية ثم مراجعة قبل الامتحان بيومين، وفي كورسات ITI المكتملة بتدور على دورات خفيفة (أسبوع / شهر / 3 شهور). تقدري تعدلي عدد الأيام هنا:
                </p>

                <div>
                  <p className="font-medium text-[#111827] mb-1">
                    ISTQB Cycles (days after study/review → Pre-Exam)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                      <input
                        key={idx}
                        type="number"
                        min={1}
                        max={60}
                        aria-label={`ISTQB interval step ${idx + 1}`}
                        value={istqbIntervals[idx]}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          const next: [number, number, number] = [...istqbIntervals] as [
                            number,
                            number,
                            number,
                          ];
                          next[idx] = val;
                          onUpdateSettings({ ...settings, istqbIntervalsDays: next });
                        }}
                        className="font-mono-num px-2 py-1 border border-[#E2E8F0] rounded bg-white text-xs"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-medium text-[#111827] mb-1">
                    Completed ITI Review Cycles (days: 1w / 1m / 3m)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                      <input
                        key={idx}
                        type="number"
                        min={1}
                        max={180}
                        aria-label={`ITI review cycle step ${idx + 1}`}
                        value={itiCycles[idx]}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          const next: [number, number, number] = [...itiCycles] as [
                            number,
                            number,
                            number,
                          ];
                          next[idx] = val;
                          onUpdateSettings({ ...settings, itiReviewCycleDays: next });
                        }}
                        className="font-mono-num px-2 py-1 border border-[#E2E8F0] rounded bg-white text-xs"
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {dueTodayItems.length === 0 ? (
              <p className="text-xs text-[#6B7280] mt-3">
                All due revisions for {settings.startDate} are clear.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#E2E8F0]">
                {dueTodayItems.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[#111827]">{item.titleEn}</p>
                      <p className="text-[11px] text-[#6B7280] mt-0.5">
                        {item.intervalLabel} · Due{' '}
                        <span className="font-mono-num">{item.dueDate}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCompleteSpacedItem(item)}
                      className="text-xs font-medium text-[#0F766E] hover:underline shrink-0 cursor-pointer"
                    >
                      Reviewed
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
