export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export type TrackCategory =
  | 'ITI'
  | 'ISTQB_CTFL'
  | 'ISTQB_CT_GENAI'
  | 'Mom_Time'
  | 'Religious_Study'
  | 'English_Speaking'
  | 'Freelance_TestIO'
  | 'Work_Flex'
  | 'AI_Podcasts'
  | 'Personal_Errand'
  | 'Daily_Basics';

export interface PrioritySetting {
  rank: number;
  category: TrackCategory;
  labelEn: string;
  labelAr: string;
  defaultDailyMinutes: number;
  flexible?: boolean;
}

export interface PrayerTimesGiza {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface PlannerSettings {
  startDate: string;
  examDate: string;
  examTrack: 'ISTQB_CTFL' | 'ISTQB_CT_GENAI';
  horizonStart: string;
  horizonEnd: string;
  extendScholarshipTo12Months: boolean;
  extendedHorizonEnd: string;
  itiSunThuStart: string;
  itiSunThuEnd: string;
  itiSatStart: string;
  itiSatEnd: string;
  commuteLeaveSunThu: string;
  commuteArriveHomeSunThu: string;
  workMinutesPerDay: number;
  workDaysPlacement: 'sun_thu_evening' | 'fri_sat' | 'flexible';
  momMinutesPerDay: number;
  religiousMinutesPerDay: number;
  englishMinutesPerDay: number;
  testIoMinutesPerDay: number;
  sleepMinHours: number;
  dailyBufferMinutes: number;
  prayerTimes: PrayerTimesGiza;
  priorities: PrioritySetting[];
  istqbIntervalsDays: [number, number, number];
  itiReviewCycleDays: [number, number, number];
}

export const DEFAULT_PRAYER_TIMES_GIZA: PrayerTimesGiza = {
  fajr: '05:10',
  dhuhr: '11:50',
  asr: '14:38',
  maghrib: '16:56',
  isha: '18:20',
};

export const DEFAULT_PRIORITIES: PrioritySetting[] = [
  { rank: 1, category: 'ITI', labelEn: 'ITI Scholarship (AI Testing & QA)', labelAr: 'منحة ITI — اختبار البرمجيات بالذكاء الاصطناعي', defaultDailyMinutes: 420 },
  { rank: 2, category: 'ISTQB_CTFL', labelEn: 'ISTQB CTFL v4.0.1 + CT-GenAI v1.1', labelAr: 'شهادات ISTQB (الأساسيات + الذكاء التوليدي)', defaultDailyMinutes: 90 },
  { rank: 3, category: 'Mom_Time', labelEn: 'Quality Time with Mom + Monthly Outing', labelAr: 'وقت الجودة مع ماما + خروجة شهرية', defaultDailyMinutes: 60 },
  { rank: 4, category: 'Religious_Study', labelEn: 'Religious Study Plan (5 Modules)', labelAr: 'خطة الدراسة الشرعية والفكرية', defaultDailyMinutes: 60 },
  { rank: 5, category: 'English_Speaking', labelEn: 'English Speaking Practice', labelAr: 'ممارسة التحدث بالإنجليزية', defaultDailyMinutes: 25 },
  { rank: 6, category: 'Freelance_TestIO', labelEn: 'Own Project / Freelance (test.io)', labelAr: 'مشروع خاص / عمل حر (test.io)', defaultDailyMinutes: 30, flexible: true },
  { rank: 7, category: 'AI_Podcasts', labelEn: 'AI Podcasts (Commute & Meals)', labelAr: 'بودكاست الذكاء الاصطناعي (أثناء المواصلات)', defaultDailyMinutes: 30, flexible: true },
];

export const TEST_IO_COURSE_URL = 'https://tester.test.io/course_registrations/16964949/course_pages/165';

export const DEFAULT_PLANNER_SETTINGS: PlannerSettings = {
  startDate: '2026-12-15',
  examDate: '2027-01-21',
  examTrack: 'ISTQB_CTFL',
  horizonStart: '2026-12-12',
  horizonEnd: '2027-07-31',
  extendScholarshipTo12Months: false,
  extendedHorizonEnd: '2027-10-31',
  itiSunThuStart: '09:00',
  itiSunThuEnd: '16:00',
  itiSatStart: '12:00',
  itiSatEnd: '19:00',
  commuteLeaveSunThu: '07:20',
  commuteArriveHomeSunThu: '17:45',
  workMinutesPerDay: 60,
  workDaysPlacement: 'flexible',
  momMinutesPerDay: 60,
  religiousMinutesPerDay: 60,
  englishMinutesPerDay: 25,
  testIoMinutesPerDay: 30,
  sleepMinHours: 7,
  dailyBufferMinutes: 25,
  prayerTimes: DEFAULT_PRAYER_TIMES_GIZA,
  priorities: DEFAULT_PRIORITIES,
  istqbIntervalsDays: [1, 3, 7],
  itiReviewCycleDays: [7, 30, 90],
};

export interface SyllabusSubtopic {
  id: string;
  code: string;
  titleEn: string;
  titleAr: string;
  learningObjectives: string[];
  handsOnObjectives?: string[];
}

export interface SyllabusChapter {
  id: string;
  track: 'ISTQB_CTFL' | 'ISTQB_CT_GENAI';
  chapterNumber: number;
  titleEn: string;
  titleAr: string;
  instructionMinutes: number;
  recommendedSelfStudyMultiplier: number;
  subtopics: SyllabusSubtopic[];
}

export const ISTQB_CTFL_CHAPTERS: SyllabusChapter[] = [
  {
    id: 'ctfl-ch1',
    track: 'ISTQB_CTFL',
    chapterNumber: 1,
    titleEn: 'Fundamentals of Testing',
    titleAr: 'أساسيات اختبار البرمجيات',
    instructionMinutes: 180,
    recommendedSelfStudyMultiplier: 2.2,
    subtopics: [
      { id: 'ctfl-1.1', code: '1.1', titleEn: 'What is Testing?', titleAr: 'ما هو الاختبار وأهدافه؟', learningObjectives: ['FL-1.1.1 (K1) Identify typical test objectives', 'FL-1.1.2 (K2) Differentiate testing from debugging'] },
      { id: 'ctfl-1.2', code: '1.2', titleEn: 'Why is Testing Necessary?', titleAr: 'لماذا الاختبار ضروري؟', learningObjectives: ['FL-1.2.1 (K2) Exemplify why testing is necessary', 'FL-1.2.2 (K1) Recall the relation between testing and quality assurance', 'FL-1.2.3 (K2) Distinguish between root cause, error, defect, and failure'] },
      { id: 'ctfl-1.3', code: '1.3', titleEn: 'Testing Principles', titleAr: 'مبادئ الاختبار السبعة', learningObjectives: ['FL-1.3.1 (K2) Explain the seven testing principles'] },
      { id: 'ctfl-1.4', code: '1.4', titleEn: 'Test Activities, Testware and Test Roles', titleAr: 'أنشطة الاختبار ومخرجاته والأدوار', learningObjectives: ['FL-1.4.1 (K2) Summarize the different test activities and tasks', 'FL-1.4.2 (K2) Explain the impact of context on the test process', 'FL-1.4.3 (K2) Differentiate the testware that supports the test activities', 'FL-1.4.4 (K2) Explain the value of maintaining traceability', 'FL-1.4.5 (K2) Compare the different roles in testing'] },
      { id: 'ctfl-1.5', code: '1.5', titleEn: 'Essential Skills and Good Practices in Testing', titleAr: 'المهارات الأساسية وأفضل الممارسات', learningObjectives: ['FL-1.5.1 (K2) Give examples of generic skills required for testing', 'FL-1.5.2 (K1) Recall the advantages of the whole team approach', 'FL-1.5.3 (K2) Distinguish the benefits and drawbacks of independence of testing'] },
    ],
  },
  {
    id: 'ctfl-ch2',
    track: 'ISTQB_CTFL',
    chapterNumber: 2,
    titleEn: 'Testing Throughout the Software Development Lifecycle',
    titleAr: 'الاختبار عبر دورة حياة تطوير البرمجيات',
    instructionMinutes: 130,
    recommendedSelfStudyMultiplier: 2.2,
    subtopics: [
      { id: 'ctfl-2.1', code: '2.1', titleEn: 'Testing in the Context of a Software Development Lifecycle', titleAr: 'الاختبار في سياق SDLC', learningObjectives: ['FL-2.1.1 (K2) Explain the impact of the chosen SDLC on testing', 'FL-2.1.2 (K1) Recall good testing practices for any SDLC', 'FL-2.1.3 (K1) Recall TDD, ATDD, and BDD test-first approaches', 'FL-2.1.4 (K2) Summarize DevOps impact on testing', 'FL-2.1.5 (K2) Explain the shift-left approach', 'FL-2.1.6 (K2) Explain how retrospectives improve test processes'] },
      { id: 'ctfl-2.2', code: '2.2', titleEn: 'Test Levels and Test Types', titleAr: 'مستويات الاختبار وأنواعه', learningObjectives: ['FL-2.2.1 (K2) Distinguish the different test levels', 'FL-2.2.2 (K2) Distinguish the different test types', 'FL-2.2.3 (K2) Distinguish confirmation testing from regression testing'] },
      { id: 'ctfl-2.3', code: '2.3', titleEn: 'Maintenance Testing', titleAr: 'اختبار الصيانة', learningObjectives: ['FL-2.3.1 (K2) Summarize maintenance testing and its triggers'] },
    ],
  },
  {
    id: 'ctfl-ch3',
    track: 'ISTQB_CTFL',
    chapterNumber: 3,
    titleEn: 'Static Testing',
    titleAr: 'الاختبار الساكن والمراجعات',
    instructionMinutes: 80,
    recommendedSelfStudyMultiplier: 2.0,
    subtopics: [
      { id: 'ctfl-3.1', code: '3.1', titleEn: 'Static Testing Basics', titleAr: 'أساسيات الاختبار الساكن', learningObjectives: ['FL-3.1.1 (K1) Recognize types of products examinable by static testing', 'FL-3.1.2 (K2) Explain the value of static testing', 'FL-3.1.3 (K2) Compare and contrast static testing and dynamic testing'] },
      { id: 'ctfl-3.2', code: '3.2', titleEn: 'Feedback and Review Process', titleAr: 'عملية المراجعة والتغذية الراجعة', learningObjectives: ['FL-3.2.1 (K1) Identify benefits of early and frequent stakeholder feedback', 'FL-3.2.2 (K2) Summarize the activities of the review process', 'FL-3.2.3 (K1) Recall responsibilities assigned to principal roles in reviews', 'FL-3.2.4 (K2) Compare and contrast different review types', 'FL-3.2.5 (K1) Recall factors contributing to a successful review'] },
    ],
  },
  {
    id: 'ctfl-ch4',
    track: 'ISTQB_CTFL',
    chapterNumber: 4,
    titleEn: 'Test Analysis and Design',
    titleAr: 'تحليل وتصميم حالات الاختبار',
    instructionMinutes: 390,
    recommendedSelfStudyMultiplier: 2.5,
    subtopics: [
      { id: 'ctfl-4.1', code: '4.1', titleEn: 'Test Techniques Overview', titleAr: 'نظرة عامة على تقنيات الاختبار', learningObjectives: ['FL-4.1.1 (K2) Distinguish black-box, white-box, and experience-based techniques'] },
      { id: 'ctfl-4.2', code: '4.2', titleEn: 'Black-Box Test Techniques', titleAr: 'تقنيات الصندوق الأسود (EP, BVA, Decision Tables, State Transition)', learningObjectives: ['FL-4.2.1 (K3) Use equivalence partitioning to derive test cases', 'FL-4.2.2 (K3) Use boundary value analysis (2-value & 3-value) to derive test cases', 'FL-4.2.3 (K3) Use decision table testing to derive test cases', 'FL-4.2.4 (K3) Use state transition testing to derive test cases'] },
      { id: 'ctfl-4.3', code: '4.3', titleEn: 'White-Box Test Techniques', titleAr: 'تقنيات الصندوق الأبيض (Statement & Branch Coverage)', learningObjectives: ['FL-4.3.1 (K2) Explain statement testing', 'FL-4.3.2 (K2) Explain branch testing', 'FL-4.3.3 (K2) Explain the value of white-box testing'] },
      { id: 'ctfl-4.4', code: '4.4', titleEn: 'Experience-Based Test Techniques', titleAr: 'تقنيات الاختبار المعتمدة على الخبرة', learningObjectives: ['FL-4.4.1 (K2) Explain error guessing', 'FL-4.4.2 (K2) Explain exploratory testing', 'FL-4.4.3 (K2) Explain checklist-based testing'] },
      { id: 'ctfl-4.5', code: '4.5', titleEn: 'Collaboration-Based Test Approaches', titleAr: 'أساليب الاختبار القائمة على التعاون', learningObjectives: ['FL-4.5.1 (K2) Explain writing user stories in collaboration with dev and business', 'FL-4.5.2 (K2) Classify options for writing acceptance criteria', 'FL-4.5.3 (K3) Use ATDD to derive test cases'] },
    ],
  },
  {
    id: 'ctfl-ch5',
    track: 'ISTQB_CTFL',
    chapterNumber: 5,
    titleEn: 'Managing the Test Activities',
    titleAr: 'إدارة أنشطة الاختبار والمخاطر والعيوب',
    instructionMinutes: 335,
    recommendedSelfStudyMultiplier: 2.3,
    subtopics: [
      { id: 'ctfl-5.1', code: '5.1', titleEn: 'Test Planning', titleAr: 'تخطيط الاختبار ومعايير الدخول والخروج والتقدير', learningObjectives: ['FL-5.1.1 (K2) Exemplify purpose and content of a test plan', 'FL-5.1.2 (K1) Recognize how tester contributes to iteration/release planning', 'FL-5.1.3 (K2) Compare and contrast entry criteria and exit criteria', 'FL-5.1.4 (K3) Use estimation techniques to calculate required test effort', 'FL-5.1.5 (K3) Apply test case prioritization', 'FL-5.1.6 (K1) Recall concepts of test pyramid', 'FL-5.1.7 (K2) Summarize testing quadrants and relationships'] },
      { id: 'ctfl-5.2', code: '5.2', titleEn: 'Risk Management', titleAr: 'إدارة المخاطر والاختبار القائم على المخاطر', learningObjectives: ['FL-5.2.1 (K1) Identify risk level using likelihood and impact', 'FL-5.2.2 (K2) Distinguish project risks and product risks', 'FL-5.2.3 (K2) Explain how product risk analysis influences test thoroughness', 'FL-5.2.4 (K2) Explain risk monitoring and control measures'] },
      { id: 'ctfl-5.3', code: '5.3', titleEn: 'Test Monitoring, Test Control and Test Completion', titleAr: 'متابعة الاختبار والتحكم فيه وإنهاؤه', learningObjectives: ['FL-5.3.1 (K1) Recall metrics used in testing', 'FL-5.3.2 (K2) Summarize purpose, content and audience of test reports', 'FL-5.3.3 (K2) Exemplify how to communicate the status of testing'] },
      { id: 'ctfl-5.4', code: '5.4', titleEn: 'Configuration Management', titleAr: 'إدارة التهيئة والتكوين', learningObjectives: ['FL-5.4.1 (K2) Summarize how configuration management supports testing'] },
      { id: 'ctfl-5.5', code: '5.5', titleEn: 'Defect Management', titleAr: 'إدارة العيوب وتقارير الأخطاء', learningObjectives: ['FL-5.5.1 (K3) Prepare a defect report'] },
    ],
  },
  {
    id: 'ctfl-ch6',
    track: 'ISTQB_CTFL',
    chapterNumber: 6,
    titleEn: 'Test Tools',
    titleAr: 'أدوات الاختبار والأتمتة',
    instructionMinutes: 20,
    recommendedSelfStudyMultiplier: 2.0,
    subtopics: [
      { id: 'ctfl-6.1', code: '6.1', titleEn: 'Tool Support for Testing', titleAr: 'دعم الأدوات للاختبار', learningObjectives: ['FL-6.1.1 (K2) Explain how different types of test tools support testing'] },
      { id: 'ctfl-6.2', code: '6.2', titleEn: 'Benefits and Risks of Test Automation', titleAr: 'مزايا ومخاطر أتمتة الاختبار', learningObjectives: ['FL-6.2.1 (K1) Recall benefits and risks of test automation'] },
    ],
  },
];

export const ISTQB_CT_GENAI_CHAPTERS: SyllabusChapter[] = [
  {
    id: 'genai-ch1',
    track: 'ISTQB_CT_GENAI',
    chapterNumber: 1,
    titleEn: 'Introduction to Generative AI for Software Testing',
    titleAr: 'مقدمة في الذكاء الاصطناعي التوليدي لاختبار البرمجيات',
    instructionMinutes: 100,
    recommendedSelfStudyMultiplier: 2.2,
    subtopics: [
      {
        id: 'genai-1.1',
        code: '1.1',
        titleEn: 'Fundamentals of Generative AI',
        titleAr: 'أساسيات الذكاء الاصطناعي التوليدي والنماذج اللغوية',
        learningObjectives: ['GenAI-1.1.1 (K2) Explain relationships among AI, ML, Deep Learning, and GenAI', 'GenAI-1.1.2 (K3) Choose and apply Foundation Models and LLMs in testing', 'GenAI-1.1.3 (K2) Explain how LLMs generate output', 'GenAI-1.1.4 (K3) Apply tokenization, context windows, and temperature in LLM outputs'],
        handsOnObjectives: ['HO-1.1.2 Experiment with multiple LLMs/VLMs on test artifacts', 'HO-1.1.4 Observe impact of context window & temperature on outputs'],
      },
      {
        id: 'genai-1.2',
        code: '1.2',
        titleEn: 'Capabilities of LLMs and VLMs in Software Testing',
        titleAr: 'قدرات النماذج النصية والبصرية في اختبار البرمجيات',
        learningObjectives: ['GenAI-1.2.1 (K2) Summarize capabilities of LLMs and VLMs in software testing', 'GenAI-1.2.2 (K2) Explain capabilities of chatbots, coding assistants, and AI agents'],
      },
    ],
  },
  {
    id: 'genai-ch2',
    track: 'ISTQB_CT_GENAI',
    chapterNumber: 2,
    titleEn: 'Prompt Engineering for Effective Software Testing',
    titleAr: 'هندسة الأوامر لاختبار برمجيات فعال (تطبيق عملي مكثف)',
    instructionMinutes: 365,
    recommendedSelfStudyMultiplier: 2.5,
    subtopics: [
      {
        id: 'genai-2.1',
        code: '2.1',
        titleEn: 'Foundations of Prompt Engineering',
        titleAr: 'أسس هندسة الأوامر والهيكلة السداسية',
        learningObjectives: ['GenAI-2.1.1 (K3) Create effective single-part prompts for testing tasks', 'GenAI-2.1.2 (K3) Apply structured 6-part prompt engineering framework'],
        handsOnObjectives: ['HO-2.1.1 Create single-part prompts for test conditions/cases', 'HO-2.1.2 Apply role, context, instruction, input data, constraints, output format'],
      },
      {
        id: 'genai-2.2',
        code: '2.2',
        titleEn: 'Advanced Prompt Engineering Techniques for Software Testing',
        titleAr: 'تقنيات متقدمة (Prompt Chaining, Few-Shot, Meta Prompting)',
        learningObjectives: ['GenAI-2.2.1 (K3) Apply prompt chaining to complex multi-step testing tasks', 'GenAI-2.2.2 (K3) Apply few-shot prompting for consistent test artifacts', 'GenAI-2.2.3 (K3) Use meta prompting to refine prompts for software testing'],
        handsOnObjectives: ['HO-2.2.1 Prompt chaining across test design steps', 'HO-2.2.2 Few-shot prompt generation', 'HO-2.2.3 Meta prompting self-refinement'],
      },
      {
        id: 'genai-2.3',
        code: '2.3',
        titleEn: 'Evaluation and Refinement of Prompts',
        titleAr: 'تقييم الأوامر وتحسينها المنهجي',
        learningObjectives: ['GenAI-2.3.1 (K2) Explain metrics to evaluate prompts in software testing', 'GenAI-2.3.2 (K3) Perform iterative prompt refinement to optimize LLM outputs'],
        handsOnObjectives: ['HO-2.3.2 Measure and iterate prompt quality across test tasks'],
      },
    ],
  },
  {
    id: 'genai-ch3',
    track: 'ISTQB_CT_GENAI',
    chapterNumber: 3,
    titleEn: 'Managing Risks of Generative AI in Software Testing',
    titleAr: 'إدارة مخاطر الذكاء الاصطناعي التوليدي في الاختبار',
    instructionMinutes: 160,
    recommendedSelfStudyMultiplier: 2.3,
    subtopics: [
      {
        id: 'genai-3.1',
        code: '3.1',
        titleEn: 'Hallucinations, Reasoning Errors, and Biases',
        titleAr: 'الهلوسة وأخطاء الاستدلال والتحيز',
        learningObjectives: ['GenAI-3.1.1 (K2) Explain hallucinations, reasoning errors, and biases in GenAI test outputs', 'GenAI-3.1.2 (K3) Apply strategies to identify and mitigate hallucinations and biases'],
        handsOnObjectives: ['HO-3.1.2a Detect and fix LLM hallucinations in generated test cases', 'HO-3.1.2b Mitigate output bias in test scenarios'],
      },
      {
        id: 'genai-3.2',
        code: '3.2',
        titleEn: 'Data Privacy and Security Risks',
        titleAr: 'خصوصية البيانات ومخاطر الأمان',
        learningObjectives: ['GenAI-3.2.1 (K2) Explain data privacy and security risks of GenAI in testing', 'GenAI-3.2.2 (K2) Explain how test organizations protect sensitive test data', 'GenAI-3.2.3 (K3) Apply anonymization/data-masking before LLM usage'],
        handsOnObjectives: ['HO-3.2.3 Sanitize and mask PII/secrets in test artifacts before prompting'],
      },
      {
        id: 'genai-3.3',
        code: '3.3',
        titleEn: 'Sustainability, Energy Efficiency & Non-Determinism',
        titleAr: 'الاستدامة وتقليل استهلاك التوكنز واللاقطعية',
        learningObjectives: ['GenAI-3.3.1 (K3) Apply sustainable practices reducing token/energy overhead'],
        handsOnObjectives: ['HO-3.3.1 Measure and reduce prompt token waste while keeping coverage'],
      },
      {
        id: 'genai-3.4',
        code: '3.4',
        titleEn: 'Regulatory and Standards Landscape',
        titleAr: 'الأطر التنظيمية والمعايير (EU AI Act, ISO)',
        learningObjectives: ['GenAI-3.4.1 (K2) Summarize regulations & standards relevant to GenAI in testing'],
      },
    ],
  },
  {
    id: 'genai-ch4',
    track: 'ISTQB_CT_GENAI',
    chapterNumber: 4,
    titleEn: 'LLM-Powered Test Infrastructure for Software Testing',
    titleAr: 'البنية التحتية للاختبار المدعومة بالنماذج اللغوية (RAG & Agents)',
    instructionMinutes: 110,
    recommendedSelfStudyMultiplier: 2.3,
    subtopics: [
      {
        id: 'genai-4.1',
        code: '4.1',
        titleEn: 'Architectural Approaches for GenAI Test Solutions',
        titleAr: 'معماريات GenAI للاختبار (RAG و Agentic Workflows)',
        learningObjectives: ['GenAI-4.1.1 (K2) Explain RAG, fine-tuning, and agentic architectures for test orgs', 'GenAI-4.1.2 (K3) Apply Retrieval-Augmented Generation (RAG) for test tasks', 'GenAI-4.1.3 (K3) Apply agentic testing patterns with tool calling'],
        handsOnObjectives: ['HO-4.1.2 Ground test generation with RAG over requirements', 'HO-4.1.3 Build/trace a basic agentic test helper'],
      },
      {
        id: 'genai-4.2',
        code: '4.2',
        titleEn: 'Fine-Tuning and Custom Model Considerations',
        titleAr: 'الضبط الدقيق واختيار النماذج المحلية والسحابية',
        learningObjectives: ['GenAI-4.2.1 (K3) Evaluate trade-offs between fine-tuning, RAG, and hosted vs local LLMs', 'GenAI-4.2.2 (K2) Explain evaluation benchmarks for testing LLMs'],
        handsOnObjectives: ['HO-4.2.1 Compare RAG vs prompt-only on domain test cases'],
      },
    ],
  },
  {
    id: 'genai-ch5',
    track: 'ISTQB_CT_GENAI',
    chapterNumber: 5,
    titleEn: 'Deploying and Integrating Generative AI in Test Organizations',
    titleAr: 'نشر ودمج الذكاء التوليدي في فرق الاختبار',
    instructionMinutes: 80,
    recommendedSelfStudyMultiplier: 2.0,
    subtopics: [
      {
        id: 'genai-5.1',
        code: '5.1',
        titleEn: 'Adoption Strategy and Test Process Integration',
        titleAr: 'استراتيجية التبني والتكامل مع مسار الاختبار',
        learningObjectives: ['GenAI-5.1.1 (K2) Explain structured GenAI adoption roadmap in QA teams', 'GenAI-5.1.2 (K2) Identify high-ROI testing tasks for GenAI integration', 'GenAI-5.1.3 (K3) Design a human-in-the-loop review workflow for GenAI testware'],
        handsOnObjectives: ['HO-5.1.3 Implement human-in-the-loop QA signoff checklist for AI test cases'],
      },
      {
        id: 'genai-5.2',
        code: '5.2',
        titleEn: 'Skills Evolution, Governance, and Change Management',
        titleAr: 'تطور مهارات فريق الاختبار والحوكمة',
        learningObjectives: ['GenAI-5.2.1 (K2) Explain how QA roles evolve with GenAI adoption', 'GenAI-5.2.2 (K2) Summarize governance policies for GenAI test engineering', 'GenAI-5.2.3 (K2) Explain managing organizational change and team trust'],
      },
    ],
  },
];

export interface ItiCourse {
  id: string;
  name: string;
  phase: 'Completed' | 'Upcoming';
  group: 'Fundamentals' | 'Core' | 'Soft Skills' | 'Graduation Project';
  plannedStart?: string;
  plannedEnd?: string;
  notes?: string;
}

export const ITI_COMPLETED_COURSES: ItiCourse[] = [
  { id: 'iti-c-1', name: 'Operating Systems Fundamentals', phase: 'Completed', group: 'Fundamentals' },
  { id: 'iti-c-2', name: 'Database Fundamentals', phase: 'Completed', group: 'Fundamentals' },
  { id: 'iti-c-3', name: 'Computer Networks Fundamentals', phase: 'Completed', group: 'Fundamentals' },
  { id: 'iti-c-4', name: 'Linux Operating System', phase: 'Completed', group: 'Fundamentals' },
  { id: 'iti-c-5', name: 'Introduction to Gen AI & Prompt Engineering', phase: 'Completed', group: 'Core' },
  { id: 'iti-c-6', name: 'ISTQB Foundation Software Testing Certification', phase: 'Completed', group: 'Core' },
  { id: 'iti-c-7', name: 'Introduction to Programming using C', phase: 'Completed', group: 'Fundamentals' },
];

export const ITI_UPCOMING_COURSES: ItiCourse[] = [
  { id: 'iti-u-1', name: 'Object-Oriented Programming Concepts', phase: 'Upcoming', group: 'Fundamentals' },
  { id: 'iti-u-2', name: 'Agile Software Development Methodologies', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-3', name: 'HTML5 & CSS3', phase: 'Upcoming', group: 'Fundamentals' },
  { id: 'iti-u-4', name: 'Problem Solving', phase: 'Upcoming', group: 'Fundamentals' },
  { id: 'iti-u-5', name: 'Java Programming', phase: 'Upcoming', group: 'Fundamentals' },
  { id: 'iti-u-6', name: 'XML Fundamentals', phase: 'Upcoming', group: 'Fundamentals' },
  { id: 'iti-u-7', name: 'Developing & Testing Database using SQL Server', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-8', name: 'Software Configuration Management', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-9', name: 'ISTQB Mobile Applications Testing', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-10', name: 'Software Project Management', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-11', name: 'Effective Test Case & Bug Report Writing', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-12', name: 'ISTQB CT-GenAI', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-13', name: 'ISTQB CT-AI', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-14', name: 'LLM & RAG Testing', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-15', name: 'AI Model Monitoring, Drift Detection & LLM Output Evaluation', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-16', name: 'API Development & Testing', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-17', name: 'Web Automation with Playwright', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-18', name: 'Cypress for E2E Testing', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-19', name: 'AI-Assisted Test Automation Authoring', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-20', name: 'Developing & Testing JavaScript', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-21', name: 'Developing & Testing .NET Applications', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-22', name: 'Software QA Engineering & CI/CD Pipelines', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-23', name: 'Performance & Load Testing (JMeter / k6)', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-24', name: 'Security & API Penetration Testing Basics', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-25', name: 'Mobile Test Automation (Appium)', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-26', name: 'Python Test Automation (pytest & Selenium)', phase: 'Upcoming', group: 'Core' },
  { id: 'iti-u-27', name: 'Business English & Technical Presentation Skills', phase: 'Upcoming', group: 'Soft Skills' },
  { id: 'iti-u-28', name: 'Communication & Team Collaboration Skills', phase: 'Upcoming', group: 'Soft Skills' },
  { id: 'iti-u-29', name: 'Interview Preparation & Freelancing Career Coaching', phase: 'Upcoming', group: 'Soft Skills' },
  { id: 'iti-u-30', name: 'AI-Driven Testing Graduation Project', phase: 'Upcoming', group: 'Graduation Project' },
];

export interface ReligiousSession {
  id: string;
  sessionNumber: number;
  titleAr: string;
  classicalRefAr: string;
  contemporaryRefAr: string;
  steps10_35_15: [string, string, string];
}

export interface ReligiousModule {
  id: string;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  dailyFrameworkAr: string;
  sessions: ReligiousSession[];
  guidelinesAr: string[];
  progressChecksAr: string[];
}

export const RELIGIOUS_MODULES: ReligiousModule[] = [
  {
    id: 'rel-philosophy',
    titleAr: 'محور الفلسفة والربوبية والوعي',
    titleEn: 'Philosophy, Deism & Cosmic Consciousness',
    goalAr: 'تفكيك الخلط بين النقد المحق للممارسات أو التصورات التجسيمية وبين نفي أصل الإله الفاعل أو الوحي أو الشريعة، والتمييز بين الفرضيات الفلسفية والروحانية والأدلة المنطقية والنصية.',
    dailyFrameworkAr: '10 د مراجعة ملخص النقطة ← 35 د قراءة مركزة في المرجع التراثي ← 15 د قراءة في المرجع المعاصر وتدوين 3–4 جمل (حد أدنى 20 د في الأيام المزدحمة).',
    sessions: [
      {
        id: 'rel-phil-1',
        sessionNumber: 1,
        titleAr: 'الإله والصفات والربوبية والوعي الكوني',
        classicalRefAr: 'الآيات المذكورة (الشورى: 11، الرحمن: 29، الحديد: 3، الإسراء: 85) وكتب علم الكلام والتنزيه الإلهي.',
        contemporaryRefAr: 'الطروحات المعاصرة في فلسفة الدين والإسلام المستنير التي تميز بين الثوابت العقدية والفرضيات الحديثة (الربوبية والوعي الكوني ووحدة الوجود).',
        steps10_35_15: ['10 د: اقرئي النقاط (1، 2، 7، 9، 10) في الملف.', '35 د: افحصي السياق القرآني للآيات وفكرة التنزيه مقابل التشبيه.', '15 د: حددي نقطة الضعف المنطقي في الانتقال من نفي التشبيه إلى نفي الذات أو الفعل.'],
      },
      {
        id: 'rel-phil-2',
        sessionNumber: 2,
        titleAr: 'النبوة والوحي واللغة الدينية',
        classicalRefAr: 'الآيات المذكورة (البقرة: 151 و186، النساء: 165، إبراهيم: 4، الشورى: 51، الشعراء: 193–194) والأحاديث الصحيحة.',
        contemporaryRefAr: 'القراءات المعاصرة في الإسلام المستنير الموازنة بين السياق التاريخي للوحي وحفظ أصله ورسالته.',
        steps10_35_15: ['10 د: راجعي النقاط (3، 4، 11) في الملف.', '35 د: راجعي النصوص القرآنية والأحاديث للتحقق من دلالتها.', '15 د: لخصي الفرق بين تفسير ظاهرة نفسية/تاريخية وبين إثبات نفي الوحي.'],
      },
      {
        id: 'rel-phil-3',
        sessionNumber: 3,
        titleAr: 'العبادات والشريعة والختامية',
        classicalRefAr: 'الآيات المذكورة (الذاريات: 56، محمد: 38، الحشر: 7، المائدة: 3، آل عمران: 19) وحديث مسلم الصحيح.',
        contemporaryRefAr: 'الطروحات المعاصرة التي تفرق بين المقاصد والعبادات التوقيفية والاجتهادات المتغيرة والختامية.',
        steps10_35_15: ['10 د: راجعي النقاط (5، 6، 8، 12) في الملف.', '35 د: تحققي من دلالة الآيات وربطها بمفهوم الغنى الإلهي وإصلاح الإنسان.', '15 د: اكتبي خلاصة توضح كيفية الإجابة عن نقد القيد والختامية دون جمود أو تمييع.'],
      },
    ],
    guidelinesAr: ['التمييز بين الأطروحة والدليل: تعاملي مع الفرضيات الفلسفية كتفسيرات تحتاج برهاناً مستقلاً.', 'الفصل بين الثابت والمتغير: راقبي الحدود الفاصلة بين الثوابت العقدية والمساحات الاجتهادية.'],
    progressChecksAr: [
      'أفرّق بين نقد التجسيم أو الممارسات وبين نفي الذات الإلهية أو الفاعلية أو الوحي.',
      'أميز بين الفرضية الفلسفية أو الروحانية (كالربوبية والوعي الكوني ووحدة الوجود) وبين الدليل المنطقي والنصي.',
      'أفصل بين تفسير ظاهرة نفسية أو تاريخية للوحي وبين إثبات نفي الوحي نفسه.',
      'أوضح الفرق بين الثوابت العقدية والتشريعية وبين المساحات الاجتهادية وفكرة الختامية دون استعلاء.',
    ],
  },
  {
    id: 'rel-quran-style',
    titleAr: 'محور أسلوب القرآن وسجع الكهان وأدلة حفظ النص',
    titleEn: 'Quranic Style, Saj al-Kuhhan & Preservation',
    goalAr: 'التفريق البلاغي والأدبي بين أسلوب القرآن وسجع الكهان، وفحص أدلة حفظ النص القرآني من التحريف بين الرؤية التراثية والدراسات التاريخية والمخطوطات.',
    dailyFrameworkAr: '10 د مراجعة ملخص النقطة ← 35 د قراءة مركزة في المرجع التراثي/التاريخي ← 15 د قراءة في المرجع المعاصر وتدوين 3–4 جمل.',
    sessions: [
      {
        id: 'rel-qs-1',
        sessionNumber: 1,
        titleAr: 'أسلوب القرآن وسجع الكهان',
        classicalRefAr: 'إعجاز القرآن للباقلاني، دلائل الإعجاز وأسرار البلاغة للجرجاني، والآيات (مثل البقرة: 23).',
        contemporaryRefAr: 'التحرير والتنوير لابن عاشور في شرح السياقات البلاغية والرد على الشبهات.',
        steps10_35_15: ['10 د: راجعي المحور أولاً في الملف.', '35 د: افحصي الفروق بين السجع الجاهلي وبنية الخطاب القرآني.', '15 د: سجلي لماذا لا ينطبق وصف سجع الكهان على تنوع الإيقاع والموضوع.'],
      },
      {
        id: 'rel-qs-2',
        sessionNumber: 2,
        titleAr: 'الرؤية التراثية وجمع القرآن وحفظه',
        classicalRefAr: 'الإتقان للسيوطي والبرهان للزركشي، صحيح البخاري (كتاب فضائل القرآن، باب جمع القرآن) والحجر: 9.',
        contemporaryRefAr: 'دراسات محمد مصطفى الأعظمي في تاريخ النص القرآني وآلية التوثيق الشفهي والكتابي.',
        steps10_35_15: ['10 د: اقرئي المسار الأول وخطوات جمع القرآن.', '35 د: راجعي مراحل الجمع والتدوين وضوابط التحقق.', '15 د: لخصي كيف يواجه التوثيق المبكر دعوى التحريف الجماعي الشامل.'],
      },
      {
        id: 'rel-qs-3',
        sessionNumber: 3,
        titleAr: 'الفحص التاريخي والمخطوطات والمقارنة',
        classicalRefAr: 'الجواب الصحيح لابن تيمية والفصل لابن حزم (مقارنة مفهوم التحريف وسلامة النص).',
        contemporaryRefAr: 'تاريخ النص القرآني للأعظمي (مخطوطة صنعاء ومخطوطات القرن الأول) ومناقشة طرح ثيودور نولدكه.',
        steps10_35_15: ['10 د: راجعي المسار الثاني وثالثاً في الملف.', '35 د: قارني بين طبيعة الفروق في الرسم/القراءات وبين تغيّر بنية النص.', '15 د: دوني خلاصة تميز بين الرؤية العقدية والفحص التاريخي للمخطوطات.'],
      },
    ],
    guidelinesAr: ['تحديد السؤال الدقيق قبل القراءة بين الصياغة الأدبية وبين التحريف بالزيادة أو النقصان.', 'الموازنة بين النص والمنهج: اقرئي الشرح البلاغي والتاريخي معاً.'],
    progressChecksAr: [
      'أبيّن الفروق البلاغية والإيقاعية والموضوعية بين أسلوب القرآن وبين سجع الكهان الجاهلي.',
      'أشرح مراحل الجمع والضبط الشفهي والكتابي للنص القرآني وفق الرؤية التراثية.',
      'أميّز بين اختلافات الرسم أو القراءات في المخطوطات المبكرة وبين التحريف في بنية النص.',
      'أقارن بهدوء بين الرؤية العقدية والفحص التاريخي والنصي ومقارنة النصوص الدينية.',
    ],
  },
  {
    id: 'rel-naskh',
    titleAr: 'محور النسخ والقرآن',
    titleEn: 'Abrogation (Naskh) & Contextual Jurisprudence',
    goalAr: 'التمييز بين المعنى الواسع للنسخ عند السلف والمعنى الضيق عند الأصوليين، وفحص دعوى نسخ آيات السلم ونسخ التلاوة والغرانيق.',
    dailyFrameworkAr: '10 د مراجعة ملخص النقطة ← 35 د قراءة مركزة في المرجع التراثي ← 15 د قراءة في المرجع المعاصر وتدوين 3–4 جمل.',
    sessions: [
      {
        id: 'rel-nk-1',
        sessionNumber: 1,
        titleAr: 'تطور مفهوم «النسخ»',
        classicalRefAr: 'الموافقات للشاطبي (ج3، ص108)، إعلام الموقعين لابن القيم (ج1، ص35).',
        contemporaryRefAr: 'نحو موقف قرآني من النسخ لطه جابر العلواني، أو النسخ في القرآن لمصطفى زيد.',
        steps10_35_15: ['10 د: اقرئي المدخل المنهجي في الملف.', '35 د: راجعي فرق الاستعمال بين السلف والأصوليين.', '15 د: قارني بين التعريف الأصولي وقراءة العلواني أو مصطفى زيد في سطرين.'],
      },
      {
        id: 'rel-nk-2',
        sessionNumber: 2,
        titleAr: '«آية السيف» ودعوى نسخ آيات السلم',
        classicalRefAr: 'البرهان للزركشي (ص173–174)، الإتقان للسيوطي (ص50، النوع 47).',
        contemporaryRefAr: 'النسخ لمصطفى زيد أو التحرير والتنوير لابن عاشور (تفسير سورة التوبة 1–13).',
        steps10_35_15: ['10 د: راجعي المحور الثالث في الملف.', '35 د: تحققي من سياق سورة التوبة وموقف الزركشي والسيوطي من عدد المنسوخات.', '15 د: سجلي الفرق بين تعدد المناط والنسخ من القراءة المعاصرة.'],
      },
      {
        id: 'rel-nk-3',
        sessionNumber: 3,
        titleAr: 'نسخ التلاوة، التدرج، والغرانيق',
        classicalRefAr: 'صحيح البخاري ومسلم (مواضع الرجم والرضاع والأنفال)، نصب المجانيق للألباني، تفسير ابن كثير/القرطبي (الحج: 52).',
        contemporaryRefAr: 'تفسير المنار (محمد عبده ورشيد رضا) أو زهرة التفاسير لأبي زهرة (التدرج والنسخ).',
        steps10_35_15: ['10 د: راجعي المحاور الثاني والرابع والخامس.', '35 د: افحصي صحة الروايات وسياق الآيات في المراجع المحددة.', '15 د: لخصي الفرق بين الثابت بالتواتر/السياق وبين الروايات المنقطعة أو المرسلة.'],
      },
    ],
    guidelinesAr: ['الالتزام بالتفريق الاصطلاحي بين النسخ بمعناه الواسع ورفع الحكم الضيق.', 'توثيق الملاحظات: دوني خلاصة مركزة تربط النص القرآني بسياقه.'],
    progressChecksAr: [
      'أميّز بين استعمال السلف الواسع للنسخ وتعريف الأصوليين المتأخرين له.',
      'أفحص سياق آية السيف وآيات السلم وأبيّن موقف المحققين من تضخيم المنسوخات.',
      'أفصل بين النص القرآني وسياقه وبين الروايات المنقطعة أو المرسلة في النسخ والغرانيق.',
      'ألخّص الفروق بين القراءات التراثية والقراءات الأصولية والمستنيرة في قضايا النسخ.',
    ],
  },
  {
    id: 'rel-comparative',
    titleAr: 'محور المقارنة مع المسيحية',
    titleEn: 'Comparative Theology & Textual Critique',
    goalAr: 'ضبط نقاط الخلاف المقارن مع المسيحية (التحريف، صلب المسيح، الفداء مقابل الشريعة، العصمة والوحي، القتال) وفصل مرجعية النص الديني عن السجل التاريخي.',
    dailyFrameworkAr: '10 د مراجعة ملخص النقطة ← 35 د قراءة مركزة في المرجع التراثي ← 15 د قراءة في المرجع المعاصر وتدوين 3–4 جمل.',
    sessions: [
      {
        id: 'rel-cmp-1',
        sessionNumber: 1,
        titleAr: 'التحريف وشهادة القرآن للكتب السابقة',
        classicalRefAr: 'الجواب الصحيح لابن تيمية، الفصل لابن حزم، صحيح البخاري (كتاب الاعتصام)، المائدة: 47، 48، 68؛ يونس: 94؛ النساء: 46؛ البقرة: 79.',
        contemporaryRefAr: 'الدراسات المقارنة والمستنيرة الفاصلة بين التحريف اللفظي والمعنوي ومناهج النقد النصي.',
        steps10_35_15: ['10 د: اقرئي القسم الأول في الملف.', '35 د: راجعي الآيات وتعليق البخاري وتفصيل التحريف.', '15 د: دوني الفرق بين حجية النص في سياقه وبين تطابق النصوص المتداولة مع الأصل.'],
      },
      {
        id: 'rel-cmp-2',
        sessionNumber: 2,
        titleAr: 'صلب المسيح والفداء والعصمة والوحي',
        classicalRefAr: 'صحيح البخاري ومسلم (5673/2816، 3431/2366، 2702، 3/160، 6982)، فتح الباري، نصب المجانيق.',
        contemporaryRefAr: 'القراءات المقارنة والمعاصرة حول الفروق اللاهوتية والمرجعية التاريخية مقابل مرجعية الوحي.',
        steps10_35_15: ['10 د: راجعي الأقسام (2، 3، 4، 5، 6) في الملف.', '35 د: راجعي الأحاديث والأرقام في الشروح المذكورة.', '15 د: سجلي مواطن القوة والضعف في كل حجة كما في الخلاصة المنهجية.'],
      },
      {
        id: 'rel-cmp-3',
        sessionNumber: 3,
        titleAr: 'القتال وآية السيف في المقارنة الدينية',
        classicalRefAr: 'الآيات والأحاديث (التوبة: 5 و29؛ البقرة: 256؛ الممتحنة: 8؛ الحج: 39؛ البخاري 25/مسلم 22؛ البخاري 3014/مسلم 1744) وآراء ابن تيمية.',
        contemporaryRefAr: 'القراءات المستنيرة في سياق القتال والجزية وتفكيك مغالطة المقارنة غير المتكافئة أو «وأنت أيضاً».',
        steps10_35_15: ['10 د: اقرئي القسم السابع في الملف.', '35 د: راجعي السياق القرآني والحديثي للآيات والأحاديث.', '15 د: اكتبي خلاصة حول الرد المنهجي دون الانجرار لجدل دفاعي غير متكافئ.'],
      },
    ],
    guidelinesAr: ['تكافؤ المقارنة: راقبي الفارق بين مقارنة مقامات متكافئة وبين الخلط بين النصوص والروايات.', 'الإنصاف التحليلي: سجلي مواطن القوة والضعف في كل حجة بوضوح.'],
    progressChecksAr: [
      'أفرّق بوضوح بين التحريف اللفظي والمعنوي وحجية النص في سياقه.',
      'أفصل بين مرجعية السجل التاريخي ومرجعية النص الديني في قضايا الصلب والفداء.',
      'أفحص ثبوت الروايات والأحاديث المستدعاة في قضايا العصمة والوحي والغرانيق.',
      'أحدد مواطن القوة والضعف في الحجج المقارنة وأتجنب مغالطة المقارنة غير المتكافئة.',
    ],
  },
  {
    id: 'rel-history',
    titleAr: 'محور القصص التاريخية والسيرة',
    titleEn: 'Historical Narratives, Hadith Criticism & Seerah',
    goalAr: 'الفصل العملي بين ما ثبت في كتب الحديث الصحيحة وما ورد في كتب السيرة والتاريخ بإسناد منقطع أو ضعيف، وتفكيك مغالطة إسقاط معايير العصر الحديث على القرن السابع.',
    dailyFrameworkAr: '10 د مراجعة ملخص النقطة ← 35 د قراءة مركزة في المرجع التراثي ← 15 د قراءة في المرجع المعاصر وتدوين 3–4 جمل.',
    sessions: [
      {
        id: 'rel-his-1',
        sessionNumber: 1,
        titleAr: 'الروايات المعلولة أو المنقطعة في السيرة',
        classicalRefAr: 'فتح الباري لابن حجر (مبحث التردي في كتاب التعبير، ومناقشة الغرانيق)، تفسير ابن كثير أو الطبري (الغرانيق وزينب بنت جحش).',
        contemporaryRefAr: 'نصب المجانيق للألباني، أو دراسات السيرة النقدية المميزة بين روايات السيرة والحديث الصحيح.',
        steps10_35_15: ['10 د: اقرئي فقرة الفحص الإسنادي والتاريخي للقصة المختارة.', '35 د: راجعي موضعها في فتح الباري أو التفسير والتاريخ.', '15 د: دوني ملاحظة توضح لماذا لا تُعدّ الرواية المنقطعة أو الضعيفة حجة قطعية.'],
      },
      {
        id: 'rel-his-2',
        sessionNumber: 2,
        titleAr: 'الوقائع الثابتة في الصحيحين والسياق الحربي/القانوني',
        classicalRefAr: 'صحيح البخاري ومسلم (بني قريظة، العرنيين، كعب بن الأشرف، سبايا أوطاس وبني المصطلق)، ومقدمة ابن خلدون.',
        contemporaryRefAr: 'الأدبيات الفكرية والمقاصدية المعالجة للسياق التاريخي والاجتماعي للنصوص القديمة.',
        steps10_35_15: ['10 د: راجعي طريقة توظيفها والتحليل الفلسفي والديني.', '35 د: تحققي من أصل الخبر وسياقه في البخاري أو مسلم ومقدمة ابن خلدون.', '15 د: اكتبي كيف تميزين بين السياق التاريخي ومغالطة الإسقاط المعاصر.'],
      },
      {
        id: 'rel-his-3',
        sessionNumber: 3,
        titleAr: 'أحداث ما بعد النبوة واجتهادات الصحابة',
        classicalRefAr: 'تاريخ الرسل والملوك للطبري (حروب الردة ومالك بن نويرة) وكتب التراجم.',
        contemporaryRefAr: 'القراءات التاريخية المعاصرة المفرقة بين الوحي/العصمة وبين الاجتهاد البشري والعمل السياسي والعسكري.',
        steps10_35_15: ['10 د: اقرئي المحور العاشر (مالك بن نويرة) في الملف.', '35 د: راجعي سياق الرواية وتعدد أخبارها في الطبري.', '15 د: سجلي الفارق بين خطأ أو اجتهاد قائد وبين أصل الحكم الديني.'],
      },
    ],
    guidelinesAr: ['الفصل بين طبقات المرويات: لا تساوي بين كتب الأخبار وما ثبت بإسناد متصل صحيح.', 'تجنب الإسقاط الحضاري: ضعي كل واقعة في سياقها التاريخي والقانوني أولاً.'],
    progressChecksAr: [
      'أميّز بين الروايات الصحيحة في الصحيحين وبين المرويات المرسلة أو المنقطعة أو الضعيفة في كتب السيرة والتاريخ.',
      'أضع الوقائع الثابتة في سياقها الحربي والقانوني والاجتماعي في القرن السابع الميلادي دون إسقاط معاصر.',
      'أفصل بين «الوحي والعصمة» وبين «الاجتهاد والعمل السياسي والعسكري» للصحابة بعد النبوة.',
      'أشرح مواطن الخلل الاستدلالي في استدعاء الروايات المبتورة أو غير الثابتة في الجدل المعاصر.',
    ],
  },
];

export interface ReferenceGroup {
  id: string;
  titleAr: string;
  sources: { titleAr: string; roleAr: string }[];
}

export const RELIGIOUS_BIBLIOGRAPHY_MAP: ReferenceGroup[] = [
  {
    id: 'bib-1',
    titleAr: '1. أمهات الحديث والتخريج وشروحها',
    sources: [
      { titleAr: 'صحيح البخاري وصحيح مسلم', roleAr: 'التحقق من أصل الأحاديث الصحيحة (بدء الوحي، العزل والسبايا، العرنيين، مس الشيطان، الرجم).' },
      { titleAr: 'السنن والمسانيد (أبو داود، الترمذي، النسائي، ابن ماجه، أحمد، ابن حبان)', roleAr: 'مراجعة الروايات الإضافية أو المعلولة كحديث الداجن أو النهي عن المثلة.' },
      { titleAr: 'فتح الباري لابن حجر العسقلاني', roleAr: 'تفكيك علل الروايات (انقطاع بلاغ الزهري في التردي، مناقشة الغرانيق، ألفاظ الرجم).' },
      { titleAr: 'نصب المجانيق للألباني', roleAr: 'دراسة أسانيد ومتون قصة الغرانيق من جهة علم الحديث.' },
    ],
  },
  {
    id: 'bib-2',
    titleAr: '2. السيرة والتاريخ والتراجم',
    sources: [
      { titleAr: 'سيرة ابن هشام وتاريخ الطبري والطبقات الكبرى لابن سعد', roleAr: 'المصدر الأساسي لقصص السيرة والتاريخ مع التنبه لتفاوت الأسانيد (الواقدي، سيف بن عمر).' },
      { titleAr: 'الشفا بتعريف حقوق المصطفى للقاضي عياض', roleAr: 'مباحث العصمة والرد على الروايات المخالفة كالغرانيق.' },
    ],
  },
  {
    id: 'bib-3',
    titleAr: '3. التفسير وعلوم القرآن وأصول الفقه',
    sources: [
      { titleAr: 'الطبري، ابن كثير، القرطبي، ومفاتيح الغيب للرازي', roleAr: 'مقارنة الأقوال التفسيرية وأسباب النزول والخلاف في النسخ.' },
      { titleAr: 'الرسالة للشافعي، الموافقات للشاطبي، إعلام الموقعين لابن القيم', roleAr: 'فهم التطور الاصطلاحي لكلمة النسخ بين السلف والأصوليين.' },
      { titleAr: 'البرهان للزركشي، الإتقان للسيوطي، الفوز الكبير للدهلوي', roleAr: 'مراجعة أعداد المنسوخات والرد على تضخيم نسخ آية السيف.' },
      { titleAr: 'التحرير والتنوير لابن عاشور، المنار، زهرة التفاسير، مصطفى زيد، العلواني', roleAr: 'قراءات أصولية وتجديدية للسياق التاريخي والتمييز بين الثابت والمتغير.' },
    ],
  },
  {
    id: 'bib-4',
    titleAr: '4. الفلسفة، علم الكلام، والمقارنة المسيحية',
    sources: [
      { titleAr: 'الجواب الصحيح لابن تيمية والفصل في الملل لابن حزم', roleAr: 'تفصيل مسألة التحريف (اللفظي والمعنوي) ونقد النصوص في الجدل الإسلامي–المسيحي.' },
      { titleAr: 'مقدمة ابن خلدون وكتب علم الكلام والتنزيه الإلهي', roleAr: 'التمييز بين الطب التجريبي والوحي التشريعي وصفات التنزيه مقابل التشبيه والربوبية.' },
      { titleAr: 'نصوص الكتاب المقدس ومصادر التاريخ الروماني (تاسيتوس ويوسيفوس)', roleAr: 'مقارنة السياق التاريخي والنصي بموضوعية.' },
    ],
  },
];
