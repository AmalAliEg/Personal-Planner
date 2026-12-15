import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  FileText,
  Sparkles,
  Plus,
  AlertCircle,
  Search,
  RefreshCw,
  LogOut,
  UploadCloud,
} from 'lucide-react';
import {
  appendRowsToSheet,
  createPlannerSpreadsheet,
  fetchDriveCsvText,
  getSpreadsheetMetadata,
  readSheetValues,
  searchDriveSpreadsheets,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
  type DriveSpreadsheetItem,
  type SpreadsheetMetadata,
} from '../utils/workspaceAuth.ts';
import {
  parseCsvMatrix,
  rowsToTargetCompanies,
  type TargetCompany,
} from '../data/companies.ts';
import type { TrackCategory } from '../data/syllabi.ts';
import type { PlannerTask } from '../utils/plannerEngine.ts';

interface DocsAndSheetsPanelProps {
  user: User | null;
  isCheckingAuth: boolean;
  tasks: PlannerTask[];
  onAddExtractedTask: (task: PlannerTask) => void;
  onReplaceCompanies: (next: TargetCompany[], sourceLabel: string) => void;
}

interface ExtractedTaskItem {
  titleEn: string;
  titleAr: string;
  category: TrackCategory;
  estimatedMinutes: number;
  notes?: string;
}

export function DocsAndSheetsPanel({
  user,
  isCheckingAuth,
  tasks,
  onAddExtractedTask,
  onReplaceCompanies,
}: DocsAndSheetsPanelProps) {
  // Document Analyzer state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzeMode, setAnalyzeMode] = useState<'summary' | 'extract_tasks' | 'qa'>('summary');
  const [question, setQuestion] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  const [extractedTasks, setExtractedTasks] = useState<ExtractedTaskItem[]>([]);
  const [addedTaskKeys, setAddedTaskKeys] = useState<Record<string, boolean>>({});

  // Google Drive & Sheets state
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [driveQuery, setDriveQuery] = useState('Unicorn_Companies_Updated_1_to_109');
  const [driveFiles, setDriveFiles] = useState<DriveSpreadsheetItem[]>([]);
  const [isSearchingDrive, setIsSearchingDrive] = useState(false);
  const [sheetMeta, setSheetMeta] = useState<SpreadsheetMetadata | null>(null);
  const [selectedTab, setSelectedTab] = useState<string>('');
  const [sheetRows, setSheetRows] = useState<string[][]>([]);
  const [workspaceStatus, setWorkspaceStatus] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  // Explicit Confirmation Modal before mutating Sheets
  const [confirmAction, setConfirmAction] = useState<'create_new' | 'append_existing' | null>(null);
  const [isWritingSheet, setIsWritingSheet] = useState(false);

  const handleAnalyzeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setAnalyzeError('Choose a PDF, DOCX, XLSX, PPTX, or CSV file first.');
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);
    setAnalysisText(null);
    setExtractedTasks([]);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('mode', analyzeMode);
      if (analyzeMode === 'qa' && question.trim()) {
        formData.append('question', question.trim());
      }

      const res = await fetch('/api/analyze-file', {
        method: 'POST',
        body: formData,
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'AI Document Analyzer requires the live server backend and is not available on static hosting (GitHub Pages).',
        );
      }

      const data = (await res.json()) as {
        error?: string;
        answer?: string;
        summary?: string;
        tasks?: ExtractedTaskItem[];
      };

      if (!res.ok) {
        throw new Error(data.error || `Document analysis failed (${res.status})`);
      }

      if (analyzeMode === 'extract_tasks') {
        setAnalysisText(data.summary || null);
        setExtractedTasks(data.tasks || []);
      } else {
        setAnalysisText(data.answer || 'No response returned.');
      }
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddSingleExtracted = (item: ExtractedTaskItem, idx: number) => {
    const newTask: PlannerTask = {
      id: `task-doc-${Date.now()}-${idx}`,
      titleEn: item.titleEn,
      titleAr: item.titleAr || item.titleEn,
      category: item.category || 'ITI',
      status: 'todo',
      dueDate: '2026-12-16',
      estimatedMinutes: Math.max(15, Number(item.estimatedMinutes) || 45),
      isUrgent: false,
      isImportant: true,
      isFlexible: true,
      notes: item.notes,
      reviewStep: 0,
    };
    onAddExtractedTask(newTask);
    setAddedTaskKeys((prev) => ({ ...prev, [`${idx}-${item.titleEn}`]: true }));
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogleWorkspace();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSearchDrive = async () => {
    setIsSearchingDrive(true);
    setWorkspaceError(null);
    setWorkspaceStatus(null);
    try {
      const files = await searchDriveSpreadsheets(driveQuery);
      setDriveFiles(files);
      if (files.length === 0) {
        setWorkspaceStatus('No matching spreadsheets or CSV files found in Drive.');
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Drive search failed.');
    } finally {
      setIsSearchingDrive(false);
    }
  };

  const handleInspectFile = async (file: DriveSpreadsheetItem) => {
    setWorkspaceError(null);
    setWorkspaceStatus(null);
    try {
      if (file.mimeType === 'text/csv') {
        const csvText = await fetchDriveCsvText(file.id);
        const matrix = parseCsvMatrix(csvText);
        setSheetRows(matrix.slice(0, 30));
        setSheetMeta(null);
        const parsedCompanies = rowsToTargetCompanies(matrix);
        if (parsedCompanies.length > 0) {
          onReplaceCompanies(parsedCompanies, `Drive CSV: ${file.name}`);
          setWorkspaceStatus(
            `Imported ${parsedCompanies.length} companies from ${file.name} into Companies Explorer.`,
          );
        }
        return;
      }

      const meta = await getSpreadsheetMetadata(file.id);
      setSheetMeta(meta);
      const firstTab = meta.sheetTabs[0] || '';
      setSelectedTab(firstTab);
      if (firstTab) {
        const values = await readSheetValues(meta.spreadsheetId, firstTab);
        setSheetRows(values);
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Failed to inspect Drive file.');
    }
  };

  const handleLoadTabRows = async (tabName: string) => {
    if (!sheetMeta) return;
    setSelectedTab(tabName);
    setWorkspaceError(null);
    try {
      const values = await readSheetValues(sheetMeta.spreadsheetId, tabName);
      setSheetRows(values);
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Failed to load sheet tab.');
    }
  };

  const handleImportSheetIntoCompanies = () => {
    const parsed = rowsToTargetCompanies(sheetRows);
    if (parsed.length === 0) {
      setWorkspaceError('Current sheet tab does not match company columns.');
      return;
    }
    onReplaceCompanies(parsed, `Google Sheet: ${sheetMeta?.title || 'Sheet'} (${selectedTab})`);
    setWorkspaceStatus(`Synced ${parsed.length} companies into Companies Explorer.`);
  };

  const buildPlannerExportRows = (): (string | number)[][] => [
    ['Task ID', 'Title (EN)', 'Title (AR)', 'Track', 'Status', 'Due Date', 'Est. Minutes', 'Flexible'],
    ...tasks.map((t) => [
      t.id,
      t.titleEn,
      t.titleAr,
      t.category,
      t.status,
      t.dueDate,
      t.estimatedMinutes,
      t.isFlexible ? 'Yes' : 'No',
    ]),
  ];

  const handleExecuteConfirmedSheetWrite = async () => {
    setIsWritingSheet(true);
    setWorkspaceError(null);
    try {
      const rows = buildPlannerExportRows();
      if (confirmAction === 'create_new') {
        const created = await createPlannerSpreadsheet(
          'Masar QA — Study & Career Planner',
          'Tasks',
          rows,
        );
        setWorkspaceStatus(`Created Google Sheet (${created.spreadsheetId}) with ${tasks.length} tasks.`);
      } else if (confirmAction === 'append_existing' && sheetMeta && selectedTab) {
        const res = await appendRowsToSheet(sheetMeta.spreadsheetId, selectedTab, rows.slice(1));
        setWorkspaceStatus(`Appended ${res.updatedRows} task rows to "${selectedTab}".`);
      }
      setConfirmAction(null);
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Google Sheets write failed.');
    } finally {
      setIsWritingSheet(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
          Document Analyzer &amp; Google Sheets Sync
          <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
            تحليل الملفات ومزامنة جوجل شيت
          </span>
        </h1>
        <p dir="rtl" className="font-arabic text-xs text-[#4B5563] mt-1.5 text-left leading-relaxed">
          الصفحة دي مقسومة لجزئين: (1) على الشمال، بترفعي أي ملف دراسة (PDF أو Word أو Excel أو PowerPoint) والذكاء الاصطناعي يلخصه أو يطلعلك منه مهام جاهزة تضيفيها للـ Kanban والتقويم. (2) على اليمين، بتربطي حساب جوجل عشان تقرأي شيت الشركات Unicorn_Companies من Drive أو تصدّري مهامك الحالية لـ Google Sheet حقيقي.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Gemini 4 Hydrogen Document Analyzer */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-sm font-semibold text-[#111827]">
              1. Study File &amp; Syllabus Analyzer · محلل ملفات الدراسة
            </h2>
            <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
              ارفعي ملف PDF / Word / Excel / PowerPoint (حتى 25 MB) للتلخيص أو استخراج مهام للـ Planner أو سؤال محدد جوه الملف.
            </p>
          </div>

          <form onSubmit={handleAnalyzeSubmit} className="space-y-4">
            <label className="block border border-dashed border-[#CBD5E1] rounded-md p-4 text-center hover:bg-[#F8F9FA] cursor-pointer">
              <UploadCloud className="w-5 h-5 text-[#1E3A5F] mx-auto mb-1.5" />
              <p className="text-xs font-medium text-[#111827]">
                {selectedFile ? selectedFile.name : 'Choose a file to analyze'}
              </p>
              <p className="text-[11px] text-[#6B7280] mt-0.5">
                PDF, DOCX, XLSX, PPTX, CSV
              </p>
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.pptx,.csv,.txt"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'summary', label: 'Summarize File' },
                  { id: 'extract_tasks', label: 'Extract Tasks to Planner' },
                  { id: 'qa', label: 'Grounded Q&A' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAnalyzeMode(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                    analyzeMode === m.id
                      ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                      : 'bg-white text-[#374151] border-[#E2E8F0]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {analyzeMode === 'qa' && (
              <div>
                <label htmlFor="doc-qa-input" className="block text-xs font-medium text-[#374151] mb-1">
                  Question about this document
                </label>
                <input
                  id="doc-qa-input"
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g., What are all hands-on objectives in Chapter 2?"
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#0F766E] text-white hover:bg-[#0D5F59] disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAnalyzing ? 'Analyzing Document...' : 'Analyze with AI'}</span>
            </button>
          </form>

          {analyzeError && (
            <div
              role="alert"
              className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md px-3.5 py-2.5 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{analyzeError}</span>
            </div>
          )}

          {analysisText && (
            <div className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-md p-4 text-xs text-[#111827] whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
              {analysisText}
            </div>
          )}

          {extractedTasks.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#111827]">
                Extracted Tasks ({extractedTasks.length})
              </p>
              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
                {extractedTasks.map((t, idx) => {
                  const key = `${idx}-${t.titleEn}`;
                  const added = Boolean(addedTaskKeys[key]);
                  return (
                    <div key={key} className="p-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#111827]">{t.titleEn}</p>
                        <p className="font-arabic text-[11px] text-[#6B7280]">{t.titleAr}</p>
                        <p className="text-[11px] text-[#4B5563] mt-0.5">
                          {t.category} · <span className="font-mono-num">{t.estimatedMinutes}m</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => handleAddSingleExtracted(t, idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-[#E2E8F0] bg-white text-[#1E3A5F] hover:bg-[#F1F5F9] disabled:opacity-50 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{added ? 'Added' : 'Add'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right: Google Sheets & Drive Workspace (Strictly gated behind auth) */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                2. Google Sheets &amp; Drive Sync · الربط مع جوجل شيت ودرايف
              </h2>
              <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
                تسجيل دخول جوجل لقراءة شيت Unicorn_Companies من Drive وتحديث جدول الشركات، أو تصدير مهامك لشيت جوجل حقيقي.
              </p>
            </div>
            {user && (
              <button
                type="button"
                onClick={() => signOutGoogleWorkspace()}
                className="inline-flex items-center gap-1 text-xs text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            )}
          </div>

          {isCheckingAuth ? (
            <div className="py-10 text-center text-xs text-[#6B7280]">
              Checking Google Workspace connection...
            </div>
          ) : !user ? (
            <div className="py-6 text-center space-y-4">
              <FileText className="w-8 h-8 text-[#1E3A5F] mx-auto" />
              <div className="max-w-sm mx-auto space-y-1">
                <p className="text-sm font-medium text-[#111827]">
                  Connect Google Sheets &amp; Drive
                </p>
                <p className="text-xs text-[#6B7280]">
                  Sign in with Google to inspect{' '}
                  <span className="font-mono-num">Unicorn_Companies_Updated_1_to_109</span> in your
                  Drive or export your study tasks to a Google Sheet.
                </p>
              </div>

              {authError && (
                <p className="text-xs text-[#991B1B]">{authError}</p>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isSigningIn ? 'Connecting...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#4B5563]">
                <span>Connected as {user.email}</span>
                <button
                  type="button"
                  onClick={() => setConfirmAction('create_new')}
                  className="px-3 py-1.5 rounded-md bg-[#1E3A5F] text-white font-medium hover:bg-[#162D4A] cursor-pointer"
                >
                  Export Tasks to New Sheet
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={driveQuery}
                  onChange={(e) => setDriveQuery(e.target.value)}
                  placeholder="Search Drive spreadsheets or CSV..."
                  className="flex-1 px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-md"
                />
                <button
                  type="button"
                  onClick={handleSearchDrive}
                  disabled={isSearchingDrive}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8F9FA] cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{isSearchingDrive ? 'Searching...' : 'Search Drive'}</span>
                </button>
              </div>

              {workspaceError && (
                <div
                  role="alert"
                  className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md px-3 py-2 text-xs"
                >
                  {workspaceError}
                </div>
              )}

              {workspaceStatus && (
                <div className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] rounded-md px-3 py-2 text-xs">
                  {workspaceStatus}
                </div>
              )}

              {driveFiles.length > 0 && (
                <div className="border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0] max-h-48 overflow-y-auto">
                  {driveFiles.map((f) => (
                    <div key={f.id} className="px-3 py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#111827]">{f.name}</p>
                        <p className="text-[11px] text-[#6B7280]">{f.mimeType.split('.').pop()}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleInspectFile(f)}
                        className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                      >
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {sheetMeta && (
                <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#111827]">{sheetMeta.title}</p>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedTab}
                        onChange={(e) => handleLoadTabRows(e.target.value)}
                        className="px-2 py-1 text-xs border border-[#E2E8F0] rounded"
                      >
                        {sheetMeta.sheetTabs.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleImportSheetIntoCompanies}
                        className="px-2.5 py-1 text-xs font-medium rounded border border-[#E2E8F0] hover:bg-[#F8F9FA] cursor-pointer"
                      >
                        Sync to Companies
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmAction('append_existing')}
                        className="px-2.5 py-1 text-xs font-medium rounded bg-[#0F766E] text-white hover:bg-[#0D5F59] cursor-pointer"
                      >
                        Append Tasks
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {sheetRows.length > 0 && (
                <div className="border border-[#E2E8F0] rounded-md overflow-x-auto max-h-56">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {sheetRows.slice(0, 12).map((row, rIdx) => (
                        <tr key={rIdx} className={rIdx === 0 ? 'bg-[#F8FAFC] font-semibold' : ''}>
                          {row.slice(0, 6).map((cell, cIdx) => (
                            <td key={cIdx} className="px-2.5 py-1.5 whitespace-nowrap max-w-[160px] truncate">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Explicit Confirmation Modal Before Writing to Google Sheets */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/35 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E2E8F0] rounded-lg max-w-md w-full p-5 space-y-4">
            <h3 className="text-base font-semibold text-[#111827]">
              Confirm Google Sheets Export
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              {confirmAction === 'create_new'
                ? `This will create a new Google Spreadsheet titled "Masar QA — Study & Career Planner" and write ${tasks.length} planner task rows.`
                : `This will append ${tasks.length} task rows into "${sheetMeta?.title}" (${selectedTab}).`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-1.5 text-xs font-medium border border-[#E2E8F0] rounded-md text-[#4B5563] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isWritingSheet}
                onClick={handleExecuteConfirmedSheetWrite}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#1E3A5F] text-white rounded-md hover:bg-[#162D4A] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isWritingSheet ? 'Writing...' : 'Confirm & Write'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
