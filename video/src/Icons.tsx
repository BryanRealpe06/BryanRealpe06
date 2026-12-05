import React from 'react';

// Iconos de línea (24x24) dibujados en amarillo, estilo de las piezas originales.
const P: Record<string, React.ReactNode> = {
  docEdit: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
      <path d="M14 3v5h5M14 3l5 5v3" />
      <path d="M8 10h5M8 14h3" />
      <path d="M18.5 13.5l2 2L15 21h-2v-2z" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18" />,
  scale: (
    <>
      <path d="M12 3v18M7 21h10M5 7h14M12 5" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <rect x="9" y="2.5" width="6" height="3" rx="1" />
      <path d="M8.5 10h7M8.5 13.5h7M8.5 17h5" />
    </>
  ),
  fileX: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M10 12l4 4M14 12l-4 4" />
    </>
  ),
  flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </>
  ),
  search: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="M14.5 14.5L21 21" />
    </>
  ),
  book: (
    <>
      <path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z" />
      <path d="M6 9h3M6 12h3M15 9h3M15 12h3" />
    </>
  ),
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 10" />
    </>
  ),
  fileCheck: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 14l2 2 4-4" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-4.5" />
    </>
  ),
  robot: (
    <>
      <rect x="4" y="8" width="16" height="11" rx="3" />
      <path d="M12 8V4.5M10.5 4h3M2 12v4M22 12v4" />
      <circle cx="9" cy="13" r="1.3" />
      <circle cx="15" cy="13" r="1.3" />
      <path d="M9.5 16.5h5" />
    </>
  ),
  workflow: (
    <>
      <rect x="2.5" y="9" width="5" height="6" rx="1.2" />
      <rect x="16.5" y="3" width="5" height="6" rx="1.2" />
      <rect x="16.5" y="15" width="5" height="6" rx="1.2" />
      <path d="M7.5 12h4M11.5 12V6h5M11.5 12v6h5" />
    </>
  ),
  trendUp: <path d="M3 20h18M4 16l5-5 4 3 7-7M15 7h5v5" />,
  alert: (
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v5M12 18v.01" />
    </>
  ),
  gauge: (
    <>
      <path d="M3.5 17a9 9 0 1 1 17 0" />
      <path d="M12 14l4.5-5M6 17h12" />
    </>
  ),
  shieldLock: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <rect x="9" y="11" width="6" height="5" rx="1" />
      <path d="M10.2 11V9.5a1.8 1.8 0 0 1 3.6 0V11" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V14M9 20V10M14 20v-7M19 20V6M3 21h18" />
      <path d="M4 10l5-4 5 3 6-5" />
    </>
  ),
  handshake: (
    <>
      <path d="M2 11l4-4 4 2 3-2 4 1 5 3" />
      <path d="M2 11l5 6 2-1 2 2 2-1 2 1 4-5M9 9l3 3M13 12l2 2" />
    </>
  ),
};

export type IconName = keyof typeof P;

const withDraw = (node: React.ReactNode, draw: number): React.ReactNode =>
  React.Children.map(node, (c) => {
    if (!React.isValidElement(c)) return c;
    const el = c as React.ReactElement<any>;
    if (el.type === React.Fragment) return withDraw(el.props.children, draw);
    return React.cloneElement(el, {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw});
  });

export const Icon: React.FC<{name: IconName; size: number; draw: number; color?: string}> = ({
  name,
  size,
  draw,
  color = '#F5B800',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    {withDraw(P[name], draw)}
  </svg>
);
