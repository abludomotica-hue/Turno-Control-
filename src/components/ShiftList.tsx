/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shift } from '../types';
import { calculateShiftHours, cn } from '../lib/utils';
import { Edit2, Trash2, Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface Props {
  shifts: Shift[];
  onDelete: (id: string) => void;
  onEdit: (shift: Shift) => void;
  full?: boolean;
}

export default function ShiftList({ shifts, onDelete, onEdit, full }: Props) {
  if (shifts.length === 0) {
    return (
      <div className="bg-white border border-brand-primary/10 p-12 text-center flex flex-col items-center gap-2 opacity-40 italic font-serif">
        <Clock size={32} />
        <p>No se encontraron registros de turnos.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {full && (
        <div className="hidden md:grid grid-cols-6 gap-4 px-4 py-2 opacity-40 uppercase text-[10px] tracking-widest font-mono border-b border-brand-primary/10">
          <span>Fecha</span>
          <span>Horario</span>
          <span>Tipo</span>
          <span>Total</span>
          <span>Notas</span>
          <span className="text-right">Acciones</span>
        </div>
      )}
      
      <div className="space-y-1">
        {shifts.map((shift) => {
          const hours = calculateShiftHours(shift);
          return (
            <div 
              key={shift.id} 
              className="data-row bg-white/50 p-4 flex flex-col md:grid md:grid-cols-6 md:items-center gap-4 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-primary/5 flex items-center justify-center text-brand-primary">
                  <span className="font-bold text-lg leading-none data-value">{format(new Date(shift.date), 'dd')}</span>
                </div>
                <div>
                  <div className="font-bold text-sm uppercase tracking-tight">
                    {format(new Date(shift.date), 'EEEE', { locale: es })}
                  </div>
                  <div className="text-[10px] opacity-50 font-mono">
                    {format(new Date(shift.date), 'MMM yyyy', { locale: es })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs opacity-80">
                <Clock size={12} />
                <span className="data-value">{shift.startTime} — {shift.endTime}</span>
              </div>

              <div>
                <span className={cn(
                  "px-2 py-0.5 text-[9px] uppercase font-bold border",
                  shift.type === 'normal' && "bg-blue-50 text-blue-700 border-blue-200",
                  shift.type === 'alistamiento' && "bg-orange-50 text-orange-700 border-orange-200",
                  shift.type === 'nocturno' && "bg-purple-50 text-purple-700 border-purple-200",
                  shift.type === 'feriado' && "bg-red-50 text-red-700 border-red-200",
                  shift.type === 'fin-de-semana' && "bg-emerald-50 text-emerald-700 border-emerald-200",
                )}>
                  {shift.type}
                </span>
              </div>

              <div className="text-lg font-bold data-value">
                {hours.toFixed(1)}h
              </div>

              <div className="text-xs opacity-50 italic font-serif truncate">
                {shift.notes || '—'}
              </div>

              <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => onEdit(shift)}
                  className="p-2 hover:bg-brand-primary hover:text-white transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => onDelete(shift.id)}
                  className="p-2 hover:bg-red-500 hover:text-white transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
