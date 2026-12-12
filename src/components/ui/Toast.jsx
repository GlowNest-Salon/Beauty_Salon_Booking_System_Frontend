import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-[fadeIn_0.18s_ease-out]">
      <div
        className={`flex items-start gap-3 rounded-[12px] border px-4 py-3 shadow-[0_12px_30px_rgba(37,37,37,0.16)] ${
          isError
            ? 'border-[#E6C7C7] bg-white text-[#252525]'
            : 'border-[#252525] bg-[#252525] text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9B2C2C]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#86EFAC]" />
        )}
        <div className="min-w-0 flex-1">
          {toast.title && (
            <p className="text-xs font-semibold tracking-tight">{toast.title}</p>
          )}
          <p
            className={`text-xs leading-relaxed ${
              isError ? 'text-[#666660]' : 'text-white/80'
            }`}
          >
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`rounded-md p-0.5 transition-colors cursor-pointer ${
            isError
              ? 'text-[#85786E] hover:text-[#252525]'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
