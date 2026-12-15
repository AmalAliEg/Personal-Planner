import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { TrackCategory } from '../data/syllabi.ts';
import type { PlannerTask } from '../utils/plannerEngine.ts';

interface AddTaskModalProps {
  isOpen: boolean;
  defaultDate: string;
  onClose: () => void;
  onCreateTask: (task: PlannerTask) => void;
}

const CATEGORY_OPTIONS: { value: TrackCategory; label: string }[] = [
  { value: 'Personal_Errand', label: 'Personal Errand / Outing (مشوار / مهمة خارجية)' },
  { value: 'ITI', label: 'ITI Lab / Course Assignment' },
  { value: 'ISTQB_CTFL', label: 'ISTQB CTFL v4.0.1 Study' },
  { value: 'ISTQB_CT_GENAI', label: 'ISTQB CT-GenAI v1.1 Hands-on' },
  { value: 'Religious_Study', label: 'Religious Study Session' },
  { value: 'Freelance_TestIO', label: 'test.io / Freelance Task' },
  { value: 'English_Speaking', label: 'English Speaking Drill' },
  { value: 'Work_Flex', label: 'Flexible Work Block' },
  { value: 'Mom_Time', label: 'Mom Quality Time / Outing' },
];

export function AddTaskModal({ isOpen, defaultDate, onClose, onCreateTask }: AddTaskModalProps) {
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [category, setCategory] = useState<TrackCategory>('Personal_Errand');
  const [dueDate, setDueDate] = useState(defaultDate);
  const [scheduledTimeStart, setScheduledTimeStart] = useState('');
  const [scheduledTimeEnd, setScheduledTimeEnd] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(60);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isFlexible, setIsFlexible] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDueDate(defaultDate);
    }
  }, [isOpen, defaultDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim()) return;

    const hasTimes = scheduledTimeStart.trim() && scheduledTimeEnd.trim();
    const newTask: PlannerTask = {
      id: `task-custom-${Date.now()}`,
      titleEn: titleEn.trim(),
      titleAr: titleAr.trim() || titleEn.trim(),
      category,
      status: 'todo',
      dueDate: dueDate || defaultDate,
      scheduledTimeStart: hasTimes ? scheduledTimeStart.trim() : undefined,
      scheduledTimeEnd: hasTimes ? scheduledTimeEnd.trim() : undefined,
      estimatedMinutes: Math.max(10, Number(estimatedMinutes) || 45),
      isUrgent,
      isImportant: true,
      isFlexible,
      notes: notes.trim() || undefined,
      reviewStep: 0,
    };
    onCreateTask(newTask);
    setTitleEn('');
    setTitleAr('');
    setScheduledTimeStart('');
    setScheduledTimeEnd('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/35 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-title"
    >
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg w-full max-w-lg p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 id="add-task-title" className="text-base font-semibold text-[#111827]">
              Add Errand, Lab, or Study Task
            </h2>
            <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
              إضافة مشوار شخصي أو تكليف ITI أو مهمة جديدة (تظهر في التقويم وجدول اليوم)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="task-title-en" className="block text-xs font-medium text-[#374151] mb-1">
              Task or Errand Title
            </label>
            <input
              id="task-title-en"
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g., Doctor appointment / ITI Lab 3 / Bank errand"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label htmlFor="task-title-ar" className="block text-xs font-medium text-[#374151] mb-1">
              Arabic Label (اختياري)
            </label>
            <input
              id="task-title-ar"
              type="text"
              dir="rtl"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: مشوار أو معمل ITI"
              className="font-arabic w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="task-category" className="block text-xs font-medium text-[#374151] mb-1">
                Category
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TrackCategory)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-minutes" className="block text-xs font-medium text-[#374151] mb-1">
                Est. Minutes
              </label>
              <input
                id="task-minutes"
                type="number"
                min={10}
                max={480}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="font-mono-num w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="task-due" className="block text-xs font-medium text-[#374151] mb-1">
                Date
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="font-mono-num w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>

            <div>
              <label htmlFor="task-time-start" className="block text-xs font-medium text-[#374151] mb-1">
                From Time (optional)
              </label>
              <input
                id="task-time-start"
                type="time"
                value={scheduledTimeStart}
                onChange={(e) => setScheduledTimeStart(e.target.value)}
                className="font-mono-num w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>

            <div>
              <label htmlFor="task-time-end" className="block text-xs font-medium text-[#374151] mb-1">
                To Time (optional)
              </label>
              <input
                id="task-time-end"
                type="time"
                value={scheduledTimeEnd}
                onChange={(e) => setScheduledTimeEnd(e.target.value)}
                className="font-mono-num w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#1E3A5F]"
              />
              <span>Urgent</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={isFlexible}
                onChange={(e) => setIsFlexible(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#1E3A5F]"
              />
              <span>Flexible Slot</span>
            </label>
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-medium text-[#374151] mb-1">
              Notes / Deliverable Link
            </label>
            <textarea
              id="task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional lab details or repo link..."
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#4B5563] border border-[#E2E8F0] rounded-md hover:bg-[#F8F9FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162D4A] cursor-pointer"
            >
              Save to Planner
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
