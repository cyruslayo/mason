const encodeSvg = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const makeGradientCover = (
  title: string,
  subtitle: string,
  c1: string,
  c2: string,
): string =>
  encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <circle cx="640" cy="110" r="140" fill="rgba(255,255,255,0.08)"/>
      <circle cx="160" cy="360" r="110" fill="rgba(255,255,255,0.06)"/>
      <text x="48" y="340" font-family="system-ui, sans-serif" font-size="36" font-weight="600" fill="#ffffff">${title}</text>
      <text x="48" y="384" font-family="ui-monospace, monospace" font-size="18" fill="rgba(255,255,255,0.75)">${subtitle}</text>
    </svg>`,
  );

export const makeAvatarSvg = (initials: string, bg: string): string =>
  encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
      <rect width="96" height="96" rx="48" fill="${bg}"/>
      <text x="48" y="56" text-anchor="middle" font-family="system-ui, sans-serif" font-size="32" font-weight="600" fill="#ffffff">${initials}</text>
    </svg>`,
  );

export const DEMO_AVATAR_A = makeAvatarSvg('CL', '#5e6ad2');
export const DEMO_AVATAR_B = makeAvatarSvg('AK', '#10b981');
export const DEMO_AVATAR_C = makeAvatarSvg('MR', '#f59e0b');

export const DEMO_COVER_1 = makeGradientCover('Precision Darkroom', 'OKLCH Surface Tokens', '#111827', '#4f46e5');
export const DEMO_COVER_2 = makeGradientCover('Kinetic Motion', 'Interruptible Springs', '#0f172a', '#059669');
export const DEMO_COVER_3 = makeGradientCover('Agentic A2UI', 'Semantic State Grammar', '#1e1b4b', '#0284c7');
export const DEMO_POSTER = makeGradientCover('Mason Reel', '108 Web Components · Zero Runtime Deps', '#08090a', '#5e6ad2');
