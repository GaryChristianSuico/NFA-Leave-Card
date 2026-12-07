import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEAVE_PRESET_OPTIONS,
  addDaysToIsoDate,
  calculateInclusiveLeaveDays,
  formatPresetParticulars,
  getLeavePresetById,
  getPresetCodeOrLabel,
  parseIsoDateParts,
} from './leavePresets.ts';

test('LEAVE_PRESET_OPTIONS contains all 16 leave preset types in order with selective short terms', () => {
  assert.equal(LEAVE_PRESET_OPTIONS.length, 16);
  assert.deepEqual(
    LEAVE_PRESET_OPTIONS.map((p) => p.label),
    [
      'Vacation Leave',
      'Mandatory/Force Leave',
      'Sick Leave',
      'Maternity Leave',
      'Paternity Leave',
      'Special Privilege Leave',
      'Solo Parent Leave',
      'Study Leave',
      'VAWC Leave',
      'Rehabilitation Leave',
      'Special leave benefits for woman',
      'Special Emergency (Calamity) Leave',
      'Monetization of leave for credits',
      'Terminal Leave',
      'Adoption Leave',
      'LC/Tardi',
    ],
  );

  assert.equal(getLeavePresetById('sick-leave').shortTerm, 'SL');
  assert.equal(getLeavePresetById('vacation-leave').shortTerm, 'VL');
  assert.equal(getLeavePresetById('solo-parent-leave').shortTerm, null);
  assert.equal(getPresetCodeOrLabel(getLeavePresetById('sick-leave')), 'SL');
  assert.equal(getPresetCodeOrLabel(getLeavePresetById('adoption-leave')), 'Adoption Leave');
  assert.equal(getPresetCodeOrLabel(getLeavePresetById('lc-tardi')), 'LC/Tardi');
});

test('calculateInclusiveLeaveDays and addDaysToIsoDate compute exact leave spans', () => {
  assert.equal(calculateInclusiveLeaveDays('2026-05-04', '2026-05-04'), 1);
  assert.equal(calculateInclusiveLeaveDays('2026-05-04', '2026-05-06'), 3);
  assert.equal(calculateInclusiveLeaveDays('2026-05-06', '2026-05-04'), 0);
  assert.equal(addDaysToIsoDate('2026-05-04', 2), '2026-05-06');
  assert.deepEqual(parseIsoDateParts('2026-05-04'), { year: '2026', mmdd: '05/04' });
});

test('formatPresetParticulars formats code/label with optional date range and day count', () => {
  const sl = getLeavePresetById('sick-leave');
  const solo = getLeavePresetById('solo-parent-leave');
  const lcTardi = getLeavePresetById('lc-tardi');

  assert.equal(formatPresetParticulars(sl, '', '', ''), 'SL');
  assert.equal(formatPresetParticulars(sl, '2026-05-04', '2026-05-06', '3'), 'SL (05/04–05/06, 3 days)');
  assert.equal(formatPresetParticulars(solo, '2026-06-10', '2026-06-10', '1'), 'Solo Parent Leave (06/10, 1 day)');
  assert.equal(formatPresetParticulars(lcTardi, '', '', ''), 'LC/Tardi');
});
