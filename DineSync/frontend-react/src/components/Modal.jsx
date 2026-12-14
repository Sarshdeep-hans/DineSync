// Simple popup. The parent decides when to show it (conditional rendering).
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
    {/* stopPropagation so clicks inside the box don't close the modal */}
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">{title}</h3>
        <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-slate-700">
          ×
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
