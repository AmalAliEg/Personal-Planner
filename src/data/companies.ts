export interface TargetCompany {
  id: number;
  company: string;
  valuation: string;
  dateJoined: string;
  country: string;
  city: string;
  industry: string;
  investors: string;
  tracks: string;
  requirements: string;
  prepSteps: string;
}

// Verified rows preserved from Unicorn_Companies_Updated_1_to_109 CSV.
// Additional rows can be synced directly from the user's Google Drive sheet ("Unicorn_Companies_Updated_1_to_109")
// or imported from CSV without inventing any missing fields.
export const INITIAL_VERIFIED_COMPANIES: TargetCompany[] = [
  {
    id: 1,
    company: 'Anthropic',
    valuation: '$965',
    dateJoined: '02/03/2023',
    country: 'United States',
    city: 'San Francisco',
    industry: 'Enterprise Tech',
    investors: 'Google',
    tracks: 'Software Engineering',
    requirements:
      'إتقان لغة Python (أساسية في التقييم)\nبناء أنظمة برمجية موجهة للكائنات (OOP) ومعالجة الحالات الحدية (Edge cases)\nمساهمات مفتوحة المصدر أو أبحاث مستقلة.',
    prepSteps:
      'تجهيز CV يبرز المشاريع المفتوحة المصدر \n اجتياز اختبار CodeSignal (90 دقيقة من 4 مستويات برمجية واقعية)\nمكالمة Recruiter \nمقابلة Hiring Manager \n4-5 جولات تقنية عبر Google Meet.',
  },
  {
    id: 2,
    company: 'OpenAI',
    valuation: '$840',
    dateJoined: '7/22/2019',
    country: 'United States',
    city: 'San Francisco',
    industry: 'Enterprise Tech',
    investors: 'Khosla Ventures,  Thrive Capital,  Sequoia Capital',
    tracks: 'Software Engineering\n Testing (Test Coverage)',
    requirements:
      'كتابة كود عالي الجودة والأداء\nتغطية اختبارات شاملة (Good Test Coverage)\nفهم أبحاث ومنشورات OpenAI\nسرعة التعلم والتكيف مع المجالات الجديدة.',
    prepSteps:
      'التقديم عبر الموقع الرسمي بالـ CV\nمكالمة تعريفية\nتقييم مهاري (Pair coding أو Take-home project)\nمقابلات نهائية (4-6 ساعات مع 4-6 أشخاص)\nمراجع مهنية (References).',
  },
  {
    id: 3,
    company: 'ByteDance',
    valuation: '$480',
    dateJoined: '04/07/2017',
    country: 'China',
    city: 'Beijing',
    industry: 'Media & Entertainment',
    investors: 'Sequoia Capital China,  SIG Asia Investments,  Sina Weibo,  SoftBank Group',
    tracks: 'Software Engineering',
    requirements:
      'إتقان هياكل البيانات والخوارزميات (DSA)\nتصميم الأنظمة (System Design)\nأساسيات أنظمة التشغيل والشبكات\nالقدرة على تحسين تعقيد الوقت والذاكرة.',
    prepSteps:
      'التقديم بالـ CV \nمكالمة Recruiter \nاختبار أونلاين (OA) \nجولتان Live Coding \nجولة System Design \nمقابلة Hiring Manager \nجولة HR وByteStyle (تستغرق 4-6 أسابيع).',
  },
];

function cleanCell(raw: string | undefined): string {
  const val = (raw ?? '').trim();
  return val.length > 0 ? val : 'غير متاح';
}

export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (csvText[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function rowsToTargetCompanies(matrix: string[][]): TargetCompany[] {
  if (matrix.length < 2) return [];
  const header = matrix[0].map((h) => h.trim().toLowerCase());

  const findCol = (candidates: string[], fallbackIndex: number): number => {
    const idx = header.findIndex((h) => candidates.some((c) => h.includes(c)));
    return idx >= 0 ? idx : fallbackIndex;
  };

  const cIdx = findCol(['company'], 0);
  const vIdx = findCol(['valuation'], 1);
  const dIdx = findCol(['date joined', 'joined'], 2);
  const coIdx = findCol(['country'], 3);
  const ciIdx = findCol(['city'], 4);
  const iIdx = findCol(['industry'], 5);
  const invIdx = findCol(['investor'], 6);
  const trIdx = findCol(['track', 'المسار'], 7);
  const reqIdx = findCol(['requirement', 'متطلب'], 8);
  const prepIdx = findCol(['prep', 'تجهيز', 'خطوات'], 9);

  const out: TargetCompany[] = [];
  for (let r = 1; r < matrix.length; r += 1) {
    const cells = matrix[r];
    if (!cells || cells.every((c) => !c.trim())) continue;
    const companyName = (cells[cIdx] ?? '').trim();
    if (!companyName) continue;
    out.push({
      id: out.length + 1,
      company: companyName,
      valuation: cleanCell(cells[vIdx]),
      dateJoined: cleanCell(cells[dIdx]),
      country: cleanCell(cells[coIdx]),
      city: cleanCell(cells[ciIdx]),
      industry: cleanCell(cells[iIdx]),
      investors: cleanCell(cells[invIdx]),
      tracks: cleanCell(cells[trIdx]),
      requirements: cleanCell(cells[reqIdx]),
      prepSteps: cleanCell(cells[prepIdx]),
    });
  }
  return out;
}
