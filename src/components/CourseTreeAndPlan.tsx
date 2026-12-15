import { useState } from 'react';
import { ChevronDown, ChevronRight, CheckSquare, Square, ExternalLink } from 'lucide-react';
import {
  ISTQB_CTFL_CHAPTERS,
  ISTQB_CT_GENAI_CHAPTERS,
  ITI_COMPLETED_COURSES,
  ITI_UPCOMING_COURSES,
  RELIGIOUS_BIBLIOGRAPHY_MAP,
  RELIGIOUS_MODULES,
  TEST_IO_COURSE_URL,
  type ItiCourse,
  type PlannerSettings,
  type SyllabusChapter,
} from '../data/syllabi.ts';
import { buildBackwardExamPlan } from '../utils/plannerEngine.ts';

interface CourseTreeAndPlanProps {
  settings: PlannerSettings;
  completedIds: Record<string, boolean>;
  onToggleCompleteId: (id: string) => void;
  itiScheduleOverrides: Record<string, { start?: string; end?: string }>;
  onUpdateItiCourseDate: (courseId: string, field: 'start' | 'end', value: string) => void;
}

type TreeSubView = 'backward' | 'ctfl' | 'genai' | 'iti' | 'religious';

export function CourseTreeAndPlan({
  settings,
  completedIds,
  onToggleCompleteId,
  itiScheduleOverrides,
  onUpdateItiCourseDate,
}: CourseTreeAndPlanProps) {
  const [subView, setSubView] = useState<TreeSubView>('backward');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'ctfl-ch1': true,
    'genai-ch2': true,
    'rel-philosophy': true,
  });

  const toggleExpand = (id: string) => {
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const backwardMilestones = buildBackwardExamPlan(settings, ISTQB_CTFL_CHAPTERS);

  const newlyCompletedUpcoming: ItiCourse[] = ITI_UPCOMING_COURSES.filter((c) =>
    Boolean(completedIds[c.id]),
  ).map((c) => ({ ...c, phase: 'Completed' }));
  const remainingUpcoming: ItiCourse[] = ITI_UPCOMING_COURSES.filter(
    (c) => !completedIds[c.id],
  );
  const allCompletedIti: ItiCourse[] = [...ITI_COMPLETED_COURSES, ...newlyCompletedUpcoming];

  const renderChapterTree = (chapters: SyllabusChapter[], labelEn: string, labelAr: string) => {
    const totalBaseMins = chapters.reduce((sum, c) => sum + c.instructionMinutes, 0);
    const totalStudyMins = chapters.reduce(
      (sum, c) => sum + Math.round(c.instructionMinutes * c.recommendedSelfStudyMultiplier),
      0,
    );

    return (
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">{labelEn}</h2>
            <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
              {labelAr}
            </p>
          </div>
          <div className="font-mono-num text-xs text-[#4B5563]">
            {totalBaseMins}m syllabus · ~{totalStudyMins}m realistic self-study (2x–2.5x)
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {chapters.map((ch) => {
            const isOpen = Boolean(expandedChapters[ch.id]);
            const chDoneCount = ch.subtopics.filter((s) => completedIds[s.id]).length;
            const isChapterDone =
              Boolean(completedIds[ch.id]) ||
              (ch.subtopics.length > 0 && chDoneCount === ch.subtopics.length);
            return (
              <div key={ch.id} className="bg-white">
                <div className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F8F9FA]">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleCompleteId(ch.id)}
                      aria-label={`Mark ${ch.titleEn} completed`}
                      className="text-left cursor-pointer shrink-0"
                    >
                      {isChapterDone ? (
                        <CheckSquare className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#94A3B8]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpand(ch.id)}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#6B7280] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            isChapterDone ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                          }`}
                        >
                          Ch {ch.chapterNumber}: {ch.titleEn}
                        </p>
                        <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                          {ch.titleAr}
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[#4B5563] shrink-0">
                    <span className="font-mono-num">
                      {chDoneCount}/{ch.subtopics.length} sections
                    </span>
                    <span className="font-mono-num text-[#1E3A5F] font-medium">
                      {ch.instructionMinutes}m → ~
                      {Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier)}m
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#E2E8F0] bg-[#F8F9FA] px-5 py-3 space-y-3">
                    {ch.subtopics.map((sub) => {
                      const checked = Boolean(completedIds[sub.id]);
                      return (
                        <div
                          key={sub.id}
                          className="bg-white border border-[#E2E8F0] rounded-md p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => onToggleCompleteId(sub.id)}
                              className="flex items-start gap-2.5 text-left cursor-pointer"
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#94A3B8] mt-0.5 shrink-0" />
                              )}
                              <div>
                                <p
                                  className={`text-sm font-medium ${
                                    checked ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                                  }`}
                                >
                                  <span className="font-mono-num text-[#1E3A5F] mr-1.5">
                                    {sub.code}
                                  </span>
                                  {sub.titleEn}
                                </p>
                                <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                                  {sub.titleAr}
                                </p>
                              </div>
                            </button>
                          </div>

                          <ul className="mt-2.5 pl-6 space-y-1 text-xs text-[#4B5563] list-disc">
                            {sub.learningObjectives.map((lo) => (
                              <li key={lo}>{lo}</li>
                            ))}
                          </ul>

                          {sub.handsOnObjectives && sub.handsOnObjectives.length > 0 && (
                            <div className="mt-2.5 pl-6 pt-2 border-t border-[#E2E8F0]">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                                Hands-On Objectives
                              </p>
                              <ul className="mt-1 space-y-1 text-xs text-[#374151] list-disc pl-4">
                                {sub.handsOnObjectives.map((ho) => (
                                  <li key={ho}>{ho}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderItiGroup = (
    titleEn: string,
    titleAr: string,
    courses: ItiCourse[],
    editableDates: boolean,
  ) => (
    <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#111827]">{titleEn}</h3>
          <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
            {titleAr}
          </p>
        </div>
        <span className="font-mono-num text-xs text-[#6B7280]">{courses.length} courses</span>
      </div>

      {courses.length === 0 ? (
        <div className="px-5 py-4 text-xs text-[#6B7280]">
          All upcoming courses in this list are completed!
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {courses.map((course) => {
            const checked = Boolean(completedIds[course.id]);
            const dates = itiScheduleOverrides[course.id] || {};
            const wasMovedFromUpcoming = course.id.startsWith('iti-u-') && checked;
            return (
              <div
                key={course.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onToggleCompleteId(course.id)}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  {checked || course.phase === 'Completed' ? (
                    <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#94A3B8] shrink-0" />
                  )}
                  <div>
                    <p
                      className={`text-sm ${
                        checked ? 'line-through text-[#6B7280]' : 'font-medium text-[#111827]'
                      }`}
                    >
                      {course.name}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {course.group} ·{' '}
                      {wasMovedFromUpcoming
                        ? 'Synced to Completed + Kanban + Spaced Review (1w/1m/3m) · تم النقل للمكتمل'
                        : course.phase === 'Completed'
                          ? 'Spaced review (1w / 1m / 3m)'
                          : 'Upcoming ITI track · Check to move to Completed'}
                    </p>
                  </div>
                </button>

                {editableDates && (
                  <div className="flex items-center gap-2 text-xs shrink-0">
                    <input
                      type="date"
                      aria-label={`${course.name} start date`}
                      value={dates.start || ''}
                      onChange={(e) => onUpdateItiCourseDate(course.id, 'start', e.target.value)}
                      className="font-mono-num px-2 py-1 border border-[#E2E8F0] rounded text-xs text-[#374151]"
                    />
                    <span className="text-[#94A3B8]">→</span>
                    <input
                      type="date"
                      aria-label={`${course.name} end date`}
                      value={dates.end || ''}
                      onChange={(e) => onUpdateItiCourseDate(course.id, 'end', e.target.value)}
                      className="font-mono-num px-2 py-1 border border-[#E2E8F0] rounded text-xs text-[#374151]"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
            Curriculum Tree &amp; Backward Plan
            <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
              شجرة المناهج والخطة العكسية
            </span>
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Structured hierarchy across ISTQB CTFL v4.0.1, CT-GenAI v1.1, ITI 1,362h roadmap, and
            the 5-module Religious Study track.
          </p>
        </div>

        <a
          href={TEST_IO_COURSE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline shrink-0"
        >
          <span>test.io Tester Path</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Sub-view switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {(
          [
            { id: 'backward', label: 'Backward Plan → Jan 21' },
            { id: 'ctfl', label: 'ISTQB CTFL v4.0.1 (1,135m)' },
            { id: 'genai', label: 'ISTQB CT-GenAI v1.1 (815m)' },
            { id: 'iti', label: 'ITI Track (1,362 hrs)' },
            { id: 'religious', label: 'Religious Study (5 Modules)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubView(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              subView === tab.id
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subView === 'backward' && (
        <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                Backward Plan Anchored to {settings.examDate} (CTFL Retake First → CT-GenAI After)
              </h2>
              <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                خطة عكسية من {settings.startDate} إلى يوم الامتحان {settings.examDate} مع 4 أيام للامتحانات التجريبية والمراجعة، يليها استكمال CT-GenAI العملي
              </p>
            </div>
            <span className="font-mono-num text-xs text-[#6B7280]">
              {backwardMilestones.length} milestones
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {backwardMilestones.map((m) => {
              const checked = Boolean(
                completedIds[m.id] || (m.chapterId && completedIds[m.chapterId]),
              );
              return (
                <div
                  key={m.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FA]"
                >
                  <button
                    type="button"
                    onClick={() => onToggleCompleteId(m.id)}
                    className="flex items-start gap-3 text-left cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#94A3B8] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          checked ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                        }`}
                      >
                        {m.titleEn}
                      </p>
                      <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                        {m.titleAr}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-4 text-xs text-[#4B5563] shrink-0">
                    <span className="font-mono-num">
                      {m.startDate} → {m.endDate}
                    </span>
                    <span className="font-mono-num text-[#1E3A5F] font-medium">
                      ~{Math.round(m.estimatedMinutes / 60)}h
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {subView === 'ctfl' &&
        renderChapterTree(
          ISTQB_CTFL_CHAPTERS,
          'ISTQB Foundation Level (CTFL v4.0.1) — Retake Target',
          'شجرة منهج ISTQB CTFL v4.0.1 — 6 فصول بمجموع 1,135 دقيقة أساسية',
        )}

      {subView === 'genai' &&
        renderChapterTree(
          ISTQB_CT_GENAI_CHAPTERS,
          'ISTQB Testing with Generative AI (CT-GenAI v1.1)',
          'شجرة منهج ISTQB CT-GenAI v1.1 — 5 فصول بمجموع 815 دقيقة + الأهداف العملية',
        )}

      {subView === 'iti' && (
        <div className="space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                ITI AI-Driven Software Testing &amp; QA Track (1,362 Hours)
              </h2>
              <p className="text-xs text-[#6B7280] mt-1">
                Fundamentals 267h · Core 738h · Soft Skills 57h · Graduation Project 300h · Horizon:{' '}
                <span className="font-mono-num">{settings.horizonStart}</span> →{' '}
                <span className="font-mono-num">
                  {settings.extendScholarshipTo12Months
                    ? settings.extendedHorizonEnd
                    : settings.horizonEnd}
                </span>
              </p>
            </div>
            <span className="font-mono-num text-xs text-[#1E3A5F] font-medium">
              {allCompletedIti.length} Completed · {remainingUpcoming.length} Upcoming
            </span>
          </div>

          {renderItiGroup(
            'Completed ITI Courses (Spaced Repetition Review)',
            'المواد المكتملة — أي كورس تعملي عليه علامة صح من تحت بيتنقل هنا تلقائي ويسمّع في المهام والمراجعة',
            allCompletedIti,
            false,
          )}

          {renderItiGroup(
            'Upcoming ITI Roadmap (Editable Start / End Dates)',
            'خريطة المواد القادمة — لو خلصتي مادة، اعملي Check عليها وهتتنقل فوق للمكتمل وتدخل جدول المراجعة',
            remainingUpcoming,
            true,
          )}
        </div>
      )}

      {subView === 'religious' && (
        <div className="space-y-6" dir="rtl">
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 font-arabic">
            <h2 className="text-base font-semibold text-[#111827]">
              خطة الدراسة الشرعية والفكرية (5 محاور · 60 دقيقة يومياً)
            </h2>
            <p className="text-sm text-[#4B5563] mt-1">
              الإطار اليومي الثابت: 10 دقائق مراجعة النقطة ← 35 دقيقة قراءة مركزة في المرجع التراثي/التاريخي ← 15 دقيقة قراءة في المرجع المعاصر وتدوين 3–4 جمل (والحد الأدنى 20 دقيقة في الأيام المزدحمة).
            </p>
          </section>

          {RELIGIOUS_MODULES.map((mod) => {
            const isOpen = Boolean(expandedChapters[mod.id]);
            const checksDone = mod.progressChecksAr.filter(
              (_, i) => completedIds[`${mod.id}-chk-${i}`],
            ).length;

            return (
              <section
                key={mod.id}
                className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg font-arabic"
              >
                <div className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F8F9FA]">
                  <button
                    type="button"
                    onClick={() => toggleExpand(mod.id)}
                    className="flex items-center gap-3 text-right flex-1 cursor-pointer"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#6B7280] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                    )}
                    <div>
                      <h3 className="text-sm font-semibold text-[#111827]">{mod.titleAr}</h3>
                      <p className="text-xs text-[#6B7280] mt-0.5">{mod.goalAr}</p>
                    </div>
                  </button>
                  <span className="font-mono-num text-xs text-[#4B5563] shrink-0">
                    {checksDone}/4 تحقق
                  </span>
                </div>

                {isOpen && (
                  <div className="border-t border-[#E2E8F0] bg-[#F8F9FA] p-5 space-y-4">
                    <div className="space-y-3">
                      {mod.sessions.map((s) => {
                        const checked = Boolean(completedIds[s.id]);
                        return (
                          <div
                            key={s.id}
                            className="bg-white border border-[#E2E8F0] rounded-md p-4"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleCompleteId(s.id)}
                              className="flex items-start gap-2.5 text-right cursor-pointer"
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#94A3B8] mt-0.5 shrink-0" />
                              )}
                              <div>
                                <p
                                  className={`text-sm font-semibold ${
                                    checked ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                                  }`}
                                >
                                  الجلسة {s.sessionNumber}: {s.titleAr}
                                </p>
                                <p className="text-xs text-[#4B5563] mt-1">
                                  <span className="font-medium text-[#111827]">المرجع التراثي:</span>{' '}
                                  {s.classicalRefAr}
                                </p>
                                <p className="text-xs text-[#4B5563] mt-1">
                                  <span className="font-medium text-[#111827]">المرجع المعاصر:</span>{' '}
                                  {s.contemporaryRefAr}
                                </p>
                              </div>
                            </button>
                            <ul className="mt-2.5 pr-6 text-xs text-[#374151] space-y-1 list-disc">
                              {s.steps10_35_15.map((step) => (
                                <li key={step}>{step}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-white border border-[#E2E8F0] rounded-md p-4">
                      <p className="text-xs font-semibold text-[#111827]">
                        اختبار التحقق من الفهم (Progress Check)
                      </p>
                      <div className="mt-2.5 space-y-2">
                        {mod.progressChecksAr.map((chk, idx) => {
                          const key = `${mod.id}-chk-${idx}`;
                          return (
                            <label
                              key={key}
                              className="flex items-start gap-2 text-xs text-[#374151] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(completedIds[key])}
                                onChange={() => onToggleCompleteId(key)}
                                className="mt-0.5"
                              />
                              <span>{chk}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          {/* Reference Map */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 font-arabic">
            <h3 className="text-sm font-semibold text-[#111827]">
              خريطة الكتب والمراجع التراثية والمعاصرة
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {RELIGIOUS_BIBLIOGRAPHY_MAP.map((grp) => (
                <div key={grp.id} className="border border-[#E2E8F0] rounded-md p-3.5">
                  <p className="text-xs font-semibold text-[#1E3A5F]">{grp.titleAr}</p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#4B5563]">
                    {grp.sources.map((src) => (
                      <li key={src.titleAr}>
                        <span className="font-medium text-[#111827]">{src.titleAr}:</span>{' '}
                        {src.roleAr}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
