import { useState } from 'react';
import { Sparkles, AlertCircle, ExternalLink } from 'lucide-react';
import type { TaskStatus } from '../data/syllabi.ts';
import type { PlannerTask } from '../utils/plannerEngine.ts';
import { addDaysIso } from '../utils/plannerEngine.ts';

interface KanbanBoardProps {
  tasks: PlannerTask[];
  referenceDate: string;
  examDate: string;
  onChangeTaskStatus: (taskId: string, nextStatus: TaskStatus) => void;
}

interface TriageRecommendation {
  taskId: string;
  priorityScore: number;
  priorityConfidence: number;
  recommendedSlot: string;
  slotConfidence: number;
}

const COLUMNS: { id: TaskStatus; titleEn: string; titleAr: string }[] = [
  { id: 'todo', titleEn: 'To Do', titleAr: 'قيد الانتظار' },
  { id: 'in_progress', titleEn: 'In Progress', titleAr: 'قيد التنفيذ' },
  { id: 'review', titleEn: 'Review', titleAr: 'مراجعة' },
  { id: 'done', titleEn: 'Done', titleAr: 'تم' },
];

const SLOT_LABELS: Record<string, string> = {
  night_peak: 'Night Peak Focus',
  iti_or_day: 'ITI / Day Block',
  friday_open: 'Friday Open Block',
  defer_backlog: 'Defer to Backlog',
};

export function KanbanBoard({
  tasks,
  referenceDate,
  examDate,
  onChangeTaskStatus,
}: KanbanBoardProps) {
  const [scope, setScope] = useState<'all' | 'today' | 'week'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [isTriaging, setIsTriaging] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [triageMap, setTriageMap] = useState<Record<string, TriageRecommendation>>({});

  const weekEnd = addDaysIso(referenceDate, 7);

  const filteredTasks = tasks.filter((t) => {
    if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
    if (scope === 'today') return t.dueDate <= referenceDate;
    if (scope === 'week') return t.dueDate <= weekEnd;
    return true;
  });

  const handleSmartTriage = async () => {
    const activeTasks = filteredTasks.filter((t) => t.status !== 'done').slice(0, 12);
    if (activeTasks.length === 0) return;

    setIsTriaging(true);
    setTriageError(null);
    try {
      const res = await fetch('/api/decide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'triage_tasks',
          referenceDate,
          examDate,
          tasks: activeTasks.map((t) => ({
            id: t.id,
            titleEn: t.titleEn,
            category: t.category,
            dueDate: t.dueDate,
            estimatedMinutes: t.estimatedMinutes,
            notes: t.notes,
          })),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'AI Priority Triage requires the live server backend and is not available on static hosting (GitHub Pages).',
        );
      }

      const data = (await res.json()) as {
        error?: string;
        results?: TriageRecommendation[];
      };

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      const nextMap: Record<string, TriageRecommendation> = { ...triageMap };
      (data.results || []).forEach((r) => {
        nextMap[r.taskId] = r;
      });
      setTriageMap(nextMap);
    } catch (err) {
      setTriageError(
        err instanceof Error ? err.message : 'Unable to run priority scoring right now.',
      );
    } finally {
      setIsTriaging(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
            Execution Kanban &amp; Priority Triage
            <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
              لوحة المهام والفرز
            </span>
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Single task registry synced across Today, This Week, and ISTQB/ITI trackers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'today', 'week'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                scope === s
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
              }`}
            >
              {s === 'all' ? 'All Tasks' : s === 'today' ? 'Today / Overdue' : 'This Week'}
            </button>
          ))}

          <select
            aria-label="Filter tasks by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-md bg-white text-[#374151]"
          >
            <option value="ALL">All Tracks</option>
            <option value="ISTQB_CTFL">ISTQB CTFL</option>
            <option value="ISTQB_CT_GENAI">ISTQB CT-GenAI</option>
            <option value="ITI">ITI Track</option>
            <option value="Religious_Study">Religious Study</option>
            <option value="Freelance_TestIO">test.io / Freelance</option>
            <option value="Work_Flex">Flexible Work</option>
            <option value="Mom_Time">Mom Time</option>
            <option value="English_Speaking">English Speaking</option>
          </select>

          <button
            type="button"
            onClick={handleSmartTriage}
            disabled={isTriaging}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#0F766E] text-white hover:bg-[#0D5F59] disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isTriaging ? 'Scoring Tasks...' : 'Score & Slot Tasks (AI)'}</span>
          </button>
        </div>
      </div>

      {triageError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md px-4 py-3 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{triageError}</span>
        </div>
      )}

      {/* 4-Column Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks
            .filter((t) => t.status === col.id)
            .sort((a, b) => {
              const scoreA = triageMap[a.id]?.priorityScore ?? -1;
              const scoreB = triageMap[b.id]?.priorityScore ?? -1;
              if (scoreA !== scoreB) return scoreB - scoreA;
              return a.dueDate.localeCompare(b.dueDate);
            });

          return (
            <section
              key={col.id}
              className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg"
            >
              <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#111827]">{col.titleEn}</h2>
                  <p className="font-arabic text-[11px] text-[#6B7280]">{col.titleAr}</p>
                </div>
                <span className="font-mono-num text-xs text-[#6B7280]">{colTasks.length}</span>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {colTasks.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-[#94A3B8] text-center">No tasks</p>
                ) : (
                  colTasks.map((task) => {
                    const triage = triageMap[task.id];
                    return (
                      <article key={task.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#111827] leading-snug">
                            {task.titleEn}
                          </h3>
                          {task.url && (
                            <a
                              href={task.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open course link"
                              className="text-[#1E3A5F] hover:text-[#0F766E] shrink-0"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        <p dir="rtl" className="font-arabic text-xs text-[#6B7280] text-left">
                          {task.titleAr}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#4B5563]">
                          <span>{task.category.replace(/_/g, ' ')}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{task.estimatedMinutes}m</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{task.dueDate}</span>
                          {task.isFlexible && (
                            <span className="text-[#0F766E]">· Flexible</span>
                          )}
                          {task.isUrgent && (
                            <span className="text-[#B45309] font-medium">· Urgent</span>
                          )}
                        </div>

                        {triage && (
                          <div className="pt-2 border-t border-[#F1F5F9] text-[11px] text-[#1E3A5F] flex items-center justify-between">
                            <span>
                              Slot: {SLOT_LABELS[triage.recommendedSlot] || triage.recommendedSlot}
                            </span>
                            <span className="font-mono-num font-semibold">
                              Score {triage.priorityScore.toFixed(1)}/3
                            </span>
                          </div>
                        )}

                        <div className="pt-1">
                          <select
                            aria-label={`Move ${task.titleEn} status`}
                            value={task.status}
                            onChange={(e) =>
                              onChangeTaskStatus(task.id, e.target.value as TaskStatus)
                            }
                            className="w-full px-2 py-1 text-xs border border-[#E2E8F0] rounded bg-[#F8F9FA] text-[#374151]"
                          >
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="review">Review</option>
                            <option value="done">Done</option>
                          </select>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
