export const UI_THEME = {
  backgrounds: {
    app: 'bg-[#0B1120]',
    panel: 'bg-[#111827]',
    panelHeader: 'bg-[#162032]',
    subCard: 'bg-[#0F172A]',
    input: 'bg-[#0B1120]',
    inputFocus: 'focus:border-[#38BDF8]/70 focus:ring-1 focus:ring-[#38BDF8]/40',
    modalOverlay: 'bg-[#060913]/85 backdrop-blur-md',
    modalSurface: 'bg-[#111827]',
    buttonSecondary: 'btn-subtle-dark',
    buttonPrimary: 'bg-slate-100 text-slate-950 hover:bg-white font-bold',
    buttonAccent: 'btn-subtle-cyan',
  },
  borders: {
    subtle: 'border border-[#1E293B]',
    medium: 'border border-[#334155]',
    divider: 'divide-[#1E293B]',
  },
  text: {
    primary: 'text-slate-100',
    secondary: 'text-slate-400',
    muted: 'text-slate-500',
    accent: 'text-[#38BDF8]',
  },
  radii: {
    panel: 'rounded-2xl',
    card: 'rounded-xl',
    control: 'rounded-lg',
    pill: 'rounded-full',
  },
  spacing: {
    panelPadding: 'p-5 md:p-6',
    cardPadding: 'p-4',
    inputPadding: 'px-3 py-2',
    controlGap: 'gap-2.5',
  },
} as const;