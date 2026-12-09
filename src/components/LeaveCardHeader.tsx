import { useState } from 'react';
import { Download, Pencil, Printer, Trash2 } from 'lucide-react';
import type { Employee, LeaveBalanceSummary } from '../types/leave';
import { formatLeaveBalance } from '../utils/leaveCalculator';
import { NfaLogo } from './NfaLogo';

interface LeaveCardHeaderProps {
  employee: Employee;
  summary: LeaveBalanceSummary;
  readOnly?: boolean;
  onEditEmployee: () => void;
  onExportCard: () => void;
  onPrintCard?: () => void;
  onDeleteEmployee: () => void;
}

export function LeaveCardHeader({
  employee,
  summary,
  readOnly = false,
  onEditEmployee,
  onExportCard,
  onPrintCard,
  onDeleteEmployee,
}: LeaveCardHeaderProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <section className="w-full min-w-0 bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Institutional Banner matching NFA Leave Card */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
        <div className="flex items-center gap-3.5">
          <NfaLogo className="w-11 h-11" />
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
              National Food Authority
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Employee&apos;s Leave Card
            </h1>
          </div>
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-3">
          <div className="text-left sm:text-right sm:pr-2">
            <span className="block text-[11px] font-medium text-slate-500">Card No.</span>
            <span className="text-base font-mono font-semibold tabular-nums text-slate-900">
              {employee.cardNumber || '—'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            {!readOnly && (
              <button
                type="button"
                onClick={onEditEmployee}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 hover:text-slate-900 hover:border-slate-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Details</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A5F] rounded-md hover:bg-[#294973] active:bg-[#162D4A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={() => (onPrintCard ? onPrintCard() : window.print())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 hover:text-slate-900 hover:border-slate-400 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Card</span>
            </button>

            {!readOnly &&
              (confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(false);
                      onDeleteEmployee();
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 hover:text-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Delete ${employee.name}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 hover:border-red-300 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Employee Profile Grid + Current Balances */}
      <div className="px-4 sm:px-6 py-4 grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <dl className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm min-w-0">
          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Name</dt>
            <dd className="font-semibold text-slate-900 mt-0.5 truncate" title={employee.name}>
              {employee.name}
            </dd>
          </div>
          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Employment Status</dt>
            <dd className="font-medium text-slate-900 mt-0.5 truncate">{employee.employmentStatus || '—'}</dd>
          </div>
          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Entrance to Duty</dt>
            <dd className="font-medium text-slate-900 mt-0.5 truncate">{employee.entranceToDuty || '—'}</dd>
          </div>

          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Position</dt>
            <dd className="font-medium text-slate-900 mt-0.5 truncate" title={employee.position}>
              {employee.position}
            </dd>
          </div>
          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Civil Status</dt>
            <dd className="font-medium text-slate-900 mt-0.5 truncate">{employee.civilStatus || '—'}</dd>
          </div>
          <div className="border-b border-slate-200 pb-1.5 min-w-0">
            <dt className="text-[11px] font-medium text-slate-500">Directorate / Office</dt>
            <dd className="font-medium text-slate-900 mt-0.5 truncate">{employee.directorateOffice || '—'}</dd>
          </div>
        </dl>

        {/* Clean Unboxed Balance Strip */}
        <div className="xl:col-span-5 xl:border-l xl:border-slate-200 xl:pl-6 grid grid-cols-2 gap-3 sm:gap-4 min-w-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Vacation Leave Balance</p>
            <p
              data-testid="summary-vl-balance"
              className={`mt-1 text-xl sm:text-2xl font-mono font-semibold tabular-nums ${
                summary.vlBalance < 0 ? 'text-red-600' : 'text-[#1E3A5F]'
              }`}
            >
              {formatLeaveBalance(summary.vlBalance)}
            </p>
            <p className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
              +{formatLeaveBalance(summary.totalVlEarned)} / -{formatLeaveBalance(summary.totalVlDeduction)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Sick Leave Balance</p>
            <p
              data-testid="summary-sl-balance"
              className={`mt-1 text-xl sm:text-2xl font-mono font-semibold tabular-nums ${
                summary.slBalance < 0 ? 'text-red-600' : 'text-emerald-700'
              }`}
            >
              {formatLeaveBalance(summary.slBalance)}
            </p>
            <p className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
              +{formatLeaveBalance(summary.totalSlEarned)} / -{formatLeaveBalance(summary.totalSlDeduction)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
