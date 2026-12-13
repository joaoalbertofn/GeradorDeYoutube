/**
 * High-DPI 1280x720 YouTube Thumbnail Canvas Compositor
 *
 * Works in two modes seamlessly:
 * 1. Hybrid AI Mode (isRealAIScene = true): Takes the photorealistic 16:9 AI-generated scene
 *    (expert on right + clean dark negative space on left) and renders razor-sharp, typo-free
 *    Brazilian Portuguese typography + pillar badge directly onto a crisp 1280x720 PNG.
 * 2. Studio Fallback Mode (isRealAIScene = false): Composites a depth-of-field blurred niche
 *    backdrop + ambient studio spotlight + softly rim-lit expert portrait + crisp typography.
 */

export interface ThumbnailCompositeOptions {
  baseImageUrl: string;
  isRealAIScene: boolean;
  headlinePt: string;
  tag: string;
  accentColor?: string;
  secondaryColor?: string;
  userPhoto?: string | null;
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

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusY = 0.5
) {
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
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

function splitHeadlineIntoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['MÉTODO REVELADO'];
  if (words.length === 1) return [words[0]];

  // If 2-3 short words, prefer 2 impactful stacked lines (YouTube high-CTR style)
  if (words.length === 2) {
    return [words[0], words[1]];
  }

  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // If everything fit on 1 line with 3+ words, split into 2 punchy balanced lines
  if (lines.length === 1 && words.length >= 3) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }

  return lines.slice(0, 3);
}

export async function compositeThumbnailCanvas(
  options: ThumbnailCompositeOptions
): Promise<string> {
  if (typeof window === 'undefined') {
    return options.baseImageUrl;
  }

  const {
    baseImageUrl,
    isRealAIScene,
    headlinePt,
    tag,
    accentColor = '#DC2626',
    secondaryColor = '#FACC15',
    userPhoto,
  } = options;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // proceed with available fonts
  }

  const W = 1280;
  const H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseImageUrl;

  // 1. Base Studio Background
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, W, H);

  const bgImg = await loadImage(baseImageUrl);
  if (bgImg) {
    if (isRealAIScene) {
      // Full-bleed crisp AI generated scene
      drawCover(ctx, bgImg, 0, 0, W, H, 0.35);
    } else {
      // Soft studio depth-of-field blur for fallback stock backdrop
      ctx.save();
      ctx.filter = 'blur(5px) brightness(0.45) contrast(1.15)';
      drawCover(ctx, bgImg, -20, -20, W + 40, H + 40, 0.5);
      ctx.restore();
    }
  }

  // 2. Cinematic Contrast Gradients (protecting typography readability on the left)
  const leftGrad = ctx.createLinearGradient(0, 0, W * 0.78, 0);
  if (isRealAIScene) {
    leftGrad.addColorStop(0, 'rgba(5, 5, 8, 0.88)');
    leftGrad.addColorStop(0.42, 'rgba(5, 5, 8, 0.62)');
    leftGrad.addColorStop(0.75, 'rgba(5, 5, 8, 0.12)');
    leftGrad.addColorStop(1, 'rgba(5, 5, 8, 0)');
  } else {
    leftGrad.addColorStop(0, 'rgba(6, 6, 9, 0.94)');
    leftGrad.addColorStop(0.5, 'rgba(6, 6, 9, 0.78)');
    leftGrad.addColorStop(1, 'rgba(6, 6, 9, 0.35)');
  }
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle bottom vignette
  const bottomGrad = ctx.createLinearGradient(0, H * 0.65, 0, H);
  bottomGrad.addColorStop(0, 'rgba(0,0,0,0)');
  bottomGrad.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, H * 0.65, W, H * 0.35);

  // 3. Fallback-Only Expert Studio Portrait (when AI did not already blend the person)
  if (!isRealAIScene) {
    // Studio ambient rim glow behind portrait area
    const radialGlow = ctx.createRadialGradient(970, 350, 40, 970, 350, 360);
    radialGlow.addColorStop(0, `${accentColor}66`);
    radialGlow.addColorStop(0.55, `${accentColor}1F`);
    radialGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radialGlow;
    ctx.fillRect(550, 0, 730, H);

    if (userPhoto) {
      const portrait = await loadImage(userPhoto);
      if (portrait) {
        const px = 770;
        const py = 54;
        const pw = 456;
        const ph = 612;

        // Soft studio glow border
        ctx.save();
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 42;
        ctx.strokeStyle = `${accentColor}AA`;
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, px, py, pw, ph, 36);
        ctx.stroke();
        ctx.restore();

        // Clipped crisp portrait
        ctx.save();
        drawRoundedRect(ctx, px, py, pw, ph, 36);
        ctx.clip();
        drawCover(ctx, portrait, px, py, pw, ph, 0.2);

        // Subtle inner rim vignette to blend into dark studio
        const innerFade = ctx.createLinearGradient(px, py + ph * 0.65, px, py + ph);
        innerFade.addColorStop(0, 'rgba(0,0,0,0)');
        innerFade.addColorStop(1, 'rgba(5,5,8,0.65)');
        ctx.fillStyle = innerFade;
        ctx.fillRect(px, py, pw, ph);
        ctx.restore();

        // Crisp subtle rim highlight
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, px, py, pw, ph, 36);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 4. Pillar Badge Top-Left
  const cleanTag = (tag || 'ESTRATÉGIA').trim().toUpperCase().slice(0, 26);
  ctx.save();
  ctx.font = '800 24px "Montserrat", "Inter", system-ui, sans-serif';
  const tagTextW = ctx.measureText(cleanTag).width;
  const pillW = tagTextW + 40;
  const pillH = 48;
  const pillX = 64;
  const pillY = 64;

  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = accentColor;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(cleanTag, pillX + 20, pillY + pillH / 2 + 1);
  ctx.restore();

  // 5. High-Impact Multi-Line PT-BR Typography (Left Side)
  const textAreaX = 64;
  const maxTextW = 630;
  const cleanHeadline = (headlinePt || 'MÉTODO REVELADO').trim().toUpperCase();

  // Dynamically size font to fill the left column boldly without overflow
  let fontSize = 104;
  let lines: string[] = [];
  while (fontSize >= 56) {
    ctx.font = `900 ${fontSize}px "Montserrat", "Inter", "Arial Black", sans-serif`;
    lines = splitHeadlineIntoLines(ctx, cleanHeadline, maxTextW);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest <= maxTextW && lines.length <= 3) break;
    fontSize -= 6;
  }

  const lineHeight = Math.round(fontSize * 1.12);
  const totalTextHeight = lines.length * lineHeight;
  const startY = Math.max(210, Math.round((H - totalTextHeight) / 2) + Math.round(fontSize * 0.42));

  // Accent vertical bar beside text for modern editorial polish
  ctx.save();
  ctx.fillStyle = accentColor;
  drawRoundedRect(ctx, 40, startY - fontSize * 0.72, 10, totalTextHeight + 8, 5);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.font = `900 ${fontSize}px "Montserrat", "Inter", "Arial Black", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';

  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    const isHighlightLine = lines.length > 1 && idx === lines.length - 1;

    // Deep drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;

    // Dark stroke for razor-sharp readability at YouTube mobile scale
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.lineWidth = Math.max(8, Math.round(fontSize * 0.11));
    ctx.strokeText(line, textAreaX, y);

    // Crisp fill
    ctx.fillStyle = isHighlightLine ? secondaryColor : '#FFFFFF';
    ctx.fillText(line, textAreaX, y);
  });
  ctx.restore();

  try {
    return canvas.toDataURL('image/png', 0.95);
  } catch {
    return baseImageUrl;
  }
}

export function downloadThumbnailAsPng(dataUrl: string, title = 'Thumbnail_YouTube') {
  if (typeof window === 'undefined' || !dataUrl) return;
  const safeName = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .slice(0, 40);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `Thumbnail_${safeName || 'Video'}_1280x720.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
