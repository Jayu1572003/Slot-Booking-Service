'use client';

import { SessionProvider } from 'next-auth/react';
import React, { createContext, useContext, useState, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = (message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts((prev) => prev.slice(1));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  return (
    <SessionProvider>
      <ToastContext.Provider value={{ toast }}>
        {children}
        {/* Toast Notification Container */}
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto p-4 rounded-xl shadow-xl border text-white transition-all duration-300 flex justify-between items-center gap-3 ${
                t.type === 'success'
                  ? 'bg-emerald-600/90 border-emerald-500/50 backdrop-blur-md'
                  : t.type === 'error'
                  ? 'bg-rose-600/90 border-rose-500/50 backdrop-blur-md'
                  : 'bg-indigo-600/90 border-indigo-500/50 backdrop-blur-md'
              }`}
            >
              <span className="font-medium text-sm">{t.message}</span>
              <button
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-white/80 hover:text-white transition-colors text-xs font-bold bg-white/10 hover:bg-white/20 rounded-full h-5 w-5 flex items-center justify-center focus:outline-none"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </ToastContext.Provider>
    </SessionProvider>
  );
}
