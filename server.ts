import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
});

function getGeminiClients() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const decisionsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  return { ai, decisionsAi };
}

const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.csv': 'text/csv',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
};

function resolveSafeMime(filename: string, providedMime: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  if (providedMime && providedMime !== 'application/octet-stream') return providedMime;
  return 'application/pdf';
}

interface TriageTaskInput {
  id: string;
  titleEn: string;
  category: string;
  dueDate: string;
  estimatedMinutes: number;
  notes?: string;
}

interface CompanyFitInput {
  company: string;
  tracks: string;
  requirements: string;
  prepSteps: string;
  userProfileSummary: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'masar-qa-planner' });
  });

  // 1. Decisions API (gemini-decision-1) — zero generated output tokens
  app.post('/api/decide', async (req: Request, res: Response) => {
    try {
      const { decisionsAi } = getGeminiClients();
      const body = req.body as {
        mode?: 'triage_tasks' | 'company_fit';
        tasks?: TriageTaskInput[];
        companyFit?: CompanyFitInput;
        examDate?: string;
        referenceDate?: string;
      };

      if (body.mode === 'triage_tasks') {
        const tasks = Array.isArray(body.tasks) ? body.tasks.slice(0, 15) : [];
        if (tasks.length === 0) {
          res.status(400).json({ error: 'No tasks provided for calibrated triage.' });
          return;
        }

        const results = await Promise.all(
          tasks.map(async (task) => {
            const input = [
              `Today: ${body.referenceDate || '2026-12-15'}`,
              `ISTQB Retake Exam Date: ${body.examDate || '2027-01-21'}`,
              `Trainee Profile: ITI AI-Driven Software Testing & QA trainee (Sun-Thu 09:00-16:00, Sat 12:00-19:00, Peak focus at NIGHT, 5x daily prayers, Mom quality time 1h/day).`,
              `Priority Order: 1) ITI 2) ISTQB Retake 3) Mom Time 4) Religious Study 5) English Speaking 6) Freelance/test.io 7) AI Podcasts.`,
              `Task Title: ${task.titleEn}`,
              `Category: ${task.category}`,
              `Due Date: ${task.dueDate}`,
              `Estimated Duration: ${task.estimatedMinutes} minutes`,
              task.notes ? `Notes: ${task.notes}` : '',
            ]
              .filter(Boolean)
              .join('\n');

            const decision = await decisionsAi.decisions.create({
              model: 'gemini-decision-1',
              input,
              questions: {
                priority_rubric: {
                  type: 'score',
                  instructions:
                    'How high priority is this task right now given the trainee profile, upcoming ISTQB retake deadline, and priority ranking?',
                  criteria: [
                    'Low / Deferrable: can wait for an open Friday block or later sprint.',
                    'Standard Routine: steady weekly progress, schedule in normal buffer.',
                    'High Priority: directly advances ISTQB retake or active ITI track this week.',
                    'Critical Focus: urgent deadline or top-ranked obligation requiring Night Peak or immediate slot.',
                  ],
                },
                kanban_action: {
                  type: 'choice',
                  instructions: 'Which scheduling slot suits this task best?',
                  criteria: {
                    night_peak: 'Deep study or exam prep suited for Night Peak focus.',
                    iti_or_day: 'Core ITI work, flexible daytime block, or commute dual-purpose.',
                    friday_open: 'Longer hands-on lab, outing, or deep mock exam best placed on Friday.',
                    defer_backlog: 'Low urgency right now; keep in backlog until current sprint clears.',
                  },
                },
              },
            });

            const rubric = decision.answers?.priority_rubric;
            const slot = decision.answers?.kanban_action;
            return {
              taskId: task.id,
              priorityScore: rubric?.type === 'score' ? Number(rubric.score.toFixed(2)) : 0,
              priorityConfidence: rubric?.type === 'score' ? Number(rubric.confidence.toFixed(2)) : 0,
              recommendedSlot: slot?.type === 'choice' ? slot.choice : 'iti_or_day',
              slotConfidence: slot?.type === 'choice' ? Number(slot.confidence.toFixed(2)) : 0,
            };
          }),
        );

        res.json({ mode: 'triage_tasks', results });
        return;
      }

      if (body.mode === 'company_fit' && body.companyFit) {
        const cf = body.companyFit;
        const input = [
          `Candidate Profile: ${cf.userProfileSummary}`,
          `Target Company: ${cf.company}`,
          `Company Tracks: ${cf.tracks}`,
          `Company Requirements: ${cf.requirements}`,
          `Interview / Prep Steps: ${cf.prepSteps}`,
        ].join('\n');

        const decision = await decisionsAi.decisions.create({
          model: 'gemini-decision-1',
          input,
          questions: {
            qa_track_match: {
              type: 'noul',
              instructions:
                'Does this company target Software Testing / QA / Verification / AI Evaluation skills aligned with an AI-Driven Testing & Python trainee?',
              criteria: {
                true_description: 'Company hires for Testing/QA/Verification or Python/AI evaluation aligned with trainee skills.',
                false_description: 'Primarily unrelated hardware/domain specialization with no clear QA/Python path listed.',
              },
            },
            readiness_rubric: {
              type: 'score',
              instructions:
                'Rate the trainee current readiness for this company given their Python backend background, active ITI AI-Testing scholarship, and current skill ratings.',
              criteria: [
                'Early Stage (0): major missing core requirements; needs 4+ months of targeted ITI modules.',
                'Developing (1): partial overlap; requires finishing core automation/DSA and ISTQB.',
                'Competitive Soon (2): strong core alignment; ready after completing active ITI QA/AI modules and mock drills.',
                'Interview Ready (3): high skill match across core listed requirements today.',
              ],
            },
            recommended_prep_focus: {
              type: 'choice',
              instructions: 'What is the single highest-leverage next preparation step for this company?',
              criteria: {
                algorithms_coding: 'Practice Python/DSA/Live Coding and CodeSignal/OA problem sets.',
                qa_automation_testing: 'Build Playwright/API/Test Coverage artifacts and ISTQB mastery.',
                ai_eval_llm: 'Focus on LLM evaluation, RAG testing, and AI safety/prompt benchmarks.',
                system_design_db: 'Strengthen System Design, SQL, and scalable architecture.',
              },
            },
          },
        });

        const matchAns = decision.answers?.qa_track_match;
        const readyAns = decision.answers?.readiness_rubric;
        const focusAns = decision.answers?.recommended_prep_focus;

        res.json({
          mode: 'company_fit',
          company: cf.company,
          qaTrackMatchProbability: matchAns?.type === 'noul' ? Number(matchAns.noul.toFixed(2)) : null,
          qaTrackConfidence: matchAns?.type === 'noul' ? Number(matchAns.confidence.toFixed(2)) : null,
          readinessScore: readyAns?.type === 'score' ? Number(readyAns.score.toFixed(2)) : null,
          readinessConfidence: readyAns?.type === 'score' ? Number(readyAns.confidence.toFixed(2)) : null,
          recommendedFocus: focusAns?.type === 'choice' ? focusAns.choice : null,
          focusConfidence: focusAns?.type === 'choice' ? Number(focusAns.confidence.toFixed(2)) : null,
        });
        return;
      }

      res.status(400).json({ error: 'Invalid mode or missing payload for /api/decide.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Decisions API request failed.';
      res.status(500).json({ error: message });
    }
  });

  // 2. Document & File Analysis (gemini-4-hydrogen)
  app.post('/api/analyze-file', upload.single('file'), async (req: Request, res: Response) => {
    try {
      const { ai } = getGeminiClients();
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please upload a PDF, DOCX, XLSX, PPTX, or CSV file.' });
        return;
      }

      const mode = String((req.body as Record<string, unknown>)?.mode || 'summary');
      const question = String((req.body as Record<string, unknown>)?.question || '').trim();
      const mimeType = resolveSafeMime(file.originalname, file.mimetype);
      const base64Data = file.buffer.toString('base64');

      if (mode === 'extract_tasks') {
        const prompt = [
          'Analyze the attached study document, ITI lab sheet, syllabus, or spreadsheet.',
          'Extract concrete, actionable study tasks, labs, assignments, or revision milestones.',
          'Keep durations realistic (20 to 120 minutes per task) and align titles cleanly in English and Arabic.',
        ].join('\n');

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            {
              inlineData: {
                data: base64Data,
                mimeType,
              },
            },
            { text: prompt },
          ],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                documentTitle: { type: Type.STRING },
                summary: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      titleEn: { type: Type.STRING },
                      titleAr: { type: Type.STRING },
                      category: {
                        type: Type.STRING,
                        description:
                          'One of: ITI, ISTQB_CTFL, ISTQB_CT_GENAI, Religious_Study, English_Speaking, Freelance_TestIO',
                      },
                      estimatedMinutes: { type: Type.NUMBER },
                      notes: { type: Type.STRING },
                    },
                    required: ['titleEn', 'titleAr', 'category', 'estimatedMinutes'],
                  },
                },
              },
              required: ['documentTitle', 'summary', 'tasks'],
            },
          },
        });

        const rawText = response.text || '{}';
        const parsed = JSON.parse(rawText) as Record<string, unknown>;
        res.json({ mode: 'extract_tasks', filename: file.originalname, ...parsed });
        return;
      }

      const prompt =
        mode === 'qa' && question
          ? `Answer the following question strictly grounded in the attached document. Reply clearly (bilingual EN/AR if helpful), citing sections/topics directly from the file.\n\nQuestion: ${question}`
          : 'Provide a crisp, structured executive summary of this document (key chapters/topics, deliverables, deadlines, and practical study/action points) in clean Arabic and English.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
          { text: prompt },
        ],
      });

      res.json({
        mode,
        filename: file.originalname,
        answer: response.text || '',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Document analysis failed.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Masar QA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
