import { useState, type ChangeEvent } from 'react';
import { Search, Sparkles, Upload, AlertCircle } from 'lucide-react';
import {
  parseCsvMatrix,
  rowsToTargetCompanies,
  type TargetCompany,
} from '../data/companies.ts';
import { filterCompanies, type SkillGapItem } from '../utils/plannerEngine.ts';

interface CompaniesExplorerProps {
  companies: TargetCompany[];
  onReplaceCompanies: (next: TargetCompany[], sourceLabel: string) => void;
  companiesSourceLabel: string;
  skillsMatrix: SkillGapItem[];
  onUpdateSkillLevel: (skillId: string, level: number) => void;
  onGoToDriveSync: () => void;
}

interface CompanyFitDecision {
  company: string;
  qaTrackMatchProbability: number | null;
  qaTrackConfidence: number | null;
  readinessScore: number | null;
  readinessConfidence: number | null;
  recommendedFocus: string | null;
  focusConfidence: number | null;
}

const FOCUS_LABELS: Record<string, string> = {
  algorithms_coding: 'Practice Python/DSA & Live Coding',
  qa_automation_testing: 'Build Playwright / API & Test Coverage Portfolio',
  ai_eval_llm: 'Deepen LLM Evaluation, RAG Testing & Prompts',
  system_design_db: 'Strengthen System Design & SQL Database Testing',
};

export function CompaniesExplorer({
  companies,
  onReplaceCompanies,
  companiesSourceLabel,
  skillsMatrix,
  onUpdateSkillLevel,
  onGoToDriveSync,
}: CompaniesExplorerProps) {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'testing' | 'software'>('all');
  const [selectedId, setSelectedId] = useState<number>(companies[0]?.id || 1);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [fitError, setFitError] = useState<string | null>(null);
  const [fitResults, setFitResults] = useState<Record<string, CompanyFitDecision>>({});
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);

  const filtered = filterCompanies(companies, query, trackFilter);
  const selectedCompany =
    filtered.find((c) => c.id === selectedId) || filtered[0] || companies[0];

  const handleCsvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = rowsToTargetCompanies(parseCsvMatrix(text));
      if (parsed.length === 0) {
        setCsvFeedback('No valid company rows found in that CSV file.');
        return;
      }
      onReplaceCompanies(parsed, file.name);
      setSelectedId(parsed[0].id);
      setCsvFeedback(`Loaded ${parsed.length} companies from ${file.name} (missing cells preserved as غير متاح).`);
    } catch (err) {
      setCsvFeedback(err instanceof Error ? err.message : 'Failed to parse CSV file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleEvaluateFit = async (company: TargetCompany) => {
    setIsEvaluating(true);
    setFitError(null);
    try {
      const skillsSummary = skillsMatrix
        .map((s) => `${s.skillEn}: ${s.currentLevel}/${s.targetLevel}`)
        .join('; ');
      const userProfileSummary = `Backend Python Software Engineer, active ITI trainee in AI-Driven Software Testing & QA (1,362h), preparing ISTQB CTFL retake & CT-GenAI. Current readiness: ${skillsSummary}`;

      const res = await fetch('/api/decide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'company_fit',
          companyFit: {
            company: company.company,
            tracks: company.tracks,
            requirements: company.requirements,
            prepSteps: company.prepSteps,
            userProfileSummary,
          },
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'AI Company Fit requires the live server backend and is not available on static hosting (GitHub Pages).',
        );
      }

      const data = (await res.json()) as CompanyFitDecision & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setFitResults((prev) => ({ ...prev, [company.company]: data }));
    } catch (err) {
      setFitError(err instanceof Error ? err.message : 'Failed to evaluate company fit.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const selectedFit = selectedCompany ? fitResults[selectedCompany.company] : undefined;

  return (
    <div className="space-y-6">
      {/* Header & Import Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827] tracking-tight">
            Target Companies &amp; Skills Gap
            <span className="font-arabic text-base font-medium text-[#4B5563] ml-2">
              الشركات المستهدفة وفجوة المهارات
            </span>
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Source: <span className="font-medium text-[#111827]">{companiesSourceLabel}</span> (
            <span className="font-mono-num">{companies.length}</span> rows · missing fields shown literally as{' '}
            <span className="font-arabic">«غير متاح»</span>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E8F0] bg-white text-[#374151] hover:bg-[#F8F9FA] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={onGoToDriveSync}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#1E3A5F] text-white hover:bg-[#162D4A] cursor-pointer"
          >
            Load Full Sheet from Google Drive
          </button>
        </div>
      </div>

      {csvFeedback && (
        <div className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] rounded-md px-4 py-2.5 text-xs">
          {csvFeedback}
        </div>
      )}

      {/* Search + Track Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, track, industry, or requirement..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-md bg-white text-[#111827] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${companies.length})` },
              { id: 'testing', label: 'Testing / QA' },
              { id: 'software', label: 'Software Eng' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTrackFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                trackFilter === f.id
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-[#374151] border-[#E2E8F0] hover:bg-[#F8F9FA]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <section className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg max-h-[540px] overflow-y-auto divide-y divide-[#E2E8F0]">
          {filtered.length === 0 ? (
            <p className="p-6 text-xs text-[#6B7280] text-center">No matching companies.</p>
          ) : (
            filtered.map((c) => {
              const isSelected = selectedCompany?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F1F5F9]' : 'hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#111827]">{c.company}</p>
                    <span className="font-mono-num text-xs text-[#4B5563]">
                      {c.valuation === 'غير متاح' ? 'غير متاح' : `${c.valuation}B`}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {c.country} · {c.industry}
                  </p>
                  <p className="text-xs text-[#1E3A5F] mt-1 line-clamp-1">
                    {c.tracks.replace(/\n/g, ' · ')}
                  </p>
                </button>
              );
            })
          )}
        </section>

        {/* Right Detail Pane */}
        <section className="lg:col-span-7 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg p-5 space-y-5">
          {selectedCompany ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">
                    {selectedCompany.company}
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {selectedCompany.city}, {selectedCompany.country} · {selectedCompany.industry} ·
                    Joined <span className="font-mono-num">{selectedCompany.dateJoined}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleEvaluateFit(selectedCompany)}
                  disabled={isEvaluating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#0F766E] text-white hover:bg-[#0D5F59] disabled:opacity-60 shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isEvaluating ? 'Evaluating...' : 'Evaluate Fit (AI)'}</span>
                </button>
              </div>

              {fitError && (
                <div
                  role="alert"
                  className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md px-3.5 py-2.5 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fitError}</span>
                </div>
              )}

              {selectedFit && (
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6B7280]">
                      QA / Python Match
                    </p>
                    <p className="font-mono-num text-base font-semibold text-[#111827] mt-1">
                      {selectedFit.qaTrackMatchProbability !== null
                        ? `${Math.round(selectedFit.qaTrackMatchProbability * 100)}%`
                        : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6B7280]">
                      Readiness Rubric
                    </p>
                    <p className="font-mono-num text-base font-semibold text-[#111827] mt-1">
                      {selectedFit.readinessScore !== null
                        ? `${selectedFit.readinessScore.toFixed(1)} / 3.0`
                        : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6B7280]">
                      Top Prep Focus
                    </p>
                    <p className="text-xs font-medium text-[#1E3A5F] mt-1">
                      {(selectedFit.recommendedFocus &&
                        FOCUS_LABELS[selectedFit.recommendedFocus]) ||
                        selectedFit.recommendedFocus ||
                        '—'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-medium text-[#6B7280]">Target Tracks · المسار</p>
                  <p className="text-sm text-[#111827] mt-1 whitespace-pre-line">
                    {selectedCompany.tracks}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#6B7280]">Investors · المستثمرون</p>
                  <p className="text-sm text-[#111827] mt-1">{selectedCompany.investors}</p>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#E2E8F0]" dir="rtl">
                <div className="font-arabic">
                  <h3 className="text-xs font-semibold text-[#1E3A5F]">المتطلبات (Requirements)</h3>
                  <p className="text-sm text-[#111827] mt-1.5 whitespace-pre-line leading-relaxed">
                    {selectedCompany.requirements}
                  </p>
                </div>

                <div className="font-arabic pt-3 border-t border-[#E2E8F0]">
                  <h3 className="text-xs font-semibold text-[#1E3A5F]">
                    خطوات التجهيز والمقابلات (Prep Steps)
                  </h3>
                  <p className="text-sm text-[#111827] mt-1.5 whitespace-pre-line leading-relaxed">
                    {selectedCompany.prepSteps}
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </section>
      </div>

      {/* Editable 0-5 Skills Gap Matrix Linked to ITI Courses */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg">
        <div className="px-5 py-4 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-semibold text-[#111827]">
            Skills Gap Matrix (0–5 Readiness) Linked to ITI Courses
          </h2>
          <p dir="rtl" className="font-arabic text-xs text-[#6B7280] mt-0.5 text-left">
            تقييم الجاهزية الحالي (0 إلى 5) مقابل متطلبات الشركات وكورسات ITI المرتبطة بكل مهارة
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {skillsMatrix.map((skill) => {
            const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
            return (
              <div
                key={skill.id}
                className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-[#111827]">{skill.skillEn}</p>
                  <p dir="rtl" className="font-arabic text-xs text-[#6B7280] text-left">
                    {skill.skillAr}
                  </p>
                  <p className="text-xs text-[#1E3A5F]">
                    ITI Link: {skill.linkedItiCourse} · Target: {skill.demandTag}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateSkillLevel(skill.id, lvl)}
                        className={`w-7 h-7 font-mono-num text-xs rounded border cursor-pointer ${
                          skill.currentLevel === lvl
                            ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] font-semibold'
                            : 'bg-white text-[#4B5563] border-[#E2E8F0] hover:bg-[#F8F9FA]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

                  <span className="font-mono-num text-xs text-[#4B5563] w-20 text-right">
                    {gap === 0 ? 'Ready' : `Gap -${gap}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
