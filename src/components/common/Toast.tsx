import Snackbar from '@mui/material/Snackbar';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

const ToastContext = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState({ id: 0, message: '', open: false });
  const show = useCallback((message: string) => setToast((t) => ({ id: t.id + 1, message, open: true })), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <Snackbar
        key={toast.id}
        open={toast.open}
        autoHideDuration={3200}
        onClose={(_, reason) => reason !== 'clickaway' && setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        className="toast-root"
      >
        <div className="toast" role="status">
          <i />
          <span>{toast.message}</span>
        </div>
      </Snackbar>
    </ToastContext.Provider>
  );
}
