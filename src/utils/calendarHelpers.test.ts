import assert from 'node:assert/strict';
import test from 'node:test';
import type { Employee } from '../types/leave';
import {
  buildMonthGrid,
  mapEmployeeLeavesToCalendar,
  parseLeavePeriodToDateKeys,
} from './calendarHelpers';

test('parseLeavePeriodToDateKeys handles single dates, same-month ranges, and cross-month ranges', () => {
  assert.deepEqual(parseLeavePeriodToDateKeys('2026', '07/20'), ['2026-07-20']);
  assert.deepEqual(parseLeavePeriodToDateKeys('2026', '08/10-12'), [
    '2026-08-10',
    '2026-08-11',
    '2026-08-12',
  ]);
  assert.deepEqual(parseLeavePeriodToDateKeys('2026', '12/30-12/31'), [
    '2026-12-30',
    '2026-12-31',
  ]);
  assert.deepEqual(parseLeavePeriodToDateKeys('2026', '02/30'), []);
});

test('buildMonthGrid builds aligned calendar cells and marks today accurately', () => {
  const grid = buildMonthGrid(2026, 11, new Date(2026, 11, 9)); // Dec 2026
  assert.ok(grid.length === 35 || grid.length === 42);
  const todayCell = grid.find((cell) => cell.dateKey === '2026-12-09');
  assert.ok(todayCell);
  assert.equal(todayCell.isToday, true);
  assert.equal(todayCell.isCurrentMonth, true);
});

test('mapEmployeeLeavesToCalendar maps employee leave entries onto date keys', () => {
  const employees: Employee[] = [
    {
      id: 'emp-1',
      cardNumber: '1',
      name: 'AMOYAN, MARK RAY E.',
      position: 'CLERK III',
      employmentStatus: 'Permanent',
      civilStatus: 'Single',
      entranceToDuty: 'July 20, 2015',
      directorateOffice: 'DDN',
      section: 'AGS',
      initialVlBalance: 0,
      initialSlBalance: 0,
      createdAt: '2026-01-01T00:00:00Z',
      entries: [
        {
          id: 'e1',
          year: '2026',
          period: '12/08-12/09',
          particulars: 'Vacation Leave (VL)',
          vl: { earned: 0, deduction: 2 },
          sl: { earned: 0, deduction: 0 },
          createdAt: '2026-12-01T00:00:00Z',
        },
      ],
    },
  ];

  const mapped = mapEmployeeLeavesToCalendar(employees);
  assert.equal(mapped['2026-12-08'].length, 1);
  assert.equal(mapped['2026-12-09'].length, 1);
  assert.equal(mapped['2026-12-09'][0].employeeName, 'AMOYAN, MARK RAY E.');
  assert.equal(mapped['2026-12-09'][0].isLeaveAbsence, true);
});
