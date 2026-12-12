import { useEffect } from "react";
import { X } from "lucide-react";

const Modal = ({ open, onClose, title, subtitle, maxWidth = "max-w-xl", children }) => {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className={`my-auto w-full ${maxWidth} rounded-2xl bg-[#FFFDF9] shadow-xl`}>
        <div className="flex items-center justify-between border-b border-[#E5DBCE] p-5">
          <div>
            <h2 className="text-lg font-bold text-[#34332F]">{title}</h2>
            {subtitle && (
              <p className="mt-1 text-sm text-[#82796F]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#82796F] hover:bg-[#F5F0E8]"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
