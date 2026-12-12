export function StatusBadge({ status }) {
  const isActive = status === 'active';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
        isActive
          ? 'bg-[#EEF6F0] text-[#276740] border-[#D3E8DA]'
          : 'bg-[#F2F2EE] text-[#6B6B64] border-[#E2E1DC]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-[#2E7D4F]' : 'bg-[#85786E]'
        }`}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}
