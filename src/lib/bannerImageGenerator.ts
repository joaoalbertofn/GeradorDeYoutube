/**
 * Refined Pixel-Perfect Banner Image Generator
 * Generates pure static high-resolution image Data URLs (SVG/PNG) matching Wes McDowell & João Alberto's exact reference aesthetic:
 * - Solid matte dark background (#0a0a0c)
 * - Single-line centered headline: "Se inscreva para [desejo]"
 * - High-contrast YouTube Play button icon aligned right beside the headline
 * - Refined handwritten subtext note centered below in parentheses
 * - Zero heavy red blobs or blinking animations
 */

export interface BannerGeneratorOptions {
  sloganText: string; // e.g. "Se inscreva para conquistar seus próximos 100 clientes"
  subtextNote?: string; // e.g. "(Te mostro a estratégia exata para atrair vendas no automático)"
  niche?: string;
  accentColor?: string;
}

export function generateBannerImageDataUrl(options: BannerGeneratorOptions): string {
  const { sloganText, subtextNote, niche = '' } = options;

  // Ensure slogan starts cleanly with "Se inscreva para"
  let mainText = sloganText.trim();
  if (!mainText.toLowerCase().startsWith('se inscreva para') && !mainText.toLowerCase().startsWith('inscreva-se para')) {
    mainText = `Se inscreva para ${mainText.toLowerCase()}`;
  }

  const subNote = subtextNote || '(Te mostro a estratégia exata passo a passo)';

  const n = niche.toLowerCase();
  let glowColor = '#FF0000'; // Pure YouTube Red

  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) {
    glowColor = '#10B981';
  } else if (n.includes('advoc') || n.includes('direito') || n.includes('trabalh')) {
    glowColor = '#F59E0B';
  } else if (n.includes('tecnol') || n.includes('program') || n.includes('dev')) {
    glowColor = '#3B82F6';
  }

  // Escape XML text
  const escapedMainText = mainText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const escapedSubNote = subNote
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // Calculate approximate text length to position icon seamlessly beside headline
  const textLength = mainText.length;
  // X offset for icon relative to center (approx 12.5px per character at 46px font)
  const iconOffsetX = Math.min(Math.max(textLength * 12.5, 240), 750);

  // Generate crisp 2560x700 SVG Banner matching reference image 100%
  const svgString = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2560 700" width="2560" height="700">
  <defs>
    <!-- Tight Refined Neon Glow Filter -->
    <filter id="tightGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Refined Typography Styles -->
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700;800&amp;family=Caveat:wght@600&amp;display=swap');
      
      .headline-text {
        font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-weight: 800;
        fill: #FFFFFF;
        font-size: 46px;
        letter-spacing: -0.5px;
      }
      
      .subnote-text {
        font-family: 'Caveat', 'Comic Sans MS', cursive, sans-serif;
        font-weight: 600;
        fill: #B3B3B3;
        font-size: 38px;
        letter-spacing: 0.5px;
      }
    </style>
  </defs>

  <!-- Rich Matte Dark Background -->
  <rect width="2560" height="700" fill="#08080a" />

  <!-- Subtle Micro Grid Texture -->
  <g opacity="0.03" fill="none" stroke="#FFFFFF" stroke-width="1">
    <path d="M0 175H2560 M0 350H2560 M0 525H2560" />
    <path d="M640 0V700 M1280 0V700 M1920 0V700" />
  </g>

  <!-- Center Composition Container (Text + Subnote) -->
  <g transform="translate(1200, 310)" text-anchor="middle">
    <!-- Main Headline Text -->
    <text class="headline-text" x="0" y="0" text-anchor="middle">
      ${escapedMainText}
    </text>

    <!-- Secondary Handwritten Subnote in Parentheses -->
    <text class="subnote-text" x="0" y="65" text-anchor="middle">
      ${escapedSubNote}
    </text>
  </g>

  <!-- High-Contrast YouTube Icon Placed Seamlessly Beside Headline -->
  <g transform="translate(${1200 + iconOffsetX}, 265)">
    <!-- Soft Red Aura Ring behind icon -->
    <rect x="-12" y="-12" width="104" height="76" rx="24" fill="${glowColor}" opacity="0.5" filter="url(#tightGlow)" />
    
    <!-- Crisp Red YouTube Button Badge -->
    <rect x="0" y="0" width="80" height="54" rx="16" fill="#FF0000" />
    
    <!-- White Triangle Play Symbol -->
    <path d="M32 16L56 27L32 38V16Z" fill="#FFFFFF" />
  </g>
</svg>
  `.trim();

  // Convert SVG string to Data URL
  const encodedSvg = encodeURIComponent(svgString)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');

  return `data:image/svg+xml;charset=utf-8,${encodedSvg}`;
}

/**
 * Downloads a Banner Image Data URL as a high resolution PNG file
 */
export function downloadBannerAsPng(dataUrl: string, channelName: string = 'Canal_YouTube') {
  if (typeof window === 'undefined') return;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 2560;
    canvas.height = 700;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, 2560, 700);
      try {
        const pngUrl = canvas.toDataURL('image/png', 1.0);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `Capa_Banner_YouTube_${channelName.replace(/\s+/g, '_')}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (err) {
        // Fallback to direct SVG Data URL download
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `Capa_Banner_YouTube_${channelName.replace(/\s+/g, '_')}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }
  };
  img.src = dataUrl;
}
