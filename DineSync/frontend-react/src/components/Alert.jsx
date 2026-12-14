// Coloured message box. type can be "error", "success" or "info".
const styles = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  info: 'border-blue-200 bg-blue-50 text-blue-700'
};

const Alert = ({ type = 'info', message, onClose }) => {
  // Conditional rendering: show nothing when there is no message
  if (!message) return null;

  return (
    <div className={`mb-4 flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="font-bold" aria-label="Close">
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;
