import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { differenceInMinutes, parse, format, intervalToDuration } from 'date-fns';
import { Shift, ShiftCalculation, UserSettings } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateShiftHours(shift: Shift): number {
  const start = parse(shift.startTime, 'HH:mm', new Date());
  let end = parse(shift.endTime, 'HH:mm', new Date());

  // Handle shifts crossing midnight
  if (end < start) {
    end = new Date(end.getTime() + 24 * 60 * 60 * 1000);
  }

  const totalMinutes = differenceInMinutes(end, start) - shift.breakMinutes;
  return Math.max(0, totalMinutes / 60);
}

export function calculateSummary(shifts: Shift[], settings: UserSettings): ShiftCalculation {
  let totalHours = 0;
  let alistamientoHours = 0;
  let nightHours = 0;

  shifts.forEach(shift => {
    const hours = calculateShiftHours(shift);
    if (shift.type === 'alistamiento') {
      alistamientoHours += hours;
    } else {
      totalHours += hours;
    }
    
    // Simple night hours calculation (e.g., 22:00 to 06:00)
    // This is a placeholder for more complex logic
    if (shift.type === 'nocturno') {
      nightHours += hours;
    }
  });

  const regularHours = Math.min(totalHours, settings.weeklyContractHours);
  const overtimeHours = Math.max(0, totalHours - settings.weeklyContractHours);

  // In Chile, overtime is usually 50% extra (multiplier 1.5)
  const overtimeEarnings = overtimeHours * settings.hourlyRate * 1.5;
  const regularEarnings = regularHours * settings.hourlyRate;
  const alistamientoEarnings = alistamientoHours * settings.hourlyRate * 0.3; // Example: 30% for alistamiento

  return {
    totalHours,
    regularHours,
    overtimeHours,
    alistamientoHours,
    nightHours,
    estimatedEarnings: regularEarnings + overtimeEarnings + alistamientoEarnings
  };
}
