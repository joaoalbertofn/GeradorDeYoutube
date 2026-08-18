/**
 * Contextual Wes McDowell Style Thumbnail Generator
 * Generates crisp 16:9 (854x480) YouTube thumbnail Data URLs matching Wes McDowell's exact aesthetic:
 * - Rich contextual background photo (topic & niche relevant: studio, workspace, graphs, whiteboard)
 * - Dark high-contrast gradient overlay (#09090b)
 * - User's selfie photo prominently featured on the right side in a glowing portrait frame
 * - Bold impact headline text in Portuguese (uppercase white/yellow with drop shadow)
 * - YouTube play button icon and neon accents
 */

export interface ThumbnailGeneratorOptions {
  title: string;
  textOverlay?: string;
  niche?: string;
  userPhoto?: string | null;
  tag?: string;
  index?: number;
}

const TOPIC_BACKGROUNDS: Record<string, string[]> = {
  marketing: [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80', // Meeting/Strategy
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=800&q=80', // Laptop analytics
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80', // Presentation
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80', // Team/Client
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', // Planning desk
    'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80', // Whiteboard/Workspace
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', // Professional studio
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', // Growth charts
  ],
  financas: [
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1607863680198-23d4b2565df0?auto=format&fit=crop&w=800&q=80',
  ],
  saude: [
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  ],
  default: [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80',
  ],
};

export function generateThumbnailImageDataUrl(options: ThumbnailGeneratorOptions): string {
  const { title, textOverlay, niche = '', userPhoto, tag, index = 0 } = options;

  // Extract short uppercase text overlay in PT-BR
  let headline = (textOverlay || '').trim().toUpperCase();
  if (!headline) {
    const cleanTitle = title.replace(/^como /i, '').replace(/^o /i, '').replace(/^a /i, '');
    const words = cleanTitle.split(' ').slice(0, 3).join(' ').toUpperCase();
    headline = words || 'ESTRATÉGIA';
  }

  // Niche color accents & background selection
  const n = niche.toLowerCase();
  let category = 'default';
  let glowColor = '#ef4444'; // YouTube Red

  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) {
    category = 'financas';
    glowColor = '#10b981'; // Emerald Green
  } else if (n.includes('advoc') || n.includes('direito') || n.includes('trabalh')) {
    category = 'financas';
    glowColor = '#f59e0b'; // Amber / Gold
  } else if (n.includes('tecnol') || n.includes('program') || n.includes('dev')) {
    category = 'marketing';
    glowColor = '#3b82f6'; // Tech Blue
  } else if (n.includes('saúde') || n.includes('nutri') || n.includes('fit') || n.includes('emagre')) {
    category = 'saude';
    glowColor = '#14b8a6'; // Teal / Green
  } else if (n.includes('market') || n.includes('vendas') || n.includes('negóci') || n.includes('youtube')) {
    category = 'marketing';
    glowColor = '#ef4444';
  }

  const bgList = TOPIC_BACKGROUNDS[category] || TOPIC_BACKGROUNDS.default;
  
  // Topic keyword matching for smart background selection
  const titleLower = (title + ' ' + headline + ' ' + (tag || '')).toLowerCase();
  let bgIdx = Math.abs(index) % bgList.length;
  
  if (titleLower.includes('mito') || titleLower.includes('erro') || titleLower.includes('alerta') || titleLower.includes('cuidado')) {
    bgIdx = 0; // Strategy / Warning scene
  } else if (titleLower.includes('vendas') || titleLower.includes('cliente') || titleLower.includes('tráfego') || titleLower.includes('dinheiro')) {
    bgIdx = 1; // Analytics / Dashboard scene
  } else if (titleLower.includes('semana') || titleLower.includes('passo') || titleLower.includes('planej')) {
    bgIdx = 4; // Planning desk scene
  } else if (titleLower.includes('aula') || titleLower.includes('método') || titleLower.includes('prática') || titleLower.includes('aplicar')) {
    bgIdx = 5; // Whiteboard / Workspace scene
  } else if (titleLower.includes('masterclass') || titleLower.includes('guia') || titleLower.includes('definitivo')) {
    bgIdx = 6; // High-end Studio setup
  }

  const bgUrl = bgList[bgIdx];

  // Escape XML text
  const escapedHeadline = headline
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const escapedTag = (tag || 'ESTRATÉGIA')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // Handle user photo embedding if provided
  const photoSvgElement = userPhoto
    ? `<g transform="translate(540, 60)">
        <!-- Outer Glow Ring -->
        <rect x="-10" y="-10" width="275" height="360" rx="30" fill="none" stroke="${glowColor}" stroke-width="4" stroke-opacity="0.8" filter="url(#glowFilter)" />
        <rect x="0" y="0" width="255" height="340" rx="22" fill="#18181b" stroke="#ffffff" stroke-width="3" stroke-opacity="0.9" />
        <!-- User Selfie Image -->
        <clipPath id="userPhotoClip_${Math.abs(index)}">
          <rect x="0" y="0" width="255" height="340" rx="22" />
        </clipPath>
        <image href="${userPhoto}" x="0" y="0" width="255" height="340" preserveAspectRatio="xMidYMin slice" clip-path="url(#userPhotoClip_${Math.abs(index)})" />
      </g>`
    : `<g transform="translate(550, 80)">
        <rect x="0" y="0" width="240" height="300" rx="24" fill="#18181b" stroke="${glowColor}" stroke-width="3" />
        <circle cx="120" cy="110" r="50" fill="#3f3f46" />
        <path d="M40 270 C40 190 200 190 200 270 Z" fill="#3f3f46" />
      </g>`;

  // Break headline into 2 lines if longer than 12 chars
  const words = escapedHeadline.split(' ');
  let line1 = escapedHeadline;
  let line2 = '';
  if (words.length > 2 && escapedHeadline.length > 12) {
    const mid = Math.ceil(words.length / 2);
    line1 = words.slice(0, mid).join(' ');
    line2 = words.slice(mid).join(' ');
  }

  const svgString = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 854 480" width="854" height="480">
  <defs>
    <!-- Dark Studio Room Background Gradient -->
    <radialGradient id="studioGlow_${Math.abs(index)}" cx="65%" cy="40%" r="75%">
      <stop offset="0%" stop-color="${glowColor}" stop-opacity="0.45" />
      <stop offset="60%" stop-color="#0e0e11" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#050507" stop-opacity="0.98" />
    </radialGradient>

    <!-- Linear Overlay for High Contrast Text -->
    <linearGradient id="textShadowGrad_${Math.abs(index)}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.92" />
      <stop offset="55%" stop-color="#000000" stop-opacity="0.75" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.2" />
    </linearGradient>

    <!-- Glow Filter -->
    <filter id="glowFilter" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Drop Shadow Filter for Text -->
    <filter id="textDropShadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="4" dy="6" stdDeviation="4" flood-color="#000000" flood-opacity="0.95" />
    </filter>
  </defs>

  <!-- Contextual Background Image -->
  <image href="${bgUrl}" x="0" y="0" width="854" height="480" preserveAspectRatio="xMidYMid slice" />

  <!-- Dark Atmospheric Studio Ambient Glow Overlay -->
  <rect width="854" height="480" fill="url(#studioGlow_${Math.abs(index)})" />

  <!-- Left Side Text Contrast Gradient -->
  <rect width="580" height="480" fill="url(#textShadowGrad_${Math.abs(index)})" />

  <!-- Studio Ambient Wall Accent Glow -->
  <circle cx="670" cy="210" r="210" fill="${glowColor}" fill-opacity="0.25" filter="url(#glowFilter)" />

  <!-- User Photo / Expert Silhouette -->
  ${photoSvgElement}

  <!-- YouTube Tag Badge Top Left -->
  <g transform="translate(44, 44)">
    <rect x="0" y="0" width="140" height="34" rx="8" fill="#dc2626" />
    <text x="70" y="22" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="900" text-anchor="middle" letter-spacing="1">
      ${escapedTag}
    </text>
  </g>

  <!-- Main Headline Text (Wes McDowell Style) -->
  <g transform="translate(44, 175)" filter="url(#textDropShadow)">
    <text x="0" y="0" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Impact', 'Arial Black', sans-serif" font-size="52" font-weight="900" letter-spacing="-1">
      ${line1}
    </text>
    ${
      line2
        ? `<text x="0" y="62" fill="#facc15" font-family="-apple-system, BlinkMacSystemFont, 'Impact', 'Arial Black', sans-serif" font-size="52" font-weight="900" letter-spacing="-1">
            ${line2}
          </text>`
        : ''
    }
  </g>

  <!-- YouTube Play Button Icon Accent -->
  <g transform="translate(44, 385)" filter="url(#glowFilter)">
    <rect x="0" y="0" width="56" height="38" rx="10" fill="#dc2626" />
    <path d="M22 11L38 19L22 27V11Z" fill="#ffffff" />
  </g>
</svg>
`;

  return `data:image/svg+xml;base64,${Buffer.from(svgString).toString('base64')}`;
}
