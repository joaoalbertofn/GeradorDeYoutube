import { FormData, GeneratedChannel, VideoItem, VisualDirection } from '../types';

function cleanText(text: string): string {
  if (!text) return '';
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^(eu )?ajudo (a )?/i, '');
  cleaned = cleaned.replace(/^sou conhecido(a)? por (ajudar com )?/i, '');
  cleaned = cleaned.replace(/^meu cliente ideal (é|assistiu|tem|está)?\s*/i, '');
  cleaned = cleaned.replace(/^que\s+/i, '');
  cleaned = cleaned.replace(/^dizem que\s+/i, '');
  cleaned = cleaned.replace(/\.$/, '');
  return cleaned.trim();
}

function truncateClean(text: string, maxLen: number): string {
  const t = text.trim();
  if (t.length <= maxLen) return t;
  const slice = t.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.55 ? slice.slice(0, lastSpace) : slice).replace(/[,:;.\-]+$/, '').trim();
}

function clampTitle(title: string): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  return truncateClean(clean, 59);
}

export function getVisualDirectionByNiche(niche: string): VisualDirection {
  const n = (niche || '').toLowerCase();
  if (n.includes('saúde') || n.includes('saude') || n.includes('nutri') || n.includes('fit') || n.includes('emagre') || n.includes('médic') || n.includes('medic')) {
    return {
      paletteHex: '#10B981',
      secondaryHex: '#FACC15',
      lightingMood: 'Clean modern emerald and warm white studio rim light',
      studioStyle: 'Modern health specialist studio with dark matte backdrop and fresh emerald glow',
      nicheVisualMotifs: 'Minimalist nutrition/health icons, clean energy visuals, subtle glowing vitality accents',
    };
  }
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro') || n.includes('bolsa') || n.includes('patrim')) {
    return {
      paletteHex: '#10B981',
      secondaryHex: '#F59E0B',
      lightingMood: 'Luxury dark obsidian studio with golden-amber and emerald rim lighting',
      studioStyle: 'Executive financial studio with sleek glass depth and high-contrast key light',
      nicheVisualMotifs: 'Rising minimalist financial chart line, crisp gold/emerald glowing accents',
    };
  }
  if (n.includes('advoc') || n.includes('direito') || n.includes('juríd') || n.includes('jurid') || n.includes('trabalh')) {
    return {
      paletteHex: '#F59E0B',
      secondaryHex: '#FEF08A',
      lightingMood: 'Authoritative warm amber and deep charcoal library studio lighting',
      studioStyle: 'Prestige law office studio background with soft bokeh and dramatic key light',
      nicheVisualMotifs: 'Subtle scales of justice silhouette, legal documents in soft focus, gold accents',
    };
  }
  if (n.includes('odonto') || n.includes('dent') || n.includes('estét') || n.includes('estet')) {
    return {
      paletteHex: '#06B6D4',
      secondaryHex: '#FFFFFF',
      lightingMood: 'Crisp luminous cyan-white luxury clinical studio lighting',
      studioStyle: 'High-end dark slate aesthetic clinic backdrop with refined rim glow',
      nicheVisualMotifs: 'Clean diamond sparkle accents, sleek aesthetic reflection',
    };
  }
  if (n.includes('market') || n.includes('venda') || n.includes('negóci') || n.includes('negoci') || n.includes('youtube')) {
    return {
      paletteHex: '#EF4444',
      secondaryHex: '#FACC15',
      lightingMood: 'High-contrast crimson red and warm white YouTube studio rim lighting',
      studioStyle: 'Modern creator dark studio with depth bokeh and crisp key light',
      nicheVisualMotifs: 'Subtle glowing YouTube play accents, growth graph and directional visual cue',
    };
  }
  if (n.includes('tecnol') || n.includes('program') || n.includes('dev') || n.includes('soft') || /\b(ia|ti)\b/.test(n)) {
    return {
      paletteHex: '#3B82F6',
      secondaryHex: '#38BDF8',
      lightingMood: 'Cyber-clean cobalt blue and subtle cyan edge lighting on dark studio',
      studioStyle: 'Modern software engineer dark desk studio with soft monitor bokeh',
      nicheVisualMotifs: 'Subtle glowing code brackets, sleek dark tech UI elements in background',
    };
  }
  if (n.includes('produtiv') || n.includes('desenvolv') || n.includes('foco') || n.includes('rotina') || n.includes('gest')) {
    return {
      paletteHex: '#F97316',
      secondaryHex: '#FACC15',
      lightingMood: 'Warm amber-orange directional studio lighting on matte dark slate',
      studioStyle: 'Minimalist executive workspace with clean depth of field and high-contrast key light',
      nicheVisualMotifs: 'Minimalist focus timeline, clean calendar blocks, subtle amber glow',
    };
  }
  return {
    paletteHex: '#EF4444',
    secondaryHex: '#FACC15',
    lightingMood: 'High-contrast crimson red and warm white YouTube studio rim lighting',
    studioStyle: 'Modern creator dark studio with depth bokeh and crisp key light',
    nicheVisualMotifs: 'Subtle glowing authority emblem and directional visual cue',
  };
}

function getBannerIconConceptByNiche(niche: string): string {
  const n = (niche || '').toLowerCase();
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) return 'glowing upward financial chart arrow';
  if (n.includes('saúde') || n.includes('saude') || n.includes('nutri') || n.includes('emagre')) return 'minimalist glowing emerald leaf and heartbeat pulse';
  if (n.includes('advoc') || n.includes('direito') || n.includes('juríd')) return 'minimalist glowing golden scales of justice';
  if (n.includes('odonto') || n.includes('dent')) return 'minimalist glowing cyan sparkle diamond tooth emblem';
  if (n.includes('tecnol') || n.includes('program') || n.includes('dev')) return 'minimalist glowing electric blue code brackets';
  if (n.includes('produtiv') || n.includes('foco') || n.includes('rotina')) return 'minimalist glowing target compass icon';
  return 'glowing red YouTube play button icon';
}

export function generateChannelData(data: FormData): GeneratedChannel {
  const name = data.fullName.trim() || 'Especialista';
  const cleanHandle = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const handle = `@${cleanHandle || 'oficial'}`;
  const nicheLabel = (data.niche || 'Especialidade').trim();
  const nicheUpper = nicheLabel.toUpperCase();

  const rawSpec = data.specialization.trim();
  const rawPain = data.mainPain.trim();
  const rawDesire = data.mainDesire.trim();
  const rawKnown = data.knownFor.trim();
  const rawMyth = data.marketMyth.trim();
  const rawIdeal = data.idealClient.trim();

  const specClean = cleanText(rawSpec) || `resultados reais em ${nicheLabel}`;
  const painClean = cleanText(rawPain) || `os maiores bloqueios em ${nicheLabel}`;
  const desireClean = cleanText(rawDesire) || `transformar seus resultados em ${nicheLabel}`;
  const knownClean = cleanText(rawKnown) || `método prático em ${nicheLabel}`;
  const mythClean = cleanText(rawMyth) || `atalhos que não funcionam em ${nicheLabel}`;
  const idealClean = cleanText(rawIdeal) || `quem busca evoluir com método em ${nicheLabel}`;

  // Distill user's ACTUAL mainDesire into a crisp banner slogan (never overriding with unrelated marketing copy)
  let shortDesire = desireClean
    .replace(/^(se inscreva para|inscreva-se para)\s+/i, '')
    .replace(/^(ter|alcançar|conseguir|conquistar)\s+/i, (m) => m.toLowerCase());
  const firstClause = shortDesire.split(/[,.;\n]/)[0].trim();
  if (firstClause.length >= 10 && firstClause.length <= 48) {
    shortDesire = firstClause;
  } else {
    shortDesire = truncateClean(shortDesire, 46);
  }

  const startsWithVerb = /^(ter|alcançar|conseguir|conquistar|dominar|viver|eliminar|crescer|aumentar|reduzir|emagrecer|ganhar|construir|organizar|blindar|faturar|vender|reverter|transformar)/i.test(shortDesire);
  const bannerSubtitle = startsWithVerb
    ? `Se inscreva para ${shortDesire.charAt(0).toLowerCase()}${shortDesire.slice(1)}`
    : `Se inscreva para alcançar ${shortDesire.charAt(0).toLowerCase()}${shortDesire.slice(1)}`;

  const methodShort = truncateClean(knownClean, 48);
  const bannerNote = `(Te mostro na prática: ${methodShort.charAt(0).toLowerCase()}${methodShort.slice(1)})`;

  const visualDirection = getVisualDirectionByNiche(nicheLabel);
  const bannerIconConcept = getBannerIconConceptByNiche(nicheLabel);

  const descriptionShort = `Bem-vindo(a)! Eu sou ${name} e te ajudo a superar ${truncateClean(painClean, 60)} para alcançar ${truncateClean(desireClean, 60)}.`;

  const instaLine = data.instagram?.trim()
    ? `🌐 Instagram: ${data.instagram.trim()}`
    : `🌐 Instagram: @${cleanHandle}.oficial`;
  const siteLine = data.website?.trim()
    ? `🔗 Site oficial: ${data.website.trim()}`
    : `💼 Atendimento / Mentoria: linktr.ee/${cleanHandle}`;

  const descriptionFull =
    `Bem-vindo(a) ao meu canal oficial! Eu sou ${name}.\n\n` +
    `🚀 MEU POSICIONAMENTO ESTRATÉGICO:\n` +
    `${rawSpec ? (rawSpec.match(/^(eu|te|ajudo)/i) ? rawSpec : `Eu te ajudo a ${specClean}.`) : `Eu te ajudo a alcançar resultados consistentes em ${nicheLabel}.`}\n\n` +
    `📌 A GRANDE TRANSFORMAÇÃO QUE EU TE ENTREGO:\n` +
    `• Como eu te ajudo a resolver ${truncateClean(painClean, 90)}.\n` +
    `• O caminho prático para você alcançar ${truncateClean(desireClean, 90)}.\n` +
    `• A verdade direta desmistificando o mito: "${truncateClean(rawMyth || mythClean, 90)}".\n\n` +
    `🎯 PARA QUEM É ESTE CANAL:\n` +
    `Para você que é ${idealClean}.\n\n` +
    `💡 MEU DIFERENCIAL & METODOLOGIA:\n` +
    `Eu trabalho com ${knownClean}, sempre com foco em aplicação prática e resultados reais.\n\n` +
    `🔔 INSCREVA-SE E ATIVE O SININHO para receber minhas aulas novas toda semana!\n\n` +
    `📱 REDES SOCIAIS E CONTATO:\n` +
    `${instaLine}\n` +
    `📩 E-mail profissional: ${data.email || `contato@${cleanHandle}.com`}\n` +
    `${siteLine}`;

  const shortMyth = truncateClean(mythClean, 28);
  const shortPain = truncateClean(painClean, 26);
  const shortDesireTitle = truncateClean(desireClean, 28);
  const shortKnown = truncateClean(knownClean, 26);
  const shortNiche = truncateClean(nicheLabel, 22);

  // Niche-clean titles strictly derived from user's own inputs (NO hardcoded marketing/Instagram copy)
  const templates = [
    {
      title: clampTitle(`A Verdade Sobre ${shortMyth} Que Poucos Contam`),
      duration: '14:25',
      views: '6.890 visualizações',
      publishedAt: 'há 3 dias',
      tag: 'QUEBRA DE MITO',
      thumbnailTextPt: 'O GRANDE MITO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, expressive specialist on the right making a skeptical stop gesture, subtle glowing red warning symbol behind, ${visualDirection.studioStyle}, ${visualDirection.lightingMood}, clean dark negative space on the left half for typography, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Como Superar ${shortPain} Com Um Plano Simples`),
      duration: '18:10',
      views: '9.340 visualizações',
      publishedAt: 'há 1 semana',
      tag: 'SOLUÇÃO PRÁTICA',
      thumbnailTextPt: 'FIM DESSE ERRO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, confident specialist on the right looking directly at camera pointing toward an upward transformation visual, ${visualDirection.nicheVisualMotifs}, ${visualDirection.lightingMood}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Passo a Passo Para ${shortDesireTitle} Hoje`),
      duration: '21:04',
      views: '14.450 visualizações',
      publishedAt: 'há 2 semanas',
      tag: 'MÉTODO REVELADO',
      thumbnailTextPt: 'PASSO A PASSO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, charismatic specialist on the right with confident smile holding a clean glowing prop related to ${nicheLabel}, ${visualDirection.studioStyle}, ${visualDirection.lightingMood}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`5 Erros Que Travam Seus Resultados em ${shortNiche}`),
      duration: '15:48',
      views: '8.120 visualizações',
      publishedAt: 'há 3 semanas',
      tag: 'ALERTA',
      thumbnailTextPt: '5 ERROS FATAIS',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, specialist on the right with intense concerned expression warning the viewer, dramatic rim light in ${visualDirection.paletteHex}, ${visualDirection.studioStyle}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Na Prática: Como Aplico ${shortKnown}`),
      duration: '16:32',
      views: '11.980 visualizações',
      publishedAt: 'há 1 mês',
      tag: 'AULA PRÁTICA',
      thumbnailTextPt: 'MEU MÉTODO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, focused specialist on the right demonstrating a structured strategy in a sleek dark studio, ${visualDirection.nicheVisualMotifs}, ${visualDirection.lightingMood}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Por Que a Maioria Falha em ${shortNiche} (E Como Evitar)`),
      duration: '19:15',
      views: '10.730 visualizações',
      publishedAt: 'há 1 mês',
      tag: 'FAQ DO NICHO',
      thumbnailTextPt: 'NÃO FAÇA ISSO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, specialist on the right leaning forward revealing an insider secret with raised eyebrow, dramatic studio bokeh, ${visualDirection.lightingMood}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Do Zero ao Resultado: Estudo Real em ${shortNiche}`),
      duration: '13:50',
      views: '16.210 visualizações',
      publishedAt: 'há 2 meses',
      tag: 'CASE REAL',
      thumbnailTextPt: 'RESULTADO REAL',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, specialist on the right celebrating a breakthrough with a warm authoritative smile, glowing accent light in ${visualDirection.paletteHex}, ${visualDirection.studioStyle}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
    {
      title: clampTitle(`Masterclass Completa de ${shortNiche} Para Começar Bem`),
      duration: '32:12',
      views: '24.500 visualizações',
      publishedAt: 'há 2 meses',
      tag: 'MASTERCLASS',
      thumbnailTextPt: 'GUIA COMPLETO',
      imagePromptEn: `Cinematic 16:9 YouTube thumbnail scene for ${nicheLabel}, prestigious studio portrait of the specialist on the right in crisp studio key lighting with subtle ${visualDirection.nicheVisualMotifs} in the background, ${visualDirection.lightingMood}, clean dark negative space on the left half, photorealistic, strictly NO text or letters.`,
    },
  ];

  const videos: VideoItem[] = templates.map((item, idx) => ({
    id: idx + 1,
    title: item.title,
    views: item.views,
    publishedAt: item.publishedAt,
    duration: item.duration,
    thumbnailUrl: undefined,
    isThumbnailRevealed: false,
    thumbnailStatus: 'idle',
    thumbnailIsRealAI: false,
    tag: item.tag,
    thumbnailTextPt: item.thumbnailTextPt,
    imagePromptEn: item.imagePromptEn,
  }));

  return {
    channelName: `${name} | ${nicheUpper}`,
    handle,
    subscribers: '8,42 mil inscritos',
    videoCount: '52 vídeos',
    totalViews: '246.850 visualizações',
    joinedDate: 'Inscreveu-se em 18 de ago. de 2024',
    country: 'Brasil',
    email: data.email?.trim() || undefined,
    website: data.website?.trim() || undefined,
    instagram: data.instagram?.trim() || undefined,
    descriptionShort,
    descriptionFull,
    bannerTitle: `${name.toUpperCase()} | ${nicheUpper}`,
    bannerSubtitle,
    bannerNote,
    bannerAccentColor: visualDirection.paletteHex,
    bannerIconConcept,
    bannerImagePromptEn: `Minimalist matte dark studio YouTube banner visual emblem: single glowing ${bannerIconConcept}, neon ${visualDirection.paletteHex} ambient aura on pure matte charcoal #09090B background, ultra-clean vector-like 3D icon, strictly NO text.`,
    bannerUrl: undefined,
    bannerStatus: 'idle',
    bannerIsRealAI: false,
    bannerGradient: getGradientByNiche(nicheLabel),
    visualDirection,
    isRealAI: false,
    videos,
  };
}

export function getGradientByNiche(niche: string): string {
  const n = (niche || '').toLowerCase();
  if (n.includes('saúde') || n.includes('saude') || n.includes('nutri') || n.includes('fit') || n.includes('emagre')) {
    return 'from-emerald-950 via-teal-950 to-neutral-950';
  }
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) {
    return 'from-amber-950 via-emerald-950 to-neutral-950';
  }
  if (n.includes('advoc') || n.includes('direito') || n.includes('juríd')) {
    return 'from-amber-950 via-stone-900 to-neutral-950';
  }
  if (n.includes('tecnologia') || n.includes('program') || n.includes('dev')) {
    return 'from-blue-950 via-cyan-950 to-neutral-950';
  }
  if (n.includes('odonto') || n.includes('dent')) {
    return 'from-cyan-950 via-slate-900 to-neutral-950';
  }
  return 'from-red-950 via-neutral-900 to-black';
}
