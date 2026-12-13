/**
 * Official YouTube 2560x1440 Banner Canvas Compositor
 *
 * Strictly obeys YouTube Studio banner specifications:
 * - Full canvas: 2560 x 1440 px (TV / full resolution upload)
 * - Safe area (all devices: desktop + mobile): centered 1546 x 423 px band (y: 508..931)
 * - Uses real loaded Google Fonts ('Inter' + 'Caveat') via document.fonts.ready
 * - Uses exact ctx.measureText() geometry so headline + glowing niche/AI icon never collide
 */

export interface BannerCompositeOptions {
  sloganText: string;
  subtextNote?: string;
  niche?: string;
  accentColor?: string;
  aiIconDataUrl?: string | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function detectNicheIconType(niche: string): 'finance' | 'health' | 'law' | 'dental' | 'tech' | 'productivity' | 'youtube' {
  const n = (niche || '').toLowerCase();
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro') || n.includes('patrim')) return 'finance';
  if (n.includes('saúde') || n.includes('saude') || n.includes('nutri') || n.includes('fit') || n.includes('emagre')) return 'health';
  if (n.includes('advoc') || n.includes('direito') || n.includes('juríd') || n.includes('trabalh')) return 'law';
  if (n.includes('odonto') || n.includes('dent') || n.includes('sorriso')) return 'dental';
  if (n.includes('tecnol') || n.includes('program') || n.includes('dev') || n.includes('soft')) return 'tech';
  if (n.includes('produtiv') || n.includes('desenvolv') || n.includes('foco') || n.includes('rotina')) return 'productivity';
  return 'youtube';
}

function drawNicheVectorIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  accentColor: string,
  niche: string
) {
  const type = detectNicheIconType(niche);
  const half = size / 2;

  ctx.save();
  // Ambient neon aura behind icon
  const aura = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, size * 1.15);
  aura.addColorStop(0, `${accentColor}77`);
  aura.addColorStop(0.55, `${accentColor}22`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 1.15, 0, Math.PI * 2);
  ctx.fill();

  if (type === 'youtube') {
    const w = size * 1.18;
    const h = size * 0.82;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#FF0033';
    drawRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, 24);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.12, cy - h * 0.24);
    ctx.lineTo(cx + w * 0.22, cy);
    ctx.lineTo(cx - w * 0.12, cy + h * 0.24);
    ctx.closePath();
    ctx.fill();
  } else {
    // Sleek dark glass emblem badge with niche accent rim
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#121218';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, cx - half, cy - half, size, size, 26);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'finance') {
      // Rising trend chart with arrow
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.26, cy + size * 0.2);
      ctx.lineTo(cx - size * 0.06, cy + size * 0.02);
      ctx.lineTo(cx + size * 0.06, cy + size * 0.1);
      ctx.lineTo(cx + size * 0.26, cy - size * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.1, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.26, cy - size * 0.2);
      ctx.lineTo(cx + size * 0.26, cy - size * 0.04);
      ctx.stroke();
    } else if (type === 'health') {
      // Vitality heartbeat pulse line
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.3, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.14, cy + size * 0.02);
      ctx.lineTo(cx - size * 0.05, cy - size * 0.22);
      ctx.lineTo(cx + size * 0.06, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.15, cy + size * 0.02);
      ctx.lineTo(cx + size * 0.3, cy + size * 0.02);
      ctx.stroke();
    } else if (type === 'law') {
      // Minimalist scales of justice
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.26);
      ctx.lineTo(cx, cy + size * 0.24);
      ctx.moveTo(cx - size * 0.18, cy + size * 0.24);
      ctx.lineTo(cx + size * 0.18, cy + size * 0.24);
      ctx.moveTo(cx - size * 0.26, cy - size * 0.12);
      ctx.lineTo(cx + size * 0.26, cy - size * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - size * 0.22, cy + size * 0.04, size * 0.09, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + size * 0.22, cy + size * 0.04, size * 0.09, 0, Math.PI);
      ctx.stroke();
    } else if (type === 'dental') {
      // Sparkling star / aesthetic diamond
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.28);
      ctx.quadraticCurveTo(cx, cy, cx + size * 0.28, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + size * 0.28);
      ctx.quadraticCurveTo(cx, cy, cx - size * 0.28, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - size * 0.28);
      ctx.fill();
    } else if (type === 'tech') {
      // Crisp code brackets </>
      ctx.font = `800 ${Math.round(size * 0.42)}px "Inter", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('</>', cx, cy + 2);
    } else {
      // Productivity target bullseye
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export async function compositeBannerCanvas(
  options: BannerCompositeOptions
): Promise<string> {
  if (typeof window === 'undefined') {
    return '';
  }

  const {
    sloganText,
    subtextNote = '(Te mostro a estratégia exata passo a passo)',
    niche = '',
    accentColor = '#FF0033',
    aiIconDataUrl,
  } = options;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore
  }

  // Official YouTube Banner Resolution: 2560 x 1440
  // Universal Safe Area (Desktop + Mobile): 1546 x 423 centered at (1280, 720)
  const W = 2560;
  const H = 1440;
  const SAFE_W = 1440; // slightly inset from 1546 for breathing room
  const CENTER_X = W / 2;
  const CENTER_Y = H / 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Rich Matte Dark Studio Background (#08080A)
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, W, H);

  // Subtle radial studio depth glow in center
  const bgGlow = ctx.createRadialGradient(CENTER_X, CENTER_Y, 60, CENTER_X, CENTER_Y, 980);
  bgGlow.addColorStop(0, `${accentColor}16`);
  bgGlow.addColorStop(0.5, 'rgba(18, 18, 24, 0.28)');
  bgGlow.addColorStop(1, 'rgba(8, 8, 10, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, W, H);

  // Ultra-subtle geometric grid texture
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 160) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Measure Headline + Icon together so they sit perfectly centered in Safe Area
  let mainText = sloganText.trim();
  if (!/^(se inscreva para|inscreva-se para)/i.test(mainText)) {
    mainText = `Se inscreva para ${mainText.charAt(0).toLowerCase()}${mainText.slice(1)}`;
  }

  const cleanSubnote = subtextNote.trim().startsWith('(')
    ? subtextNote.trim()
    : `(${subtextNote.trim() || 'Te mostro o método exato passo a passo'})`;

  const iconSize = 116;
  const iconGap = 36;

  // Dynamically size main headline to fit comfortably inside safe width alongside the icon
  let headlineSize = 62;
  let textWidth = 0;
  while (headlineSize >= 36) {
    ctx.font = `800 ${headlineSize}px "Inter", system-ui, -apple-system, sans-serif`;
    textWidth = ctx.measureText(mainText).width;
    if (textWidth + iconGap + iconSize <= SAFE_W) break;
    headlineSize -= 2;
  }

  const totalRowWidth = textWidth + iconGap + iconSize;
  const rowStartX = CENTER_X - totalRowWidth / 2;
  const headlineY = CENTER_Y - 14;

  // 3. Draw Headline with subtle emphasis (matching reference aesthetic)
  ctx.save();
  ctx.font = `800 ${headlineSize}px "Inter", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 18;
  ctx.fillText(mainText, rowStartX, headlineY);
  ctx.restore();

  // 4. Draw Glowing Niche / AI Icon aligned directly right of the headline
  const iconCenterX = rowStartX + textWidth + iconGap + iconSize / 2;
  const iconCenterY = headlineY;

  let drewAIIcon = false;
  if (aiIconDataUrl) {
    const aiIconImg = await loadImage(aiIconDataUrl);
    if (aiIconImg) {
      ctx.save();
      // Soft radial glow behind AI icon
      const aura = ctx.createRadialGradient(iconCenterX, iconCenterY, 16, iconCenterX, iconCenterY, iconSize * 1.05);
      aura.addColorStop(0, `${accentColor}66`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(iconCenterX, iconCenterY, iconSize * 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Blend AI dark-background icon seamlessly with rounded mask
      const drawSize = iconSize * 1.18;
      drawRoundedRect(
        ctx,
        iconCenterX - drawSize / 2,
        iconCenterY - drawSize / 2,
        drawSize,
        drawSize,
        24
      );
      ctx.clip();
      ctx.globalCompositeOperation = 'lighten';
      ctx.drawImage(
        aiIconImg,
        iconCenterX - drawSize / 2,
        iconCenterY - drawSize / 2,
        drawSize,
        drawSize
      );
      ctx.restore();
      drewAIIcon = true;
    }
  }

  if (!drewAIIcon) {
    drawNicheVectorIcon(ctx, iconCenterX, iconCenterY, iconSize, accentColor, niche);
  }

  // 5. Draw Handwritten Subnote Centered Underneath (real Caveat font, uppercase like reference)
  let subSize = 52;
  while (subSize >= 30) {
    ctx.font = `700 ${subSize}px "Caveat", cursive, sans-serif`;
    if (ctx.measureText(cleanSubnote.toUpperCase()).width <= SAFE_W * 0.92) break;
    subSize -= 2;
  }

  ctx.save();
  ctx.font = `700 ${subSize}px "Caveat", cursive, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#D4D4D8';
  ctx.fillText(cleanSubnote.toUpperCase(), CENTER_X, headlineY + 94);
  ctx.restore();

  return canvas.toDataURL('image/png', 1.0);
}

export function downloadBannerPng(dataUrl: string, channelName = 'Canal_YouTube') {
  if (typeof window === 'undefined' || !dataUrl) return;
  const safeName = channelName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .slice(0, 40);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `Banner_YouTube_${safeName || 'Canal'}_2560x1440.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
