interface BlockedTooltipProps {
  blockedBy: string[];
  children: React.ReactNode;
}

export default function BlockedTooltip({ blockedBy, children }: BlockedTooltipProps) {
  return (
    <div className="relative group inline-flex">
      {children}
      <div
        className="
          absolute bottom-full left-1/2 -translate-x-1/2 mb-2
          z-50 w-max max-w-xs
          invisible opacity-0 group-hover:visible group-hover:opacity-100
          transition-opacity duration-150
          bg-[#1F2937] text-white text-xs rounded-md px-3 py-2 shadow-lg
          pointer-events-none
        "
      >
        <p className="font-medium mb-1 text-[#EF4444]">Заблоковано завданнями:</p>
        <ul className="space-y-0.5">
          {blockedBy.map((name) => (
            <li key={name}>• {name}</li>
          ))}
        </ul>
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1F2937]" />
      </div>
    </div>
  );
}
