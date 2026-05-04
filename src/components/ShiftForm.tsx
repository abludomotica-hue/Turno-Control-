/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Save, Clock, Calendar, MessageSquare, Info } from 'lucide-react';
import { Shift, ShiftType } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface Props {
  onSave: (shift: Shift) => void;
  onClose: () => void;
  initialShift?: Shift;
}

export default function ShiftForm({ onSave, onClose, initialShift }: Props) {
  const [formData, setFormData] = useState<Omit<Shift, 'id'>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '08:00',
    endTime: '17:00',
    breakMinutes: 60,
    type: 'normal',
    notes: ''
  });

  useEffect(() => {
    if (initialShift) {
      const { id, ...rest } = initialShift;
      setFormData(rest);
    }
  }, [initialShift]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialShift?.id || crypto.randomUUID()
    });
  };

  const shiftTypes: { value: ShiftType; label: string }[] = [
    { value: 'normal', label: 'Jornada Normal' },
    { value: 'alistamiento', label: 'Alistamiento (Standby)' },
    { value: 'nocturno', label: 'Turno Nocturno' },
    { value: 'feriado', label: 'Feriado' },
    { value: 'fin-de-semana', label: 'Fin de Semana' }
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-brand-primary flex items-center justify-between">
        <h2 className="text-xl font-bold uppercase tracking-tighter">
          {initialShift ? 'Editar Registro' : 'Nuevo Registro'}
        </h2>
        <button onClick={onClose} className="p-2 hover:bg-black/5 transition-colors">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Date Field */}
        <div className="space-y-2">
          <label className="col-header flex items-center gap-2">
            <Calendar size={12} /> Fecha de la Jornada
          </label>
          <input 
            type="date" 
            required
            value={formData.date}
            onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
            className="w-full bg-white border border-brand-primary/20 p-3 font-mono text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>

        {/* Time Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="col-header flex items-center gap-2">
              <Clock size={12} /> Entrada
            </label>
            <input 
              type="time" 
              required
              value={formData.startTime}
              onChange={e => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
              className="w-full bg-white border border-brand-primary/20 p-3 font-mono text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div className="space-y-2">
            <label className="col-header flex items-center gap-2">
              <Clock size={12} /> Salida
            </label>
            <input 
              type="time" 
              required
              value={formData.endTime}
              onChange={e => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
              className="w-full bg-white border border-brand-primary/20 p-3 font-mono text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>
        </div>

        {/* Break Field */}
        <div className="space-y-2">
          <label className="col-header flex items-center gap-2">
            <Clock size={12} /> Colación (Minutos)
          </label>
          <input 
            type="number" 
            min="0"
            max="120"
            value={formData.breakMinutes}
            onChange={e => setFormData(prev => ({ ...prev, breakMinutes: parseInt(e.target.value) || 0 }))}
            className="w-full bg-white border border-brand-primary/20 p-3 font-mono text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>

        {/* Type Selection */}
        <div className="space-y-2">
          <label className="col-header">Tipo de Turno</label>
          <div className="grid grid-cols-1 gap-2">
            {shiftTypes.map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                className={cn(
                  "p-3 text-left text-xs uppercase font-bold border transition-all",
                  formData.type === type.value 
                    ? "bg-brand-primary text-white border-brand-primary" 
                    : "bg-white text-brand-primary border-brand-primary/10 hover:border-brand-primary/40"
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="col-header flex items-center gap-2">
            <MessageSquare size={12} /> Observaciones (Opcional)
          </label>
          <textarea 
            rows={2}
            value={formData.notes}
            onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Ej: Trabajos en Nodo Maipú"
            className="w-full bg-white border border-brand-primary/20 p-3 font-serif text-sm focus:outline-none focus:border-brand-accent resize-none placeholder:opacity-30"
          />
        </div>

        {/* Info box for Chilean Law */}
        {formData.type === 'normal' && (
          <div className="bg-blue-50 border border-blue-200 p-3 flex gap-3 text-blue-800">
            <Info size={16} className="shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed font-medium">
              Según el Código del Trabajo art. 30, la jornada semanal es de 44-45 horas. 
              El exceso se pagará con recargo del 50%.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-4 flex gap-4">
          <button 
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-4 border border-brand-primary font-bold uppercase text-xs hover:bg-black/5 transition-all"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            className="flex-1 px-4 py-4 bg-brand-primary text-white font-bold uppercase text-xs hover:bg-brand-accent transition-all shadow-[4px_4px_0px_#00000030] flex items-center justify-center gap-2"
          >
            <Save size={16} /> Guardar
          </button>
        </div>
      </form>
    </div>
  );
}
