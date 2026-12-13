export interface StudentCase {
  id: string;
  name: string;
  niche: string;
  result: string;
  testimonial: string;
  avatarUrl?: string;
  badgeText?: string;
}

export interface ConsultingCTAConfig {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  bookingUrl: string;
  qrCodeEnabled: boolean;
}

export interface PDFBrandingConfig {
  primaryColor: string;
  showLogoBadge: boolean;
  agencyName: string;
}

export interface PDFExportConfig {
  branding: PDFBrandingConfig;
  studentCase: {
    enabled: boolean;
    activeCase: StudentCase;
  };
  consultingCTA: ConsultingCTAConfig;
}

/**
 * Configuração Global Exportação do PDF do Dossiê.
 * Você pode alterar esses dados livremente para personalizar seu PDF.
 */
export const defaultPDFConfig: PDFExportConfig = {
  branding: {
    primaryColor: '#DC2626', // Vermelho YouTube
    showLogoBadge: true,
    agencyName: 'Estratégia de Posicionamento & Tração Orgânica',
  },
  studentCase: {
    enabled: true,
    activeCase: {
      id: 'aluno-01',
      name: 'Carlos Mendes',
      niche: 'Advocacia Trabalhista',
      badgeText: 'Caso de Sucesso de Aluno',
      result: 'R$ 48.500 em novos contratos nos primeiros 60 dias de canal',
      testimonial:
        '"Eu não sabia o que gravar nem como me posicionar. Segui exatamente a estrutura de títulos magnéticos e o modelo de CTA na descrição. No segundo mês, 4 clientes fechados diretamente de vídeos com 300 visualizações."',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  },
  consultingCTA: {
    enabled: true,
    badge: 'ACOMPANHAMENTO INDIVIDUAL',
    title: 'Quer Atrair Clientes Altamente Qualificados pelo YouTube?',
    subtitle: 'Agende uma Consultoria de Posicionamento & Estratégia Comigo',
    description:
      'Vou analisar pessoalmente seu nicho, validar seu roteiro de conteúdo e construir um funil de conversão para transformar visualizações em clientes pagantes.',
    buttonText: 'AGENDAR CONSULTORIA ESTRATÉGICA',
    bookingUrl: 'https://calendly.com', // Substitua pela sua URL do Calendly, WhatsApp ou formulário
    qrCodeEnabled: true,
  },
};
