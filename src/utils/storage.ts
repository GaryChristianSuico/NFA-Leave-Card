import { SEED_EMPLOYEES } from '../data/seedEmployees';
import type { Employee } from '../types/leave';

const STORAGE_KEY = 'nfa_leave_card_employees_v1';
const SELECTED_EMPLOYEE_KEY = 'nfa_leave_card_selected_employee_v1';

export function loadEmployees(): Employee[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EMPLOYEES));
      return SEED_EMPLOYEES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SEED_EMPLOYEES;
    }
    return parsed as Employee[];
  } catch {
    return SEED_EMPLOYEES;
  }
}

export function saveEmployees(employees: Employee[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSelectedEmployeeId(): string | null {
  try {
    return window.localStorage.getItem(SELECTED_EMPLOYEE_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedEmployeeId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(SELECTED_EMPLOYEE_KEY, id);
    } else {
      window.localStorage.removeItem(SELECTED_EMPLOYEE_KEY);
    }
  } catch {
    // Ignore storage errors gracefully
  }
}

export function resetSeedEmployees(): Employee[] {
  saveEmployees(SEED_EMPLOYEES);
  return SEED_EMPLOYEES;
}
