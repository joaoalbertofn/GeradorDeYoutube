import { FormData, GeneratedChannel, VideoItem } from '../types';
import { generateBannerImageDataUrl } from './bannerImageGenerator';

import { generateThumbnailImageDataUrl } from './thumbnailImageGenerator';

// Unsplash high quality curated photos per niche (kept as fallback reference)
const NICHE_IMAGES: Record<string, string[]> = {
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
  marketing: [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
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
  ]
};

/**
 * Intelligent Helper to clean and sanitize user responses.
 * When users type full sentences like "Eu ajudo profissionais a atrair novos clientes...",
 * this extracts core phrases for headlines and titles without grammar issues.
 */
function cleanText(text: string): string {
  if (!text) return '';
  let cleaned = text.trim();
  // Remove common starting phrases
  cleaned = cleaned.replace(/^eu ajudo (a )?/i, '');
  cleaned = cleaned.replace(/^sou conhecido(a)? por (ajudar com )?/i, '');
  cleaned = cleaned.replace(/^meu cliente ideal (é|assistiu|tem|está)?/i, '');
  cleaned = cleaned.replace(/^é necessário /i, '');
  cleaned = cleaned.replace(/^é preciso /i, '');
  cleaned = cleaned.replace(/\.$/, ''); // remove trailing dot
  return cleaned;
}

export function generateChannelData(data: FormData): GeneratedChannel {
  const name = data.fullName.trim() || 'Especialista';
  const cleanHandle = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const handle = `@${cleanHandle || 'oficial'}`;

  const nicheLower = data.niche.toLowerCase();
  let imageCategory = 'default';
  if (nicheLower.includes('saúde') || nicheLower.includes('nutri') || nicheLower.includes('fit') || nicheLower.includes('emagre')) {
    imageCategory = 'saude';
  } else if (nicheLower.includes('finan') || nicheLower.includes('invest') || nicheLower.includes('dinheiro')) {
    imageCategory = 'financas';
  } else if (nicheLower.includes('market') || nicheLower.includes('vendas') || nicheLower.includes('negóci') || nicheLower.includes('youtube')) {
    imageCategory = 'marketing';
  }

  const images = NICHE_IMAGES[imageCategory] || NICHE_IMAGES.default;

  // Clean and extract short core concepts from full detailed user answers
  const rawSpec = data.specialization.trim();
  const rawPain = data.mainPain.trim();
  const rawDesire = data.mainDesire.trim();
  const rawKnown = data.knownFor.trim();
  const rawMyth = data.marketMyth.trim();
  const rawIdeal = data.idealClient.trim();

  const specClean = cleanText(rawSpec) || 'Vendas e Clientes no Digital';
  const painClean = cleanText(rawPain) || 'falta de clientes e vendas';
  const desireClean = cleanText(rawDesire) || 'agenda lotada e vendas diárias no automático';
  const knownClean = cleanText(rawKnown) || 'estratégias práticas voltadas para conversão real';
  const mythClean = cleanText(rawMyth) || 'estar em todas as redes sociais ao mesmo tempo';
  const idealClean = cleanText(rawIdeal) || 'profissionais e experts com método validado';

  // Intelligent Banner Slogan distillation following strict formula: "Se inscreva para [desejo]"
  let shortDesirePhrase = cleanText(rawDesire);
  if (shortDesirePhrase.length > 45) {
    const firstClause = shortDesirePhrase.split(/[,.;\n]|\be\b/i)[0].trim();
    if (firstClause.length >= 8 && firstClause.length <= 45) {
      shortDesirePhrase = firstClause;
    } else {
      shortDesirePhrase = shortDesirePhrase.slice(0, 40).trim() + '...';
    }
  }

  // Clean starting prefixes
  shortDesirePhrase = shortDesirePhrase.replace(/^se inscreva para /i, '');
  shortDesirePhrase = shortDesirePhrase.replace(/^inscreva-se para /i, '');
  shortDesirePhrase = shortDesirePhrase.replace(/^ter /i, '');
  shortDesirePhrase = shortDesirePhrase.replace(/^alcançar /i, '');
  shortDesirePhrase = shortDesirePhrase.replace(/^conseguir /i, '');

  let bannerSubtitle = `Se inscreva para ${shortDesirePhrase.toLowerCase()}`;
  let bannerNote = '(Te mostro a estratégia exata para alcançar esse objetivo)';

  if (nicheLower.includes('market') || nicheLower.includes('venda') || nicheLower.includes('negóci') || nicheLower.includes('youtube')) {
    bannerSubtitle = `Se inscreva para conquistar seus próximos 100 clientes`;
    bannerNote = '(Te mostro a estratégia exata para atrair vendas no automático)';
  } else if (nicheLower.includes('saúde') || nicheLower.includes('nutri') || nicheLower.includes('fit') || nicheLower.includes('emagre')) {
    bannerSubtitle = `Se inscreva para perder 10kg em 90 dias`;
    bannerNote = '(Sem passar fome e sem dietas malucas)';
  } else if (nicheLower.includes('finan') || nicheLower.includes('invest') || nicheLower.includes('dinheiro')) {
    bannerSubtitle = `Se inscreva para se aposentar em 12 meses`;
    bannerNote = '(Construindo sua renda passiva com dividendos mensais)';
  } else if (nicheLower.includes('tecnologia') || nicheLower.includes('program') || nicheLower.includes('dev')) {
    bannerSubtitle = `Se inscreva para conquistar uma vaga remota`;
    bannerNote = '(Te ensino os projetos exatos cobrados no mercado)';
  }

  const bannerTitle = bannerSubtitle;

  const descriptionShort = `Bem-vindo(a)! Eu sou ${name}, especialista em te ajudar a superar ${painClean} e alcançar ${desireClean} através do YouTube.`;
  
  const descriptionFull = `Bem-vindo(a) ao meu canal oficial! Eu sou ${name}.\n\n` +
    `🚀 MEU POSICIONAMENTO ESTRATÉGICO:\n` +
    `"${rawSpec.startsWith('Eu') || rawSpec.startsWith('Te') ? rawSpec : 'Te ajudo a ' + specClean.toLowerCase() + ' através de vídeos estratégicos no YouTube.'}"\n\n` +
    `📌 A GRANDE TRANSFORMAÇÃO QUE TE ENTREGO:\n` +
    `• Como eu te ajudo a sair da ${painClean} e construir uma esteira de vendas diárias.\n` +
    `• O caminho prático para você alcançar ${desireClean}.\n` +
    `• A verdade nua e crua desmistificando o mito: "${rawMyth || mythClean}".\n\n` +
    `🎯 PARA QUEM É ESTE CANAL:\n` +
    `${rawIdeal || idealClean}\n\n` +
    `💡 MEU DIFERENCIAL & METODOLOGIA:\n` +
    `${rawKnown || 'Possuo uma metodologia prática focada em conversão e resultados reais, sem enrolação e sem métricas de vaidade.'}\n\n` +
    `🔔 INSCREVA-SE E ATIVE O SININHO para receber vídeos novos todas as semanas!\n\n` +
    `📱 REDES SOCIAIS E CONTATO:\n` +
    `🌐 Instagram: @${cleanHandle}.oficial\n` +
    `📩 E-mail profissional: ${data.email || 'contato@' + cleanHandle + '.com'}\n` +
    `💼 Agende uma Mentoria: linktr.ee/${cleanHandle}`;

  // 8 magnetic titles customized specifically with the user's detailed answers
  const titlesTemplates = [
    { title: `O Maior Mito Revelado: "${mythClean.slice(0, 50)}" (Por Que 90% Erram?)`, duration: '14:25', views: '3.892 visualizações', publishedAt: 'há 3 dias', tag: 'ALERTA DE MERCADO', thumbnailTextPt: 'O GRANDE ERRO' },
    { title: `Como Resolver a ${painClean.slice(0, 45)} Publicando Apenas 1 Vídeo Por Semana`, duration: '18:10', views: '7.340 visualizações', publishedAt: 'há 1 semana', tag: 'ESTRATÉGIA COMPROVADA', thumbnailTextPt: '1 VÍDEO POR SEMANA' },
    { title: `O Passo a Passo Para ${desireClean.slice(0, 50)} Sem Gastar Com Tráfego Pago`, duration: '22:04', views: '14.450 visualizações', publishedAt: 'há 2 semanas', tag: 'MÉTODO REVELADO', thumbnailTextPt: 'SEM TRÁFEGO PAGO' },
    { title: `Quais Vídeos Realmente Trazem Clientes de Verdade (E Não Só Visualizações)?`, duration: '15:48', views: '8.120 visualizações', publishedAt: 'há 3 semanas', tag: 'VENDAS DIRETAS', thumbnailTextPt: 'CLIENTES REAIS' },
    { title: `Como Aplicar o Método: ${knownClean.slice(0, 40)} No Seu Negócio Hoje`, duration: '16:32', views: '11.980 visualizações', publishedAt: 'há 1 mês', tag: 'AULA PRÁTICA', thumbnailTextPt: 'MÉTODO NA PRÁTICA' },
    { title: `O Perfil de Cliente Ideal Que Compra No Primeiro Vídeo (Como Atrair?)`, duration: '20:15', views: '9.730 visualizações', publishedAt: 'há 1 mês', tag: 'CASE DE SUCESSO', thumbnailTextPt: 'CLIENTE IDEAL' },
    { title: `Como Ter Clientes Batendo Na Sua Porta Sem Ficar Refém do Instagram`, duration: '13:50', views: '16.210 visualizações', publishedAt: 'há 2 meses', tag: 'POSICIONAMENTO', thumbnailTextPt: 'SEM INSTAGRAM' },
    { title: `Masterclass: O Guia Definitivo do YouTube Para Atrair Vendas No Automático`, duration: '34:12', views: '28.500 visualizações', publishedAt: 'há 2 meses', tag: 'MASTERCLASS', thumbnailTextPt: 'GUIA DEFINITIVO' },
  ];

  const videos: VideoItem[] = titlesTemplates.map((item, idx) => ({
    id: idx + 1,
    title: item.title,
    views: item.views,
    publishedAt: item.publishedAt,
    duration: item.duration,
    thumbnailUrl: generateThumbnailImageDataUrl({
      title: item.title,
      textOverlay: item.thumbnailTextPt,
      niche: data.niche,
      userPhoto: data.profilePhoto,
      tag: item.tag,
      index: idx,
    }),
    isThumbnailRevealed: false,
    tag: item.tag,
    thumbnailTextPt: item.thumbnailTextPt,
  }));

  const bannerUrl = generateBannerImageDataUrl({
    sloganText: bannerSubtitle,
    subtextNote: bannerNote,
    niche: data.niche,
  });

  return {
    channelName: name,
    handle,
    subscribers: '3,48 mil inscritos',
    videoCount: '52 vídeos',
    totalViews: '136.850 visualizações',
    joinedDate: '18 de ago. de 2025',
    country: 'Brasil',
    email: data.email,
    website: data.website?.trim() || undefined,
    instagram: data.instagram?.trim() || undefined,
    descriptionShort,
    descriptionFull,
    bannerTitle,
    bannerSubtitle,
    bannerNote,
    bannerUrl,
    bannerGradient: getGradientByNiche(data.niche),
    videos,
  };
}

function getGradientByNiche(niche: string): string {
  const n = (niche || '').toLowerCase();
  if (n.includes('saúde') || n.includes('nutri') || n.includes('fit') || n.includes('emagre')) {
    return 'from-emerald-900 via-teal-900 to-slate-900';
  }
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) {
    return 'from-amber-950 via-yellow-900 to-stone-900';
  }
  if (n.includes('market') || n.includes('vendas') || n.includes('negóci') || n.includes('youtube')) {
    return 'from-purple-950 via-indigo-950 to-slate-900';
  }
  if (n.includes('tecnologia') || n.includes('program') || n.includes('dev')) {
    return 'from-blue-950 via-cyan-950 to-gray-900';
  }
  return 'from-red-950 via-neutral-900 to-black';
}
