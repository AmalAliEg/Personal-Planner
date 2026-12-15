import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBackwardExamPlan,
  buildCalendarMonthGrid,
  buildSpacedRepetitionQueue,
  createInitialPlannerTasks,
  filterCompanies,
  generateDailySchedule,
  getApproachingDeadlines,
  type PlannerTask,
} from './plannerEngine.ts';
import { DEFAULT_PLANNER_SETTINGS, ISTQB_CTFL_CHAPTERS, ITI_COMPLETED_COURSES } from '../data/syllabi.ts';
import {
  INITIAL_VERIFIED_COMPANIES,
  parseCsvMatrix,
  rowsToTargetCompanies,
} from '../data/companies.ts';

test('generateDailySchedule produces non-overlapping blocks with >= 7h sleep across Sun-Thu, Saturday, and Friday', () => {
  const dates = [
    { iso: '2026-12-15', expectedType: 'sun_thu_iti' }, // Tuesday
    { iso: '2026-12-19', expectedType: 'saturday_iti' }, // Saturday (ITI 12:00-19:00)
    { iso: '2026-12-18', expectedType: 'friday_open' }, // Friday (open + rest block)
  ];

  for (const d of dates) {
    const res = generateDailySchedule(d.iso, DEFAULT_PLANNER_SETTINGS);
    assert.equal(res.dayType, d.expectedType, `Day type mismatch for ${d.iso}`);
    assert.equal(res.hasOverlap, false, `Schedule has overlapping blocks on ${d.iso}`);
    assert.ok(res.totalSleepMinutes >= 420, `Sleep below 7h on ${d.iso}: ${res.totalSleepMinutes}m`);
    assert.ok(res.totalRestBufferMinutes >= 20, `Buffer missing on ${d.iso}`);

    if (d.expectedType === 'saturday_iti') {
      const itiBlock = res.blocks.find((b) => b.category === 'ITI');
      assert.ok(itiBlock, 'Saturday must have ITI block');
      assert.equal(itiBlock.startTime, '12:00');
      assert.equal(itiBlock.endTime, '19:00');
    }

    if (d.expectedType === 'friday_open') {
      assert.ok(res.totalRestBufferMinutes >= 180, 'Friday should include a dedicated free rest block >= 3h');
    }
  }
});

test('generateDailySchedule injects timed Personal_Errand and flags conflicts against fixed ITI blocks', () => {
  const errand: PlannerTask = {
    id: 'task-errand-1',
    titleEn: 'Bank & Paperwork Errand',
    titleAr: 'مشوار البنك',
    category: 'Personal_Errand',
    status: 'todo',
    dueDate: '2026-12-15',
    scheduledTimeStart: '14:00',
    scheduledTimeEnd: '15:00',
    estimatedMinutes: 60,
    isUrgent: true,
    isImportant: true,
    isFlexible: false,
  };

  const res = generateDailySchedule('2026-12-15', DEFAULT_PLANNER_SETTINGS, [errand]);
  const injected = res.blocks.find((b) => b.id === 'custom-task-errand-1');
  assert.ok(injected, 'Timed errand should appear in daily schedule');
  assert.equal(injected.isCustomTask, true);
  assert.ok(injected.conflictsWith?.includes('ITI'), `Expected conflict with ITI, got ${injected.conflictsWith}`);
  assert.equal(res.hasOverlap, false, 'Base schedule overlap remains false');
});

test('buildBackwardExamPlan anchors strictly to 2027-01-21 exam date and orders chapters chronologically', () => {
  const plan = buildBackwardExamPlan(DEFAULT_PLANNER_SETTINGS, ISTQB_CTFL_CHAPTERS);
  const ctflMilestones = plan.filter((m) => m.phase === 'Foundation_Chapters');
  assert.equal(ctflMilestones.length, ISTQB_CTFL_CHAPTERS.length);

  const finalReview = plan.find((m) => m.phase === 'Final_Review');
  assert.ok(finalReview);
  assert.equal(finalReview.endDate, '2027-01-21');

  const postGenAi = plan.filter((m) => m.phase === 'Post_Exam_GenAI');
  assert.equal(postGenAi.length, 5);
  assert.ok(postGenAi[0].startDate > '2027-01-21');
});

test('buildSpacedRepetitionQueue supports custom intervals and advances ITI review state', () => {
  const tasks = createInitialPlannerTasks(DEFAULT_PLANNER_SETTINGS);
  const firstCourse = ITI_COMPLETED_COURSES[0];
  const queue = buildSpacedRepetitionQueue(
    '2026-12-16',
    tasks,
    [firstCourse],
    '2027-01-21',
    [2, 5, 10],
    [7, 30, 90],
    { [firstCourse.id]: { lastReviewedAt: '2026-12-15', step: 1 } },
  );
  const itiEntry = queue.find((q) => q.sourceId === firstCourse.id);
  assert.ok(itiEntry);
  assert.equal(itiEntry.intervalLabel, '1m Review');
  assert.equal(itiEntry.dueDate, '2027-01-14');
  assert.equal(itiEntry.isDueToday, false);
});

test('buildCalendarMonthGrid and getApproachingDeadlines identify exam day, due-soon, overdue, and done counts', () => {
  const tasks: PlannerTask[] = [
    {
      id: 't-overdue',
      titleEn: 'Overdue Task',
      titleAr: 'متأخر',
      category: 'ITI',
      status: 'todo',
      dueDate: '2026-12-14',
      estimatedMinutes: 30,
      isUrgent: true,
      isImportant: true,
      isFlexible: false,
    },
    {
      id: 't-soon',
      titleEn: 'Due Soon Errand',
      titleAr: 'مشوار قريب',
      category: 'Personal_Errand',
      status: 'todo',
      dueDate: '2026-12-17',
      estimatedMinutes: 60,
      isUrgent: false,
      isImportant: true,
      isFlexible: false,
    },
    {
      id: 't-done',
      titleEn: 'Done Task',
      titleAr: 'منجز',
      category: 'ISTQB_CTFL',
      status: 'done',
      dueDate: '2026-12-15',
      estimatedMinutes: 45,
      isUrgent: false,
      isImportant: true,
      isFlexible: false,
    },
  ];

  const stats = getApproachingDeadlines('2026-12-15', tasks, 3);
  assert.equal(stats.overdue.length, 1);
  assert.equal(stats.dueSoon.length, 1);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.upcomingCount, 2);

  const janCells = buildCalendarMonthGrid('2027-01', '2026-12-15', '2027-01-21', tasks, []);
  assert.equal(janCells.length, 42);
  const examCell = janCells.find((c) => c.dateIso === '2027-01-21');
  assert.ok(examCell);
  assert.equal(examCell.isExamDay, true);
});

test('Company parser preserves exact values and marks missing fields as غير متاح without fabrication', () => {
  assert.ok(INITIAL_VERIFIED_COMPANIES.length >= 3);
  const testingMatches = filterCompanies(INITIAL_VERIFIED_COMPANIES, '', 'testing');
  assert.equal(testingMatches.length, 1);
  assert.equal(testingMatches[0].company, 'OpenAI');

  const sampleCsv = [
    'Company,Valuation ($B),Date Joined,Country,City,Industry,Select Investors,Track,Requirements,Prep Steps',
    '"Acme QA","$5","","Egypt","Cairo","Enterprise Tech","","Testing (Automation)","Playwright + API",""',
  ].join('\n');

  const parsed = rowsToTargetCompanies(parseCsvMatrix(sampleCsv));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].company, 'Acme QA');
  assert.equal(parsed[0].dateJoined, 'غير متاح');
  assert.equal(parsed[0].investors, 'غير متاح');
  assert.equal(parsed[0].prepSteps, 'غير متاح');
  assert.equal(parsed[0].requirements, 'Playwright + API');
});
