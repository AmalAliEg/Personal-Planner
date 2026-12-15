import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  DEFAULT_PLANNER_SETTINGS,
  ISTQB_CTFL_CHAPTERS,
  ISTQB_CT_GENAI_CHAPTERS,
  ITI_COMPLETED_COURSES,
  ITI_UPCOMING_COURSES,
  RELIGIOUS_MODULES,
  type PlannerSettings,
  type TaskStatus,
  type TrackCategory,
} from './data/syllabi.ts';
import { INITIAL_VERIFIED_COMPANIES, type TargetCompany } from './data/companies.ts';
import {
  buildSpacedRepetitionQueue,
  createInitialPlannerTasks,
  DEFAULT_SKILLS_MATRIX,
  type ItiReviewState,
  type PlannerTask,
  type SkillGapItem,
  type SpacedRepetitionItem,
} from './utils/plannerEngine.ts';
import { initAuth } from './utils/workspaceAuth.ts';
import { TopNav, type NavTab } from './components/TopNav.tsx';
import { DailyOverview } from './components/DailyOverview.tsx';
import { CalendarTracker } from './components/CalendarTracker.tsx';
import { CourseTreeAndPlan } from './components/CourseTreeAndPlan.tsx';
import { KanbanBoard } from './components/KanbanBoard.tsx';
import { CompaniesExplorer } from './components/CompaniesExplorer.tsx';
import { DocsAndSheetsPanel } from './components/DocsAndSheetsPanel.tsx';
import { AddTaskModal } from './components/AddTaskModal.tsx';

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [settings, setSettings] = useState<PlannerSettings>(() => ({
    ...DEFAULT_PLANNER_SETTINGS,
    ...loadSaved<Partial<PlannerSettings>>('masar_settings_v1', {}),
  }));
  const [selectedDate, setSelectedDate] = useState<string>(settings.startDate);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(settings.startDate);
  const [tasks, setTasks] = useState<PlannerTask[]>(() =>
    loadSaved('masar_tasks_v1', createInitialPlannerTasks(DEFAULT_PLANNER_SETTINGS)),
  );
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>(() =>
    loadSaved('masar_completed_ids_v1', {}),
  );
  const [itiReviewState, setItiReviewState] = useState<Record<string, ItiReviewState>>(() =>
    loadSaved('masar_iti_review_v1', {}),
  );
  const [itiScheduleOverrides, setItiScheduleOverrides] = useState<
    Record<string, { start?: string; end?: string }>
  >(() => loadSaved('masar_iti_dates_v1', {}));
  const [completedPrayers, setCompletedPrayers] = useState<Record<string, boolean>>(() =>
    loadSaved('masar_prayers_v1', {}),
  );
  const [morningCheckDone, setMorningCheckDone] = useState<boolean>(() =>
    loadSaved('masar_morning_check_v1', false),
  );
  const [weeklyReviewDone, setWeeklyReviewDone] = useState<boolean>(() =>
    loadSaved('masar_weekly_check_v1', false),
  );
  const [skillsMatrix, setSkillsMatrix] = useState<SkillGapItem[]>(() =>
    loadSaved('masar_skills_v1', DEFAULT_SKILLS_MATRIX),
  );
  const [companies, setCompanies] = useState<TargetCompany[]>(() =>
    loadSaved('masar_companies_v1', INITIAL_VERIFIED_COMPANIES),
  );
  const [companiesSourceLabel, setCompaniesSourceLabel] = useState<string>(() =>
    loadSaved('masar_companies_source_v1', 'Verified CSV Subset (Sync Drive for full 1–109)'),
  );

  // Firebase Auth state (strictly in-memory OAuth token)
  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const unsub = initAuth((u) => {
      setWorkspaceUser(u);
      setIsCheckingAuth(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  useEffect(() => {
    window.localStorage.setItem('masar_settings_v1', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.localStorage.setItem('masar_tasks_v1', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    window.localStorage.setItem('masar_completed_ids_v1', JSON.stringify(completedIds));
  }, [completedIds]);

  useEffect(() => {
    window.localStorage.setItem('masar_iti_review_v1', JSON.stringify(itiReviewState));
  }, [itiReviewState]);

  useEffect(() => {
    window.localStorage.setItem('masar_iti_dates_v1', JSON.stringify(itiScheduleOverrides));
  }, [itiScheduleOverrides]);

  useEffect(() => {
    window.localStorage.setItem('masar_prayers_v1', JSON.stringify(completedPrayers));
  }, [completedPrayers]);

  useEffect(() => {
    window.localStorage.setItem('masar_morning_check_v1', JSON.stringify(morningCheckDone));
  }, [morningCheckDone]);

  useEffect(() => {
    window.localStorage.setItem('masar_weekly_check_v1', JSON.stringify(weeklyReviewDone));
  }, [weeklyReviewDone]);

  useEffect(() => {
    window.localStorage.setItem('masar_skills_v1', JSON.stringify(skillsMatrix));
  }, [skillsMatrix]);

  useEffect(() => {
    window.localStorage.setItem('masar_companies_v1', JSON.stringify(companies));
    window.localStorage.setItem('masar_companies_source_v1', JSON.stringify(companiesSourceLabel));
  }, [companies, companiesSourceLabel]);

  // Any upcoming ITI course checked in the curriculum tree moves into Completed & Spaced Review
  const newlyCompletedItiCourses = ITI_UPCOMING_COURSES.filter((c) =>
    Boolean(completedIds[c.id]),
  ).map((c) => ({ ...c, phase: 'Completed' as const }));
  const effectiveCompletedIti = [...ITI_COMPLETED_COURSES, ...newlyCompletedItiCourses];

  const spacedQueue = buildSpacedRepetitionQueue(
    settings.startDate,
    tasks,
    effectiveCompletedIti,
    settings.examDate,
    settings.istqbIntervalsDays || [1, 3, 7],
    settings.itiReviewCycleDays || [7, 30, 90],
    itiReviewState,
  );

  const handleCompleteSpacedItem = (item: SpacedRepetitionItem) => {
    if (item.sourceType === 'ISTQB') {
      const taskId = item.sourceId || item.id.replace(/^sr-/, '');
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                lastReviewedAt: settings.startDate,
                reviewStep: (t.reviewStep ?? 0) + 1,
              }
            : t,
        ),
      );
    } else if (item.sourceType === 'ITI_Completed') {
      const courseId = item.sourceId || item.id.replace(/^sr-/, '');
      setItiReviewState((prev) => {
        const prevStep = prev[courseId]?.step ?? item.completedCount;
        return {
          ...prev,
          [courseId]: {
            lastReviewedAt: settings.startDate,
            step: prevStep + 1,
          },
        };
      });
    }
  };

  const handleChangeTaskStatus = (taskId: string, nextStatus: TaskStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const isIstqb = t.category === 'ISTQB_CTFL' || t.category === 'ISTQB_CT_GENAI';
        return {
          ...t,
          status: nextStatus,
          ...(nextStatus === 'done' && isIstqb
            ? {
                lastReviewedAt: t.lastReviewedAt || settings.startDate,
                reviewStep: Math.max(t.reviewStep ?? 0, 1),
              }
            : {}),
        };
      }),
    );

    if (target?.linkedNodeId) {
      setCompletedIds((prev) => ({
        ...prev,
        [target.linkedNodeId!]: nextStatus === 'done',
      }));
    }
  };

  const resolveSyncNodeMeta = (
    nodeId: string,
  ): { titleEn: string; titleAr: string; category: TrackCategory; minutes: number } | null => {
    const allChapters = [...ISTQB_CTFL_CHAPTERS, ...ISTQB_CT_GENAI_CHAPTERS];
    const ch = allChapters.find((c) => c.id === nodeId);
    if (ch) {
      return {
        titleEn: `${ch.track === 'ISTQB_CTFL' ? 'CTFL' : 'CT-GenAI'} Ch ${ch.chapterNumber}: ${ch.titleEn}`,
        titleAr: `${ch.track === 'ISTQB_CTFL' ? 'CTFL' : 'CT-GenAI'} الفصل ${ch.chapterNumber}: ${ch.titleAr}`,
        category: ch.track,
        minutes: Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier),
      };
    }
    const iti = [...ITI_COMPLETED_COURSES, ...ITI_UPCOMING_COURSES].find((c) => c.id === nodeId);
    if (iti) {
      return {
        titleEn: `ITI Course: ${iti.name}`,
        titleAr: `مادة ITI: ${iti.name}`,
        category: 'ITI',
        minutes: 180,
      };
    }
    const relMod = RELIGIOUS_MODULES.find((m) => m.id === nodeId);
    if (relMod) {
      return {
        titleEn: relMod.titleEn,
        titleAr: relMod.titleAr,
        category: 'Religious_Study',
        minutes: 180,
      };
    }
    return null;
  };

  const handleToggleCompleteId = (id: string) => {
    const allChapters = [...ISTQB_CTFL_CHAPTERS, ...ISTQB_CT_GENAI_CHAPTERS];
    const currentVal = Boolean(completedIds[id]);
    const nextVal = !currentVal;
    const nextCompleted: Record<string, boolean> = { ...completedIds, [id]: nextVal };

    // Map Backward Plan IDs (bp-ctfl-ch1 / bp-post-genai-ch2) to their underlying chapter
    let syncNodeId = id;
    if (id.startsWith('bp-post-')) {
      syncNodeId = id.replace(/^bp-post-/, '');
      nextCompleted[syncNodeId] = nextVal;
    } else if (id.startsWith('bp-') && id !== 'bp-mock-drills' && id !== 'bp-final-review') {
      syncNodeId = id.replace(/^bp-/, '');
      nextCompleted[syncNodeId] = nextVal;
    }

    // If a subtopic changed, check if parent chapter is now fully checked or unchecked
    for (const ch of allChapters) {
      if (ch.id === syncNodeId) {
        // Keep backward milestone synced with chapter toggle
        nextCompleted[ch.track === 'ISTQB_CTFL' ? `bp-${ch.id}` : `bp-post-${ch.id}`] = nextVal;
      } else if (ch.subtopics.some((s) => s.id === id)) {
        const allSubDone = ch.subtopics.every((s) => Boolean(nextCompleted[s.id]));
        nextCompleted[ch.id] = allSubDone;
        nextCompleted[ch.track === 'ISTQB_CTFL' ? `bp-${ch.id}` : `bp-post-${ch.id}`] = allSubDone;
        syncNodeId = ch.id;
      }
    }

    setCompletedIds(nextCompleted);

    // Seed ITI spaced review baseline when checking off an upcoming ITI course
    if (id.startsWith('iti-u-') && nextVal) {
      setItiReviewState((prev) => ({
        ...prev,
        [id]: prev[id] || { lastReviewedAt: settings.startDate, step: 0 },
      }));
    }

    // Sync directly to Kanban & Calendar tasks
    const shouldTaskBeDone = Boolean(nextCompleted[syncNodeId]);
    setTasks((prev) => {
      const idx = prev.findIndex(
        (t) => t.linkedNodeId === syncNodeId || t.id === `task-${syncNodeId}`,
      );
      if (idx >= 0) {
        return prev.map((t, i) => {
          if (i !== idx) return t;
          const isIstqb = t.category === 'ISTQB_CTFL' || t.category === 'ISTQB_CT_GENAI';
          return {
            ...t,
            status: shouldTaskBeDone ? 'done' : 'todo',
            ...(shouldTaskBeDone && isIstqb
              ? {
                  lastReviewedAt: t.lastReviewedAt || settings.startDate,
                  reviewStep: Math.max(t.reviewStep ?? 0, 1),
                }
              : {}),
          };
        });
      }

      if (shouldTaskBeDone) {
        const meta = resolveSyncNodeMeta(syncNodeId);
        if (meta) {
          const isIstqb = meta.category === 'ISTQB_CTFL' || meta.category === 'ISTQB_CT_GENAI';
          const created: PlannerTask = {
            id: `task-${syncNodeId}`,
            titleEn: meta.titleEn,
            titleAr: meta.titleAr,
            category: meta.category,
            status: 'done',
            dueDate: settings.startDate,
            estimatedMinutes: meta.minutes,
            isUrgent: false,
            isImportant: true,
            isFlexible: true,
            linkedNodeId: syncNodeId,
            lastReviewedAt: isIstqb ? settings.startDate : undefined,
            reviewStep: isIstqb ? 1 : 0,
          };
          return [created, ...prev];
        }
      }
      return prev;
    });
  };

  const handleUpdateItiCourseDate = (courseId: string, field: 'start' | 'end', value: string) => {
    setItiScheduleOverrides((prev) => ({
      ...prev,
      [courseId]: { ...prev[courseId], [field]: value },
    }));
  };

  const handleUpdateSkillLevel = (skillId: string, level: number) => {
    setSkillsMatrix((prev) =>
      prev.map((s) => (s.id === skillId ? { ...s, currentLevel: level } : s)),
    );
  };

  const handleReplaceCompanies = (next: TargetCompany[], sourceLabel: string) => {
    setCompanies(next);
    setCompaniesSourceLabel(sourceLabel);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      <TopNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenAddModal={() => {
          setModalDefaultDate(selectedDate);
          setIsAddModalOpen(true);
        }}
      />

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <DailyOverview
            settings={settings}
            onUpdateSettings={setSettings}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            tasks={tasks}
            onToggleTaskDone={handleChangeTaskStatus}
            spacedQueue={spacedQueue}
            onCompleteSpacedItem={handleCompleteSpacedItem}
            completedPrayers={completedPrayers}
            onTogglePrayer={(key) =>
              setCompletedPrayers((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            morningCheckDone={morningCheckDone}
            onToggleMorningCheck={() => setMorningCheckDone((prev) => !prev)}
            weeklyReviewDone={weeklyReviewDone}
            onToggleWeeklyReview={() => setWeeklyReviewDone((prev) => !prev)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarTracker
            settings={settings}
            tasks={tasks}
            spacedQueue={spacedQueue}
            onToggleTaskDone={handleChangeTaskStatus}
            onAddTaskOnDate={(dateIso) => {
              setModalDefaultDate(dateIso);
              setIsAddModalOpen(true);
            }}
            onOpenDaySchedule={(dateIso) => {
              setSelectedDate(dateIso);
              setActiveTab('overview');
            }}
          />
        )}

        {activeTab === 'tree' && (
          <CourseTreeAndPlan
            settings={settings}
            completedIds={completedIds}
            onToggleCompleteId={handleToggleCompleteId}
            itiScheduleOverrides={itiScheduleOverrides}
            onUpdateItiCourseDate={handleUpdateItiCourseDate}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            referenceDate={settings.startDate}
            examDate={settings.examDate}
            onChangeTaskStatus={handleChangeTaskStatus}
          />
        )}

        {activeTab === 'companies' && (
          <CompaniesExplorer
            companies={companies}
            onReplaceCompanies={handleReplaceCompanies}
            companiesSourceLabel={companiesSourceLabel}
            skillsMatrix={skillsMatrix}
            onUpdateSkillLevel={handleUpdateSkillLevel}
            onGoToDriveSync={() => setActiveTab('tools')}
          />
        )}

        {activeTab === 'tools' && (
          <DocsAndSheetsPanel
            user={workspaceUser}
            isCheckingAuth={isCheckingAuth}
            tasks={tasks}
            onAddExtractedTask={(task) => setTasks((prev) => [task, ...prev])}
            onReplaceCompanies={handleReplaceCompanies}
          />
        )}
      </main>

      <AddTaskModal
        isOpen={isAddModalOpen}
        defaultDate={modalDefaultDate}
        onClose={() => setIsAddModalOpen(false)}
        onCreateTask={(task) => {
          setTasks((prev) => [task, ...prev]);
          if (task.dueDate) {
            setSelectedDate(task.dueDate);
          }
          if (activeTab !== 'calendar' && activeTab !== 'overview') {
            setActiveTab('calendar');
          }
        }}
      />
    </div>
  );
}
