import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectToasts, toastDismissed, type Toast } from '../model/notificationsSlice';

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    const id = setTimeout(onClose, 4000);
    return () => clearTimeout(id);
  }, [onClose]);
  return (
    <div className={`toast toast--${toast.kind}`} role="status">
      <span>{toast.text}</span>
      <button className="icon-btn" aria-label="Close" onClick={onClose}>✕</button>
    </div>
  );
}

export function Toaster() {
  const toasts = useSelector(selectToasts);
  const dispatch = useDispatch();
  return (
    <div className="toaster">
      {toasts.map((t) => <ToastItem key={t.id} toast={t} onClose={() => dispatch(toastDismissed(t.id))} />)}
    </div>
  );
}
