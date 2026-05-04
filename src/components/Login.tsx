/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogIn, ShieldCheck, Briefcase, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { loginWithGoogle } from '../lib/firebase';

export default function Login() {
  return (
    <div className="min-h-screen tech-grid flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border-2 border-brand-primary p-8 shadow-[12px_12px_0px_#000000] space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-brand-primary text-white mb-2">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl font-bold tracking-tighter uppercase">
            TechHoras <span className="text-brand-accent">Pro</span>
          </h1>
          <p className="font-serif italic text-sm opacity-60">
            Ingreso Seguro para Técnicos de Telecomunicaciones
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex gap-4 p-4 border border-brand-primary/10">
            <Zap className="text-brand-accent shrink-0" size={20} />
            <div className="text-xs">
              <span className="font-bold uppercase block mb-1">Cálculo Automático</span>
              <p className="opacity-60 font-serif">Horas extras según Código del Trabajo Chileno.</p>
            </div>
          </div>
          
          <div className="flex gap-4 p-4 border border-brand-primary/10">
            <Briefcase className="text-brand-primary shrink-0" size={20} />
            <div className="text-xs">
              <span className="font-bold uppercase block mb-1">Persistencia Total</span>
              <p className="opacity-60 font-serif">Tus datos seguros en la nube, accesibles desde cualquier lugar.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={() => loginWithGoogle()}
          className="w-full bg-brand-primary text-white hover:bg-brand-accent py-4 flex items-center justify-center gap-3 font-bold uppercase transition-all shadow-[4px_4px_0px_#00000030]"
        >
          <LogIn size={20} /> Entrar con Google
        </button>

        <p className="text-[10px] text-center uppercase tracking-widest opacity-40 font-mono">
          © 2026 TechHoras v1.0.1 — Santiago, CL
        </p>
      </motion.div>
    </div>
  );
}
