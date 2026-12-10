import assert from 'node:assert/strict';
import test from 'node:test';
import type { Employee } from '../types/leave';
import {
  NFA_SECTIONS,
  groupEmployeesBySection,
  normalizeSectionCode,
  resolveEmployeeSection,
} from './sections';

function makeEmployee(overrides: Partial<Employee>): Employee {
  return {
    id: 'emp-1',
    cardNumber: '1',
    name: 'DELA CRUZ, JUAN',
    employeeEmail: '',
    position: 'CLERK III',
    employmentStatus: 'Permanent',
    civilStatus: 'Single',
    entranceToDuty: '2020-01-01',
    directorateOffice: 'DDN',
    section: '',
    initialVlBalance: 5,
    initialSlBalance: 5,
    entries: [],
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

test('NFA_SECTIONS defines all 6 required branch sections with light-tinted themes', () => {
  assert.deepEqual(
    NFA_SECTIONS.map((s) => s.code),
    ['AGS', 'BSM', 'FIN', 'FM', 'OBM', 'QA'],
  );
  for (const s of NFA_SECTIONS) {
    assert.ok(s.surfaceBgClass.includes('50'));
    assert.ok(s.surfaceBorderClass.includes('200'));
    assert.ok(s.name.length > 3);
  }
});

test('normalizeSectionCode validates codes and infers from directorateOffice when unassigned', () => {
  assert.equal(normalizeSectionCode('bsm'), 'BSM');
  assert.equal(normalizeSectionCode('QA'), 'QA');
  assert.equal(normalizeSectionCode('invalid', 'DDN / FIN'), 'FIN');
  assert.equal(normalizeSectionCode('', 'Buffer Stock Management'), 'BSM');
  assert.equal(normalizeSectionCode('', 'Office of the Branch Manager'), 'OBM');
  assert.equal(normalizeSectionCode('', 'DDN'), '');
});

test('groupEmployeesBySection sorts employees alphabetically inside each light-themed section group', () => {
  const employees: Employee[] = [
    makeEmployee({ id: '1', name: 'ZAPATA, LUIS', section: 'QA' }),
    makeEmployee({ id: '2', name: 'ALVAREZ, ANA', section: 'QA' }),
    makeEmployee({ id: '3', name: 'REYES, MARCO', section: 'AGS' }),
    makeEmployee({ id: '4', name: 'SANTOS, ELENA', directorateOffice: 'DDN' }),
  ];

  assert.equal(resolveEmployeeSection(employees[0]), 'QA');
  const groups = groupEmployeesBySection(employees);
  assert.deepEqual(
    groups.map((g) => g.code),
    ['AGS', 'QA', ''],
  );
  assert.deepEqual(
    groups[1].employees.map((e) => e.name),
    ['ALVAREZ, ANA', 'ZAPATA, LUIS'],
  );

  const allStandardGroups = groupEmployeesBySection(employees, {
    includeEmptyStandardSections: true,
  });
  assert.equal(allStandardGroups.length, 7); // 6 standard + 1 unassigned
});
