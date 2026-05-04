/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ShiftType = 'normal' | 'alistamiento' | 'nocturno' | 'feriado' | 'fin-de-semana';

export interface Shift {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  breakMinutes: number;
  type: ShiftType;
  notes?: string;
  userId: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface ShiftCalculation {
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  alistamientoHours: number;
  nightHours: number;
  estimatedEarnings?: number;
}

export interface UserSettings {
  hourlyRate: number;
  weeklyContractHours: number; // e.g., 44 or 45
  currency: string;
  userId: string;
  updatedAt?: any;
}
