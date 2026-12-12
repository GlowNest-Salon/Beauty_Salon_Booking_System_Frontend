import { useEffect } from 'react';
import { X } from 'lucide-react';

const MAX_WIDTH_MAP = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-[#252525]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full ${MAX_WIDTH_MAP[size] || MAX_WIDTH_MAP.md} rounded-[14px] border border-[#E9DED2] bg-white shadow-[0_20px_50px_rgba(37,37,37,0.14)] flex flex-col max-h-[90vh] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E9DED2] px-6 py-5">
          <div className="min-w-0">
            <h3
              id="modal-title"
              className="text-base font-semibold tracking-tight text-[#252525]"
            >
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-[#85786E]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-transparent text-[#85786E] transition-colors hover:border-[#E9DED2] hover:bg-[#FBF6F0] hover:text-[#252525] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E9DED2] bg-[#FBF6F0]/60 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
