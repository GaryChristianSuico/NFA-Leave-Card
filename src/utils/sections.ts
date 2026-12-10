import type { Employee, EmployeeSectionCode } from '../types/leave';
import { sortEmployeesAlphabetically } from './leaveCalculator';

export type AssignedSectionCode = Exclude<EmployeeSectionCode, ''>;

export interface SectionDefinition {
  code: AssignedSectionCode;
  name: string;
  description: string;
  surfaceBgClass: string;
  surfaceBorderClass: string;
  headerBgClass: string;
  codeTextClass: string;
  titleTextClass: string;
  activeTabClass: string;
  swatchHex: string;
}

export const NFA_SECTIONS: readonly SectionDefinition[] = [
  {
    code: 'AGS',
    name: 'Administrative & General Services',
    description: 'HR, records, general administration, and support operations.',
    surfaceBgClass: 'bg-sky-50/80',
    surfaceBorderClass: 'border-sky-200',
    headerBgClass: 'bg-sky-100/70',
    codeTextClass: 'text-sky-800',
    titleTextClass: 'text-sky-950',
    activeTabClass: 'bg-sky-100 text-sky-950 border-sky-300',
    swatchHex: '#E0F2FE',
  },
  {
    code: 'BSM',
    name: 'Buffer Stock Management',
    description: 'Palay & rice buffer stock procurement, warehousing, and distribution.',
    surfaceBgClass: 'bg-emerald-50/80',
    surfaceBorderClass: 'border-emerald-200',
    headerBgClass: 'bg-emerald-100/70',
    codeTextClass: 'text-emerald-800',
    titleTextClass: 'text-emerald-950',
    activeTabClass: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    swatchHex: '#D1FAE5',
  },
  {
    code: 'FIN',
    name: 'Finance',
    description: 'Budgeting, accounting, cash management, and disbursements.',
    surfaceBgClass: 'bg-amber-50/80',
    surfaceBorderClass: 'border-amber-200',
    headerBgClass: 'bg-amber-100/70',
    codeTextClass: 'text-amber-800',
    titleTextClass: 'text-amber-950',
    activeTabClass: 'bg-amber-100 text-amber-950 border-amber-300',
    swatchHex: '#FEF3C7',
  },
  {
    code: 'FM',
    name: 'Facility Management',
    description: 'Warehouses, mechanical dryers, mills, and branch facilities.',
    surfaceBgClass: 'bg-indigo-50/80',
    surfaceBorderClass: 'border-indigo-200',
    headerBgClass: 'bg-indigo-100/70',
    codeTextClass: 'text-indigo-800',
    titleTextClass: 'text-indigo-950',
    activeTabClass: 'bg-indigo-100 text-indigo-950 border-indigo-300',
    swatchHex: '#E0E7FF',
  },
  {
    code: 'OBM',
    name: 'Office of the Branch Manager',
    description: 'Executive direction, branch supervision, and coordination.',
    surfaceBgClass: 'bg-violet-50/80',
    surfaceBorderClass: 'border-violet-200',
    headerBgClass: 'bg-violet-100/70',
    codeTextClass: 'text-violet-800',
    titleTextClass: 'text-violet-950',
    activeTabClass: 'bg-violet-100 text-violet-950 border-violet-300',
    swatchHex: '#EDE9FE',
  },
  {
    code: 'QA',
    name: 'Quality Assurance',
    description: 'Grain classification, moisture testing, pest control, and quality standards.',
    surfaceBgClass: 'bg-rose-50/80',
    surfaceBorderClass: 'border-rose-200',
    headerBgClass: 'bg-rose-100/70',
    codeTextClass: 'text-rose-800',
    titleTextClass: 'text-rose-950',
    activeTabClass: 'bg-rose-100 text-rose-950 border-rose-300',
    swatchHex: '#FFE4E6',
  },
] as const;

export const UNASSIGNED_SECTION_THEME = {
  code: '' as const,
  name: 'Unassigned Section',
  description: 'Employees whose branch section has not been assigned yet.',
  surfaceBgClass: 'bg-slate-50/90',
  surfaceBorderClass: 'border-slate-200',
  headerBgClass: 'bg-slate-100/80',
  codeTextClass: 'text-slate-700',
  titleTextClass: 'text-slate-900',
  activeTabClass: 'bg-slate-200/80 text-slate-900 border-slate-300',
  swatchHex: '#F1F5F9',
};

export const VALID_SECTION_CODES: readonly EmployeeSectionCode[] = [
  '',
  'AGS',
  'BSM',
  'FIN',
  'FM',
  'OBM',
  'QA',
];

const SECTION_MAP = new Map<AssignedSectionCode, SectionDefinition>(
  NFA_SECTIONS.map((section) => [section.code, section]),
);

export function normalizeSectionCode(
  raw: string | null | undefined,
  fallbackOffice?: string | null,
): EmployeeSectionCode {
  const cleaned = (raw ?? '').trim().toUpperCase();
  if (
    cleaned === 'AGS' ||
    cleaned === 'BSM' ||
    cleaned === 'FIN' ||
    cleaned === 'FM' ||
    cleaned === 'OBM' ||
    cleaned === 'QA'
  ) {
    return cleaned;
  }

  if (fallbackOffice) {
    const officeUpper = fallbackOffice.trim().toUpperCase();
    for (const def of NFA_SECTIONS) {
      const tokenRegex = new RegExp(`\\b${def.code}\\b`, 'i');
      if (tokenRegex.test(officeUpper)) {
        return def.code;
      }
    }
    if (officeUpper.includes('ADMIN') && officeUpper.includes('SERVICE')) return 'AGS';
    if (officeUpper.includes('BUFFER STOCK')) return 'BSM';
    if (officeUpper.includes('FINANCE')) return 'FIN';
    if (officeUpper.includes('FACILITY')) return 'FM';
    if (officeUpper.includes('BRANCH MANAGER')) return 'OBM';
    if (officeUpper.includes('QUALITY ASSURANCE')) return 'QA';
  }

  return '';
}

export function resolveEmployeeSection(employee: Pick<Employee, 'section' | 'directorateOffice'>): EmployeeSectionCode {
  if (employee.section) {
    return normalizeSectionCode(employee.section);
  }
  return normalizeSectionCode('', employee.directorateOffice);
}

export function getSectionDefinition(code: EmployeeSectionCode | undefined) {
  if (code && SECTION_MAP.has(code)) {
    return SECTION_MAP.get(code)!;
  }
  return UNASSIGNED_SECTION_THEME;
}

export interface GroupedEmployeeSection {
  code: EmployeeSectionCode;
  name: string;
  description: string;
  surfaceBgClass: string;
  surfaceBorderClass: string;
  headerBgClass: string;
  codeTextClass: string;
  titleTextClass: string;
  employees: Employee[];
}

export function groupEmployeesBySection(
  employees: Employee[],
  options: { includeEmptyStandardSections?: boolean } = {},
): GroupedEmployeeSection[] {
  const buckets = new Map<EmployeeSectionCode, Employee[]>();
  for (const code of VALID_SECTION_CODES) {
    buckets.set(code, []);
  }

  for (const emp of employees) {
    const code = resolveEmployeeSection(emp);
    buckets.get(code)!.push(emp);
  }

  const orderedSections: GroupedEmployeeSection[] = [];

  for (const def of NFA_SECTIONS) {
    const list = sortEmployeesAlphabetically(buckets.get(def.code) ?? []);
    if (list.length > 0 || options.includeEmptyStandardSections) {
      orderedSections.push({
        code: def.code,
        name: def.name,
        description: def.description,
        surfaceBgClass: def.surfaceBgClass,
        surfaceBorderClass: def.surfaceBorderClass,
        headerBgClass: def.headerBgClass,
        codeTextClass: def.codeTextClass,
        titleTextClass: def.titleTextClass,
        employees: list,
      });
    }
  }

  const unassigned = sortEmployeesAlphabetically(buckets.get('') ?? []);
  if (unassigned.length > 0) {
    orderedSections.push({
      code: UNASSIGNED_SECTION_THEME.code,
      name: UNASSIGNED_SECTION_THEME.name,
      description: UNASSIGNED_SECTION_THEME.description,
      surfaceBgClass: UNASSIGNED_SECTION_THEME.surfaceBgClass,
      surfaceBorderClass: UNASSIGNED_SECTION_THEME.surfaceBorderClass,
      headerBgClass: UNASSIGNED_SECTION_THEME.headerBgClass,
      codeTextClass: UNASSIGNED_SECTION_THEME.codeTextClass,
      titleTextClass: UNASSIGNED_SECTION_THEME.titleTextClass,
      employees: unassigned,
    });
  }

  return orderedSections;
}
