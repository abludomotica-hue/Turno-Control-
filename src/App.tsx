/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  Settings as SettingsIcon, 
  BarChart3, 
  History,
  TrendingUp,
  CreditCard,
  Building2,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { Shift, UserSettings } from './types';
import { calculateSummary, cn } from './lib/utils';
import { auth, db, logout, handleFirestoreError, OperationType } from './lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc, 
  serverTimestamp,
  orderBy,
  where
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

// Components
import DashboardSummary from './components/DashboardSummary';
import ShiftList from './components/ShiftList';
import ShiftForm from './components/ShiftForm';
import SettingsPanel from './components/SettingsPanel';
import Login from './components/Login';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    hourlyRate: 5000,
    weeklyContractHours: 44,
    currency: 'CLP',
    userId: ''
  });

  const [view, setView] = useState<'dashboard' | 'history' | 'settings'>('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | undefined>();

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user) {
      setShifts([]);
      return;
    }

    const shiftsPath = `users/${user.uid}/shifts`;
    const q = query(collection(db, shiftsPath), orderBy('date', 'desc'));
    
    const unsubscribeShifts = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Shift));
      setShifts(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, shiftsPath);
    });

    const settingsPath = `users/${user.uid}/settings/current`;
    const unsubscribeSettings = onSnapshot(doc(db, settingsPath), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as UserSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, settingsPath);
    });

    return () => {
      unsubscribeShifts();
      unsubscribeSettings();
    };
  }, [user]);

  const handleAddShift = async (shift: Shift) => {
    if (!user) return;
    const path = `users/${user.uid}/shifts/${shift.id}`;
    try {
      await setDoc(doc(db, path), {
        ...shift,
        userId: user.uid,
        updatedAt: serverTimestamp(),
        createdAt: editingShift ? (shift.createdAt || serverTimestamp()) : serverTimestamp()
      });
      setIsFormOpen(false);
      setEditingShift(undefined);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteShift = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/shifts/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setIsFormOpen(true);
  };

  const handleUpdateSettings = async (newSettings: UserSettings) => {
    if (!user) return;
    const path = `users/${user.uid}/settings/current`;
    try {
      await setDoc(doc(db, path), {
        ...newSettings,
        userId: user.uid,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen tech-grid flex items-center justify-center">
        <div className="font-mono text-[10px] animate-pulse uppercase tracking-[0.5em] opacity-40">CARGANDO SISTEMA...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen tech-grid p-4 md:p-8 flex flex-col gap-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-primary pb-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter uppercase mb-1">
            TechHoras <span className="text-brand-accent">Pro</span>
          </h1>
          <div className="flex items-center gap-2 font-serif italic text-sm opacity-60">
            <UserIcon size={12} className="text-brand-accent" />
            <span>{user.displayName || user.email}</span>
            <span>•</span>
            <button 
              onClick={() => logout()}
              className="hover:text-red-600 transition-colors flex items-center gap-1 not-italic font-sans font-bold text-[10px] uppercase"
            >
              Cerrar Sesión <LogOut size={10} />
            </button>
          </div>
        </div>
        
        <nav className="flex items-center gap-2 bg-white/50 p-1 rounded-full border border-brand-primary/10 shadow-sm">
          <button 
            onClick={() => setView('dashboard')}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2",
              view === 'dashboard' ? "bg-brand-primary text-white" : "hover:bg-brand-primary/5"
            )}
          >
            <BarChart3 size={14} /> Dashboard
          </button>
          <button 
            onClick={() => setView('history')}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2",
              view === 'history' ? "bg-brand-primary text-white" : "hover:bg-brand-primary/5"
            )}
          >
            <History size={14} /> Historial
          </button>
          <button 
            onClick={() => setView('settings')}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2",
              view === 'settings' ? "bg-brand-primary text-white" : "hover:bg-brand-primary/5"
            )}
          >
            <SettingsIcon size={14} /> Ajustes
          </button>
        </nav>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <DashboardSummary shifts={shifts} settings={settings} />
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold tracking-tight uppercase">Turnos Recientes</h2>
                    <button 
                      onClick={() => setView('history')}
                      className="text-xs font-medium text-brand-accent hover:underline flex items-center gap-1"
                    >
                      Ver todo <History size={12} />
                    </button>
                  </div>
                  <ShiftList 
                    shifts={shifts.slice(0, 5)} 
                    onDelete={handleDeleteShift} 
                    onEdit={handleEditShift}
                  />
                </div>
                
                <div className="bg-white border border-brand-primary p-6 flex flex-col justify-center items-center text-center gap-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <TrendingUp size={120} />
                  </div>
                  <Building2 size={48} className="text-brand-primary mb-2" />
                  <h3 className="text-2xl font-bold tracking-tighter uppercase italic">Nuevo Registro</h3>
                  <p className="text-sm opacity-60 mb-4 max-w-xs">
                    Inicia el registro de tu jornada diaria. El cálculo de horas extras es automático.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingShift(undefined);
                      setIsFormOpen(true);
                    }}
                    className="bg-brand-primary text-white hover:bg-brand-accent px-8 py-4 rounded-none font-bold uppercase transition-all flex items-center gap-2 shadow-[4px_4px_0px_#00000030]"
                  >
                    <Plus size={20} /> Agregar Turno
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold tracking-tight uppercase">Historial Completo</h2>
                <button 
                  onClick={() => {
                    setEditingShift(undefined);
                    setIsFormOpen(true);
                  }}
                  className="bg-brand-primary text-white hover:bg-brand-accent px-4 py-2 text-xs font-bold uppercase transition-all"
                >
                  Nuevo Registro
                </button>
              </div>
              <ShiftList shifts={shifts} onDelete={handleDeleteShift} onEdit={handleEditShift} full />
            </motion.div>
          )}

          {view === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SettingsPanel settings={settings} onSave={handleUpdateSettings} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal for Shift Form */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-2 border-brand-primary w-full max-w-md shadow-[8px_8px_0px_#000000]"
            >
              <ShiftForm 
                onSave={handleAddShift} 
                onClose={() => setIsFormOpen(false)} 
                initialShift={editingShift}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <footer className="mt-8 pt-8 border-t border-brand-primary/10 flex justify-between items-center text-[10px] uppercase tracking-widest opacity-40 font-mono">
        <span>© 2026 TechHoras Pro — v1.0.1</span>
        <span>Código del Trabajo Chile</span>
      </footer>
    </div>
  );
}

