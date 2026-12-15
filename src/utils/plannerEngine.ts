import {
  DEFAULT_PLANNER_SETTINGS,
  ISTQB_CTFL_CHAPTERS,
  ISTQB_CT_GENAI_CHAPTERS,
  ITI_COMPLETED_COURSES,
  ITI_UPCOMING_COURSES,
  RELIGIOUS_MODULES,
  TEST_IO_COURSE_URL,
  type ItiCourse,
  type PlannerSettings,
  type SyllabusChapter,
  type TaskStatus,
  type TrackCategory,
} from '../data/syllabi.ts';
import type { TargetCompany } from '../data/companies.ts';

export interface TimeBlock {
  id: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  startMinute: number;
  endMinute: number;
  durationMinutes: number;
  category: TrackCategory | 'Sleep' | 'Commute' | 'Prayer' | 'Rest_Buffer';
  titleEn: string;
  titleAr: string;
  isFlexible: boolean;
  isDualPurpose?: boolean;
  isCustomTask?: boolean;
  conflictsWith?: string;
  notes?: string;
}

export interface DailyScheduleResult {
  dateIso: string;
  dayNameEn: string;
  dayNameAr: string;
  dayType: 'sun_thu_iti' | 'saturday_iti' | 'friday_open';
  blocks: TimeBlock[];
  totalSleepMinutes: number;
  totalStudyMinutes: number;
  totalRestBufferMinutes: number;
  hasOverlap: boolean;
}

export interface BackwardPlanMilestone {
  id: string;
  phase: 'Foundation_Chapters' | 'Mock_Exams_&_Drills' | 'Final_Review' | 'Post_Exam_GenAI';
  titleEn: string;
  titleAr: string;
  chapterId?: string;
  startDate: string;
  endDate: string;
  estimatedMinutes: number;
  status: TaskStatus;
}

export interface PlannerTask {
  id: string;
  titleEn: string;
  titleAr: string;
  category: TrackCategory;
  status: TaskStatus;
  dueDate: string;
  scheduledTimeStart?: string; // optional HH:MM for errands/appointments
  scheduledTimeEnd?: string;   // optional HH:MM
  estimatedMinutes: number;
  isUrgent: boolean;
  isImportant: boolean;
  isFlexible: boolean;
  linkedNodeId?: string;
  notes?: string;
  lastReviewedAt?: string;
  reviewStep?: number; // 0: fresh, 1: +1d, 2: +3d, 3: +7d, 4: pre-exam
  url?: string;
}

export interface SpacedRepetitionItem {
  id: string;
  sourceId: string;
  sourceType: 'ISTQB' | 'ITI_Completed';
  titleEn: string;
  titleAr: string;
  intervalLabel: string;
  dueDate: string;
  isDueToday: boolean;
  completedCount: number;
}

export interface SkillGapItem {
  id: string;
  skillEn: string;
  skillAr: string;
  linkedItiCourse: string;
  currentLevel: number; // 0..5
  targetLevel: number; // 1..5
  demandTag: string;
}

export const DEFAULT_SKILLS_MATRIX: SkillGapItem[] = [
  {
    id: 'sk-python-oop',
    skillEn: 'Python & Clean OOP / Edge Cases',
    skillAr: 'بايثون والبرمجة كائنية التوجه ومعالجة الحالات الحدية',
    linkedItiCourse: 'Object-Oriented Programming Concepts + Python Test Automation',
    currentLevel: 4,
    targetLevel: 5,
    demandTag: 'Anthropic, OpenAI, Scale AI',
  },
  {
    id: 'sk-istqb-ctfl',
    skillEn: 'ISTQB CTFL v4.0.1 Foundations & Techniques',
    skillAr: 'أساسيات الاختبار وتقنيات الصندوق الأسود والأبيض',
    linkedItiCourse: 'ISTQB Foundation Software Testing Certification (Retake)',
    currentLevel: 3,
    targetLevel: 5,
    demandTag: 'All Testing & QA Tracks',
  },
  {
    id: 'sk-genai-eval',
    skillEn: 'LLM Evaluation, RAG Testing & Prompt Chaining',
    skillAr: 'تقييم النماذج اللغوية واختبار أنظمة RAG وهندسة الأوامر',
    linkedItiCourse: 'ISTQB CT-GenAI + LLM & RAG Testing',
    currentLevel: 2,
    targetLevel: 5,
    demandTag: 'OpenAI, Cohere, Scale AI, Mistral',
  },
  {
    id: 'sk-e2e-auto',
    skillEn: 'E2E Web & API Automation (Playwright / Cypress / API)',
    skillAr: 'أتمتة الويب والواجهات البرمجية',
    linkedItiCourse: 'Web Automation with Playwright + API Development & Testing',
    currentLevel: 2,
    targetLevel: 4,
    demandTag: 'Testing (Automation / E2E / API)',
  },
  {
    id: 'sk-dsa',
    skillEn: 'Data Structures, Algorithms & Problem Solving',
    skillAr: 'هياكل البيانات والخوارزميات وحل المشكلات',
    linkedItiCourse: 'Problem Solving + Java Programming',
    currentLevel: 3,
    targetLevel: 4,
    demandTag: 'ByteDance, Databricks, Stripe',
  },
  {
    id: 'sk-sql-db',
    skillEn: 'Database Testing & SQL Server',
    skillAr: 'تطوير واختبار قواعد البيانات',
    linkedItiCourse: 'Developing & Testing Database using SQL Server',
    currentLevel: 3,
    targetLevel: 4,
    demandTag: 'Databricks, Ramp, Rippling',
  },
  {
    id: 'sk-english',
    skillEn: 'Technical English Speaking & Bug Reporting',
    skillAr: 'التحدث بالإنجليزية التقنية وكتابة تقارير العيوب',
    linkedItiCourse: 'Effective Test Case & Bug Report Writing + Business English',
    currentLevel: 3,
    targetLevel: 5,
    demandTag: 'Remote & Global Tech Interviews',
  },
];

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const s = Date.UTC(sy, (sm || 1) - 1, sd || 1);
  const e = Date.UTC(ey, (em || 1) - 1, ed || 1);
  return Math.round((e - s) / (1000 * 60 * 60 * 24));
}

function getDayInfo(dateIso: string): { dayIndex: number; dayNameEn: string; dayNameAr: string } {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayIndex = dt.getUTCDay();
  const namesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const namesAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return {
    dayIndex,
    dayNameEn: namesEn[dayIndex] || 'Day',
    dayNameAr: namesAr[dayIndex] || 'اليوم',
  };
}

function makeBlock(
  id: string,
  startHHMM: string,
  endHHMM: string,
  category: TimeBlock['category'],
  titleEn: string,
  titleAr: string,
  isFlexible = false,
  isDualPurpose = false,
  notes?: string,
): TimeBlock {
  const startMinute = parseTimeToMinutes(startHHMM);
  let endMinute = parseTimeToMinutes(endHHMM);
  if (endMinute <= startMinute) {
    endMinute += 1440;
  }
  return {
    id,
    startTime: startHHMM,
    endTime: endHHMM,
    startMinute,
    endMinute,
    durationMinutes: endMinute - startMinute,
    category,
    titleEn,
    titleAr,
    isFlexible,
    isDualPurpose,
    notes,
  };
}

export function generateDailySchedule(
  dateIso: string,
  settings: PlannerSettings = DEFAULT_PLANNER_SETTINGS,
  tasksForPlanner: PlannerTask[] = [],
): DailyScheduleResult {
  const { dayIndex, dayNameEn, dayNameAr } = getDayInfo(dateIso);
  const blocks: TimeBlock[] = [];

  let dayType: DailyScheduleResult['dayType'] = 'sun_thu_iti';
  if (dayIndex === 5) dayType = 'friday_open';
  else if (dayIndex === 6) dayType = 'saturday_iti';

  if (dayType === 'sun_thu_iti') {
    // Sleep 23:45 (prev) -> 06:50 = 425 min (7h 05m >= 7h)
    blocks.push(
      makeBlock('sleep-am', '00:00', '06:50', 'Sleep', 'Night Sleep (Part 2 — Target >= 7h)', 'نوم ليلي متواصل (الهدف >= 7 ساعات)', false),
      makeBlock('morning-prep', '06:50', '07:20', 'Daily_Basics', 'Wake, Fajr Check, Water, Breakfast & 5m Morning Plan', 'استيقاظ، صلاة الفجر، مياه، فطار ومراجعة 5 دقائق', false),
      makeBlock('commute-am', settings.commuteLeaveSunThu, settings.itiSunThuStart, 'Commute', 'Commute to ITI + AI Podcast (Dual-Purpose)', 'مواصلات الذهاب لـ ITI + بودكاست الذكاء الاصطناعي', false, true),
      makeBlock('iti-core', settings.itiSunThuStart, settings.itiSunThuEnd, 'ITI', 'ITI Scholarship Sessions & Labs', 'محاضرات ومعامل منحة ITI (الصلاة والغداء بالبريك)', false),
      makeBlock('commute-pm', settings.itiSunThuEnd, settings.commuteArriveHomeSunThu, 'Commute', 'Return Commute + AI Podcast / Rest', 'مواصلات العودة + بودكاست أو استرخاء', false, true),
      makeBlock('dinner-prayer', settings.commuteArriveHomeSunThu, '18:30', 'Daily_Basics', 'Decompress, Maghrib/Isha Prayers & Dinner', 'راحة وصول، المغرب والعشاء والعشاء الغذائي', false),
      makeBlock('mom-time', '18:30', '19:30', 'Mom_Time', 'Quality Time with Mom (1h)', 'وقت الجودة والجلوس مع ماما', false),
      makeBlock('work-flex', '19:30', '20:30', 'Work_Flex', 'Flexible Daily Work Block (1h)', 'ساعة الشغل المرنة (قابل للتحريك)', true),
      makeBlock('religious-daily', '20:30', '21:00', 'Religious_Study', 'Religious Study Session (30m focused / min 20m)', 'دراسة شرعية وفكرية (30د مركزة)', false),
      makeBlock('night-istqb', '21:00', '22:30', 'ISTQB_CTFL', 'Night Peak Focus: ISTQB Retake Deep Work (90m)', 'ذروة التركيز الليلي: مذاكرة ISTQB المكثفة', false),
      makeBlock('english-testio', '22:30', '23:10', 'English_Speaking', 'English Speaking Shadowing & test.io Practice', 'ممارسة التحدث بالإنجليزية + تطبيق test.io', true),
      makeBlock('buffer-wind', '23:10', '23:35', 'Rest_Buffer', 'Daily Buffer & Next-Day Prep (25m)', 'فائض زمني وتجهيز حقيبة الغد', false),
      makeBlock('sleep-pm', '23:35', '24:00', 'Sleep', 'Wind-down & Sleep Start (Total 7h 15m)', 'بداية النوم الليلي (الإجمالي 7 ساعات و15 دقيقة)', false),
    );
  } else if (dayType === 'saturday_iti') {
    // Saturday ITI runs 12:00 - 19:00! Peak night focus shifts slightly later or uses morning + night.
    blocks.push(
      makeBlock('sleep-am', '00:00', '07:45', 'Sleep', 'Night Sleep (7h 45m)', 'نوم ليلي مريح (7 ساعات و45 دقيقة)', false),
      makeBlock('morning-prep', '07:45', '08:25', 'Daily_Basics', 'Wake, Prayers, Breakfast & Water', 'استيقاظ، صلاة، فطار ومياه', false),
      makeBlock('sat-religious', '08:25', '09:25', 'Religious_Study', 'Religious Study Full 60m Session (10+35+15)', 'جلسة الدراسة الشرعية الكاملة (60 دقيقة)', false),
      makeBlock('sat-work', '09:25', '10:25', 'Work_Flex', 'Flexible Work Block (1h)', 'ساعة الشغل المرنة', true),
      makeBlock('commute-sat-am', '10:25', settings.itiSatStart, 'Commute', 'Commute to ITI + AI Podcast', 'مواصلات الذهاب لـ ITI + بودكاست', false, true),
      makeBlock('iti-sat', settings.itiSatStart, settings.itiSatEnd, 'ITI', 'ITI Saturday Session (12:00–19:00)', 'محاضرات ومعامل ITI يوم السبت', false),
      makeBlock('commute-sat-pm', settings.itiSatEnd, '20:30', 'Commute', 'Return Home + AI Podcast', 'العودة للمنزل + بودكاست', false, true),
      makeBlock('sat-mom', '20:30', '21:30', 'Mom_Time', 'Dinner & Quality Time with Mom', 'العشاء ووقت الجودة مع ماما', false),
      makeBlock('sat-weekly-review', '21:30', '21:55', 'Rest_Buffer', 'Saturday Weekly Review (20m) & Buffer', 'المراجعة الأسبوعية السبت مساءً (20 دقيقة)', false),
      makeBlock('sat-night-istqb', '21:55', '23:25', 'ISTQB_CTFL', 'Night Peak Focus: ISTQB Practice & Spaced Review', 'ذروة التركيز الليلي: حل أسئلة ISTQB ومراجعة متباعدة', false),
      makeBlock('sat-testio', '23:25', '23:55', 'Freelance_TestIO', 'test.io Tester Path & English Notes', 'مسار test.io وملاحظات الإنجليزية', true),
      makeBlock('sat-sleep', '23:55', '24:00', 'Sleep', 'Sleep Start', 'بداية النوم', false),
    );
  } else {
    // Friday open day: includes dedicated Rest Block >= 3h, Mom longer block/outing, full 60m Religious, Mock Exam, CT-GenAI / test.io
    blocks.push(
      makeBlock('sleep-am', '00:00', '07:50', 'Sleep', 'Night Sleep (7h 50m)', 'نوم ليلي مريح (7 ساعات و50 دقيقة)', false),
      makeBlock('fri-morning', '07:50', '08:45', 'Daily_Basics', 'Morning Routine, Breakfast & Light Review', 'روتين الصباح، فطار ومراجعة خفيفة', false),
      makeBlock('fri-religious', '08:45', '09:45', 'Religious_Study', 'Religious Study Full 60m Session + Progress Check', 'جلسة الدراسة الشرعية الكاملة + تقييم التقدم', false),
      makeBlock('fri-work', '09:45', '10:45', 'Work_Flex', 'Flexible Work Block (1h)', 'ساعة الشغل المرنة', true),
      makeBlock('fri-prayer-prep', '10:45', '13:00', 'Daily_Basics', 'Friday Prep, Prayer & Lunch with Family', 'استعداد الجمعة، الصلاة والغداء العائلي', false),
      makeBlock('fri-mom-rest', '13:00', '16:30', 'Rest_Buffer', 'Protected Weekly Free Rest Block & Mom Quality Outing', 'كتلة الراحة الأسبوعية الحرة + وقت/خروجة مع ماما', false),
      makeBlock('fri-testio', '16:30', '17:30', 'Freelance_TestIO', 'test.io Course & Bug Hunting Practice', 'مسار test.io وتدريب اكتشاف العيوب', true),
      makeBlock('fri-english', '17:30', '18:10', 'English_Speaking', 'English Speaking Practice & Shadowing (40m)', 'ممارسة المحادثة بالإنجليزية (40 دقيقة)', false),
      makeBlock('fri-mom-eve', '18:10', '19:10', 'Mom_Time', 'Evening Tea & Mom Check-in', 'وقت هادئ مع ماما', false),
      makeBlock('fri-buffer', '19:10', '20:00', 'Rest_Buffer', 'Evening Break & Dinner', 'استراحة وعشاء', false),
      makeBlock('fri-night-istqb', '20:00', '22:30', 'ISTQB_CTFL', 'Night Peak Focus: Full ISTQB Mock Exam + Error Analysis', 'ذروة التركيز الليلي: امتحان تجريبي كامل وتحليل الأخطاء', false),
      makeBlock('fri-genai-lab', '22:30', '23:35', 'ISTQB_CT_GENAI', 'ISTQB CT-GenAI Hands-on Prompt Engineering Lab', 'تطبيق عملي لهندسة الأوامر CT-GenAI', true),
      makeBlock('fri-sleep', '23:35', '24:00', 'Sleep', 'Sleep Start', 'بداية النوم', false),
    );
  }

  // Inject any timed tasks / personal errands scheduled specifically on dateIso
  const timedDayTasks = tasksForPlanner.filter(
    (t) => t.dueDate === dateIso && t.scheduledTimeStart && t.scheduledTimeEnd && t.status !== 'done',
  );
  timedDayTasks.forEach((task) => {
    const startM = parseTimeToMinutes(task.scheduledTimeStart!);
    const endM = parseTimeToMinutes(task.scheduledTimeEnd!);
    const overlappingBase = blocks.find(
      (b) => b.category !== 'Sleep' && startM < b.endMinute && endM > b.startMinute,
    );
    const customBlock = makeBlock(
      `custom-${task.id}`,
      task.scheduledTimeStart!,
      task.scheduledTimeEnd!,
      task.category,
      task.titleEn,
      task.titleAr,
      task.isFlexible,
      false,
      task.notes,
    );
    customBlock.isCustomTask = true;
    if (overlappingBase) {
      customBlock.conflictsWith = overlappingBase.titleEn;
    }
    blocks.push(customBlock);
  });

  // Verify base overlap (ignore intentional custom overlays when checking base schedule validity)
  blocks.sort((a, b) => a.startMinute - b.startMinute);
  let hasOverlap = false;
  const nonCustom = blocks.filter((b) => !b.isCustomTask);
  for (let i = 1; i < nonCustom.length; i += 1) {
    if (nonCustom[i].startMinute < nonCustom[i - 1].endMinute) {
      hasOverlap = true;
      break;
    }
  }

  const totalSleepMinutes = blocks
    .filter((b) => b.category === 'Sleep')
    .reduce((acc, b) => acc + b.durationMinutes, 0);

  const studyCats = new Set<string>([
    'ITI',
    'ISTQB_CTFL',
    'ISTQB_CT_GENAI',
    'Religious_Study',
    'English_Speaking',
    'Freelance_TestIO',
  ]);
  const totalStudyMinutes = blocks
    .filter((b) => studyCats.has(b.category))
    .reduce((acc, b) => acc + b.durationMinutes, 0);

  const totalRestBufferMinutes = blocks
    .filter((b) => b.category === 'Rest_Buffer')
    .reduce((acc, b) => acc + b.durationMinutes, 0);

  return {
    dateIso,
    dayNameEn,
    dayNameAr,
    dayType,
    blocks,
    totalSleepMinutes,
    totalStudyMinutes,
    totalRestBufferMinutes,
    hasOverlap,
  };
}

export function buildBackwardExamPlan(
  settings: PlannerSettings = DEFAULT_PLANNER_SETTINGS,
  chapters: SyllabusChapter[] = ISTQB_CTFL_CHAPTERS,
): BackwardPlanMilestone[] {
  const totalDays = Math.max(10, diffDaysIso(settings.startDate, settings.examDate));
  const finalBufferDays = Math.min(4, Math.floor(totalDays * 0.15));
  const studySpanDays = Math.max(6, totalDays - finalBufferDays);

  const totalWeightedMinutes = chapters.reduce(
    (sum, ch) => sum + ch.instructionMinutes * ch.recommendedSelfStudyMultiplier,
    0,
  );

  const milestones: BackwardPlanMilestone[] = [];
  let cursorDayOffset = 0;

  chapters.forEach((ch, idx) => {
    const chapterMinutes = Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier);
    const share = chapterMinutes / totalWeightedMinutes;
    const allocatedDays =
      idx === chapters.length - 1
        ? Math.max(1, studySpanDays - cursorDayOffset)
        : Math.max(1, Math.round(share * studySpanDays));

    const startDate = addDaysIso(settings.startDate, cursorDayOffset);
    const endOffset = Math.min(studySpanDays - 1, cursorDayOffset + allocatedDays - 1);
    const endDate = addDaysIso(settings.startDate, Math.max(cursorDayOffset, endOffset));

    milestones.push({
      id: `bp-${ch.id}`,
      phase: 'Foundation_Chapters',
      titleEn: `Ch ${ch.chapterNumber}: ${ch.titleEn}`,
      titleAr: `الفصل ${ch.chapterNumber}: ${ch.titleAr}`,
      chapterId: ch.id,
      startDate,
      endDate,
      estimatedMinutes: chapterMinutes,
      status: 'todo',
    });

    cursorDayOffset = Math.min(studySpanDays, endOffset + 1);
  });

  const mockStart = addDaysIso(settings.examDate, -finalBufferDays);
  const mockEnd = addDaysIso(settings.examDate, -2);
  milestones.push({
    id: 'bp-mock-drills',
    phase: 'Mock_Exams_&_Drills',
    titleEn: 'Timed Full Mock Exams (Sample Papers A–D) & Error Log',
    titleAr: 'امتحانات تجريبية كاملة بالوقت + تحليل سجل الأخطاء',
    startDate: mockStart,
    endDate: mockEnd,
    estimatedMinutes: 360,
    status: 'todo',
  });

  milestones.push({
    id: 'bp-final-review',
    phase: 'Final_Review',
    titleEn: 'Pre-Exam Light Flashcards, Formula Review & Early Sleep',
    titleAr: 'مراجعة نهائية خفيفة للمعادلات (BVA / EP) ونوم مبكر قبل الامتحان',
    startDate: addDaysIso(settings.examDate, -1),
    endDate: settings.examDate,
    estimatedMinutes: 90,
    status: 'todo',
  });

  // Post-exam continuation into CT-GenAI v1.1
  let postCursor = 2;
  ISTQB_CT_GENAI_CHAPTERS.forEach((ch) => {
    const mins = Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier);
    const span = Math.max(3, Math.round(mins / 180));
    milestones.push({
      id: `bp-post-${ch.id}`,
      phase: 'Post_Exam_GenAI',
      titleEn: `CT-GenAI Ch ${ch.chapterNumber}: ${ch.titleEn}`,
      titleAr: `CT-GenAI الفصل ${ch.chapterNumber}: ${ch.titleAr}`,
      chapterId: ch.id,
      startDate: addDaysIso(settings.examDate, postCursor),
      endDate: addDaysIso(settings.examDate, postCursor + span - 1),
      estimatedMinutes: mins,
      status: 'todo',
    });
    postCursor += span;
  });

  return milestones;
}

export interface ItiReviewState {
  lastReviewedAt?: string;
  step?: number;
}

export function buildSpacedRepetitionQueue(
  referenceDateIso: string,
  tasks: PlannerTask[],
  completedItiCourses: ItiCourse[] = ITI_COMPLETED_COURSES,
  examDateIso = DEFAULT_PLANNER_SETTINGS.examDate,
  istqbIntervals: [number, number, number] = [1, 3, 7],
  itiCycles: [number, number, number] = [7, 30, 90],
  itiReviewState: Record<string, ItiReviewState> = {},
): SpacedRepetitionItem[] {
  const queue: SpacedRepetitionItem[] = [];

  tasks
    .filter((t) => t.category === 'ISTQB_CTFL' || t.category === 'ISTQB_CT_GENAI')
    .forEach((t) => {
      const step = t.reviewStep ?? 0;
      const baseDate = t.lastReviewedAt || t.dueDate;
      let dueDate: string;
      let label: string;
      if (step < istqbIntervals.length) {
        const days = istqbIntervals[step];
        dueDate = addDaysIso(baseDate, days);
        label = `+${days}d`;
      } else {
        dueDate = addDaysIso(examDateIso, -2);
        label = 'Pre-Exam';
      }
      queue.push({
        id: `sr-${t.id}`,
        sourceId: t.id,
        sourceType: 'ISTQB',
        titleEn: t.titleEn,
        titleAr: t.titleAr,
        intervalLabel: label,
        dueDate,
        isDueToday: dueDate <= referenceDateIso,
        completedCount: step,
      });
    });

  // Light-touch 1w / 1m / 3m cycle for completed ITI courses
  completedItiCourses.forEach((course, idx) => {
    const state = itiReviewState[course.id];
    const step = state?.step ?? idx % 3;
    const cycleIndex = Math.min(step, itiCycles.length - 1);
    const cycleDays = itiCycles[cycleIndex];
    const label =
      cycleDays === 7 ? '1w Review' : cycleDays === 30 ? '1m Review' : cycleDays === 90 ? '3m Review' : `+${cycleDays}d`;
    const baseDate = state?.lastReviewedAt || '2026-12-08';
    const dueDate = addDaysIso(baseDate, cycleDays);
    queue.push({
      id: `sr-${course.id}`,
      sourceId: course.id,
      sourceType: 'ITI_Completed',
      titleEn: course.name,
      titleAr: `مراجعة ITI مكتمل: ${course.name}`,
      intervalLabel: label,
      dueDate,
      isDueToday: dueDate <= referenceDateIso,
      completedCount: state?.step ?? 0,
    });
  });

  return queue.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export interface CalendarDayCell {
  dateIso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  dayType: 'sun_thu_iti' | 'saturday_iti' | 'friday_open';
  tasks: PlannerTask[];
  spacedItems: SpacedRepetitionItem[];
  isExamDay: boolean;
  isToday: boolean;
}

export function buildCalendarMonthGrid(
  yearMonth: string, // YYYY-MM
  todayIso: string,
  examDateIso: string,
  tasks: PlannerTask[],
  spacedQueue: SpacedRepetitionItem[],
): CalendarDayCell[] {
  const [yStr, mStr] = yearMonth.split('-');
  const year = Number(yStr) || 2026;
  const month = (Number(mStr) || 12) - 1; // 0-indexed

  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const startDayOfWeek = firstOfMonth.getUTCDay(); // 0=Sun .. 6=Sat
  const gridStart = new Date(firstOfMonth);
  gridStart.setUTCDate(firstOfMonth.getUTCDate() - startDayOfWeek);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const dt = new Date(gridStart);
    dt.setUTCDate(gridStart.getUTCDate() + i);
    const dateIso = dt.toISOString().slice(0, 10);
    const dayIdx = dt.getUTCDay();
    const dayType: CalendarDayCell['dayType'] =
      dayIdx === 5 ? 'friday_open' : dayIdx === 6 ? 'saturday_iti' : 'sun_thu_iti';

    cells.push({
      dateIso,
      dayNumber: dt.getUTCDate(),
      inCurrentMonth: dt.getUTCMonth() === month,
      dayType,
      tasks: tasks.filter((t) => t.dueDate === dateIso),
      spacedItems: spacedQueue.filter((s) => s.dueDate === dateIso),
      isExamDay: dateIso === examDateIso,
      isToday: dateIso === todayIso,
    });
  }
  return cells;
}

export function getApproachingDeadlines(
  referenceDateIso: string,
  tasks: PlannerTask[],
  windowDays = 3,
): { overdue: PlannerTask[]; dueSoon: PlannerTask[]; completedCount: number; upcomingCount: number } {
  const windowEnd = addDaysIso(referenceDateIso, windowDays);
  const overdue = tasks
    .filter((t) => t.status !== 'done' && t.dueDate < referenceDateIso)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const dueSoon = tasks
    .filter((t) => t.status !== 'done' && t.dueDate >= referenceDateIso && t.dueDate <= windowEnd)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const completedCount = tasks.filter((t) => t.status === 'done').length;
  const upcomingCount = tasks.filter((t) => t.status !== 'done').length;
  return { overdue, dueSoon, completedCount, upcomingCount };
}

export function createInitialPlannerTasks(
  settings: PlannerSettings = DEFAULT_PLANNER_SETTINGS,
): PlannerTask[] {
  const today = settings.startDate;
  const tasks: PlannerTask[] = [];

  // CTFL v4.0.1 chapter tasks
  ISTQB_CTFL_CHAPTERS.forEach((ch, idx) => {
    tasks.push({
      id: `task-${ch.id}`,
      titleEn: `CTFL Ch ${ch.chapterNumber}: ${ch.titleEn}`,
      titleAr: `CTFL الفصل ${ch.chapterNumber}: ${ch.titleAr}`,
      category: 'ISTQB_CTFL',
      status: idx === 0 ? 'in_progress' : 'todo',
      dueDate: addDaysIso(today, (idx + 1) * 4),
      estimatedMinutes: Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier),
      isUrgent: true,
      isImportant: true,
      isFlexible: false,
      linkedNodeId: ch.id,
      reviewStep: idx === 0 ? 1 : 0,
      lastReviewedAt: idx === 0 ? today : undefined,
      notes: `${ch.subtopics.length} sections · ${ch.instructionMinutes}m syllabus base`,
    });
  });

  // CT-GenAI v1.1 highlights (Ch 2 hands-on heavy + Ch 1)
  ISTQB_CT_GENAI_CHAPTERS.slice(0, 3).forEach((ch, idx) => {
    tasks.push({
      id: `task-${ch.id}`,
      titleEn: `CT-GenAI Ch ${ch.chapterNumber}: ${ch.titleEn}`,
      titleAr: `CT-GenAI الفصل ${ch.chapterNumber}: ${ch.titleAr}`,
      category: 'ISTQB_CT_GENAI',
      status: 'todo',
      dueDate: addDaysIso(settings.examDate, 5 + idx * 6),
      estimatedMinutes: Math.round(ch.instructionMinutes * ch.recommendedSelfStudyMultiplier),
      isUrgent: false,
      isImportant: true,
      isFlexible: true,
      linkedNodeId: ch.id,
      reviewStep: 0,
      notes: `Includes Hands-on Objectives (${ch.instructionMinutes}m base)`,
    });
  });

  // Immediate Upcoming ITI Courses + Weekly Lab placeholder
  ITI_UPCOMING_COURSES.slice(0, 3).forEach((course, idx) => {
    tasks.push({
      id: `task-${course.id}`,
      titleEn: `ITI Course: ${course.name}`,
      titleAr: `مادة ITI: ${course.name}`,
      category: 'ITI',
      status: idx === 0 ? 'in_progress' : 'todo',
      dueDate: addDaysIso(today, 3 + idx * 5),
      estimatedMinutes: 180,
      isUrgent: idx === 0,
      isImportant: true,
      isFlexible: false,
      linkedNodeId: course.id,
    });
  });

  // Religious study modules first active session
  RELIGIOUS_MODULES.slice(0, 2).forEach((mod, idx) => {
    tasks.push({
      id: `task-${mod.id}`,
      titleEn: `${mod.titleEn} (3 Sessions · 60m/day)`,
      titleAr: `${mod.titleAr} (3 جلسات · 60د)`,
      category: 'Religious_Study',
      status: idx === 0 ? 'in_progress' : 'todo',
      dueDate: addDaysIso(today, idx === 0 ? 2 : 6),
      estimatedMinutes: 180,
      isUrgent: false,
      isImportant: true,
      isFlexible: false,
      linkedNodeId: mod.id,
    });
  });

  // Daily recurring / career essentials
  tasks.push(
    {
      id: 'task-testio-path',
      titleEn: 'Complete test.io Tester Onboarding Module',
      titleAr: 'إكمال مسار المختبر على منصة test.io',
      category: 'Freelance_TestIO',
      status: 'in_progress',
      dueDate: addDaysIso(today, 5),
      estimatedMinutes: 60,
      isUrgent: false,
      isImportant: true,
      isFlexible: true,
      url: TEST_IO_COURSE_URL,
    },
    {
      id: 'task-mom-outing',
      titleEn: 'Monthly Outing & Daily Quality Time with Mom',
      titleAr: 'وقت الجودة اليومي مع ماما + تخطيط الخروجة الشهرية',
      category: 'Mom_Time',
      status: 'todo',
      dueDate: addDaysIso(today, 3),
      estimatedMinutes: 120,
      isUrgent: false,
      isImportant: true,
      isFlexible: true,
    },
    {
      id: 'task-english-speak',
      titleEn: 'English Technical Speaking Drill (QA Interview Answers)',
      titleAr: 'تدريب التحدث بالإنجليزية التقنية لمقابلات QA',
      category: 'English_Speaking',
      status: 'todo',
      dueDate: addDaysIso(today, 2),
      estimatedMinutes: 25,
      isUrgent: false,
      isImportant: true,
      isFlexible: true,
    },
    {
      id: 'task-work-flex',
      titleEn: 'Flexible 1h Work Block Allocation',
      titleAr: 'إتمام ساعة الشغل المرنة اليومية',
      category: 'Work_Flex',
      status: 'todo',
      dueDate: today,
      estimatedMinutes: 60,
      isUrgent: true,
      isImportant: true,
      isFlexible: true,
    },
  );

  return tasks;
}

export function filterCompanies(
  companies: TargetCompany[],
  query: string,
  trackFilter: 'all' | 'testing' | 'software',
): TargetCompany[] {
  const q = query.trim().toLowerCase();
  return companies.filter((c) => {
    const tracksLower = c.tracks.toLowerCase();
    if (trackFilter === 'testing' && !tracksLower.includes('testing') && !tracksLower.includes('qa') && !tracksLower.includes('verif')) {
      return false;
    }
    if (trackFilter === 'software' && !tracksLower.includes('software')) {
      return false;
    }
    if (!q) return true;
    return (
      c.company.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q) ||
      c.tracks.toLowerCase().includes(q) ||
      c.requirements.toLowerCase().includes(q)
    );
  });
}
