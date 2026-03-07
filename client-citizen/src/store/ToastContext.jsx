import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div
                className="fixed bottom-6 right-6 z-50 flex flex-col gap-3"
                aria-live="polite"
                aria-label="Notifications"
            >
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        role="alert"
                        className={`flex items-center gap-3 px-5 py-4 rounded-xl shadow-lg text-white text-sm font-medium min-w-[300px] max-w-[420px] animate-fade-in ${toast.type === 'success' ? 'bg-[#0D7377]' :
                                toast.type === 'error' ? 'bg-red-600' :
                                    'bg-[#1B2A4A]'
                            }`}
                    >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            {toast.type === 'success' ? 'check_circle' :
                                toast.type === 'error' ? 'error' : 'info'}
                        </span>
                        <span className="flex-1">{toast.message}</span>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="ml-2 opacity-70 hover:opacity-100 transition-opacity"
                            aria-label="Dismiss notification"
                        >
                            <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
}
