/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserSettings } from '../types';
import { Save, DollarSign, Clock, ShieldCheck, Database, Trash2 } from 'lucide-react';

interface Props {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
}

export default function SettingsPanel({ settings, onSave }: Props) {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localSettings);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white border-2 border-brand-primary p-8 shadow-[8px_8px_0px_#00000010]">
        <h2 className="text-2xl font-bold tracking-tighter uppercase mb-6 flex items-center gap-3">
          <ShieldCheck className="text-brand-accent" /> Configuración Contractual
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="col-header flex items-center gap-2">
                <DollarSign size={12} /> Valor Hora Base (CLP)
              </label>
              <input 
                type="number" 
                value={localSettings.hourlyRate}
                onChange={e => setLocalSettings(prev => ({ ...prev, hourlyRate: parseInt(e.target.value) || 0 }))}
                className="w-full bg-[#E4E3E0]/20 border border-brand-primary/20 p-4 font-mono text-xl focus:outline-none focus:border-brand-accent"
              />
              <p className="text-[10px] opacity-40 font-mono italic mt-1">Este valor se utiliza para el cálculo estimado de sueldo.</p>
            </div>

            <div className="space-y-2">
              <label className="col-header flex items-center gap-2">
                <Clock size={12} /> Jornada Semanal (Horas)
              </label>
              <select 
                value={localSettings.weeklyContractHours}
                onChange={e => setLocalSettings(prev => ({ ...prev, weeklyContractHours: parseInt(e.target.value) || 45 }))}
                className="w-full bg-[#E4E3E0]/20 border border-brand-primary/20 p-4 font-mono text-xl focus:outline-none focus:border-brand-accent appearance-none"
              >
                <option value={40}>40 Horas (Ley 40 Horas)</option>
                <option value={41}>41 Horas</option>
                <option value={42}>42 Horas</option>
                <option value={43}>43 Horas</option>
                <option value={44}>44 Horas</option>
                <option value={45}>45 Horas (Estándar)</option>
              </select>
              <p className="text-[10px] opacity-40 font-mono italic mt-1">Límite antes de iniciar cálculo de horas extras.</p>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              className="bg-brand-primary text-white hover:bg-brand-accent px-8 py-4 font-bold uppercase transition-all flex items-center gap-2 shadow-[4px_4px_0px_#00000030]"
            >
              <Save size={18} /> Guardar Cambios
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border-2 border-brand-primary p-8 shadow-[8px_8px_0px_#00000010]">
        <h2 className="text-xl font-bold tracking-tighter uppercase mb-6 flex items-center gap-3">
          <Database className="opacity-40" /> Gestión de Datos
        </h2>
        
        <div className="space-y-4">
          <p className="text-sm opacity-60 font-serif leading-relaxed">
            Tus datos se guardan de forma segura en la nube (Google Firestore). 
            Puedes acceder a tu información desde cualquier dispositivo iniciando sesión con tu cuenta de Google.
          </p>
        </div>
      </div>

      <div className="p-4 flex gap-4 text-[10px] font-mono opacity-30 uppercase tracking-widest text-center justify-center">
        <span>Chilean Labor Compliance</span>
        <span>•</span>
        <span>Telecom Spec</span>
      </div>
    </div>
  );
}
