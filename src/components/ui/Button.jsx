import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#252525] text-white border border-[#252525] hover:bg-[#333333] hover:border-[#333333] shadow-[0_1px_2px_rgba(37,37,37,0.08)]',
  secondary:
    'bg-white text-[#252525] border border-[#252525] hover:bg-[#FBF6F0]',
  subtle:
    'bg-white text-[#333333] border border-[#E9DED2] hover:bg-[#FBF6F0] hover:border-[#D6C7B8]',
  danger:
    'bg-[#252525] text-white border border-[#252525] hover:bg-[#8F2D2D] hover:border-[#8F2D2D]',
  ghost:
    'bg-transparent text-[#333333] border border-transparent hover:bg-[#FBF6F0]',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-[10px]',
  md: 'h-10 px-4 text-sm gap-2 rounded-[10px]',
  lg: 'h-11 px-5 text-sm gap-2 rounded-[12px]',
  icon: 'h-8 w-8 p-0 justify-center rounded-[10px]',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#252525]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
