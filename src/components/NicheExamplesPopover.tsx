'use client';

import React, { useState } from 'react';
import { Lightbulb, X, Check, Copy, Sparkles, ArrowRight } from 'lucide-react';

interface NicheExamplesPopoverProps {
  fieldKey: string;
  fieldTitle: string;
  niche: string;
  onSelectExample: (text: string) => void;
}

// Multi-niche rich examples dictionary (inspired by high converting strategic answers)
const NICHE_DATABASE: Record<string, Record<string, string[]>> = {
  nutricao: {
    specialization: [
      'Eu ajudo mulheres no pós-parto a emagrecerem de 8 a 15kg sem dietas restritivas e sem perder leite materno.',
      'Eu ajudo pacientes diabéticos e pré-diabéticos a reverterem a resistência à insulina através da alimentação estratégica sem cortar todo o carboidrato.',
      'Eu ajudo praticantes de musculação a ganharem massa magra acelerada reduzindo a gordura abdominal com estratégias nutricionais práticas.'
    ],
    pain: [
      'Efeito sanfona frequente, compulsão por doces no fim da tarde e frustração com dietas que passam fome.',
      'Medo constante de complicações de saúde, glicose alta e sensação de que nunca mais poderá comer o que gosta.',
      'Cansaço extremo, falta de constância nos treinos e estagnação total no ganho de massa muscular.'
    ],
    desire: [
      'Voltar a vestir as roupas favoritas com autoestima lá em cima, ter energia para brincar com os filhos e corpo definido.',
      'Manter a glicose sob controle de forma natural, reduzir remédios e ter liberdade alimentar sem culpa.',
      'Ter um físico trincado e forte, com alta disposição diária e resultados visíveis no espelho mês a mês.'
    ],
    knownFor: [
      'Método de reeducação flexível sem alimentos proibidos e acompanhamento próximo.',
      'Protocolo de nutrição preventiva focado em saúde metabólica rápida sem radicais.',
      'Estratégias de periodização nutricional para atletas e praticantes que trabalham muito.'
    ],
    idealClient: [
      'Mulheres de 28 a 45 anos que já tentaram de tudo mas buscam algo sustentável para a rotina corrida.',
      'Homens e mulheres de 35 a 60 anos preocupados com exames de sangue alterados e prontos para mudar.',
      'Jovens adultos e profissionais que treinam sério e querem levar o físico para o próximo nível.'
    ],
    myth: [
      'Que é preciso passar fome ou cortar 100% dos carboidratos para conseguir emagrecer com saúde.',
      'Que o diabetes tipo 2 só se trata com doses cada vez maiores de medicamentos.',
      'Que para ganhar massa muscular é necessário gastar fortunas com suplementos importados.'
    ]
  },
  advocacia: {
    specialization: [
      'Eu ajudo empresários e donos de PMEs a reduzirem impostos e blindarem seu patrimônio contra riscos trabalhistas.',
      'Eu ajudo trabalhadores lesionados ou demitidos injustamente a receberem todas as verbas rescisórias e indenizações em tempo recorde.',
      'Eu ajudo famílias a realizarem inventários e planejamentos sucessórios sem brigas e com a menor alíquota tributária possível.'
    ],
    pain: [
      'Medo constante de bloqueios judiciais nas contas da empresa, fiscalização surpresa e processos trabalhistas abusivos.',
      'Sentimento de injustiça após demissão sem direitos, falta de dinheiro para pagar contas e demora da justiça.',
      'Patrimônio familiar travado em cartório por anos e risco de perder grande parte dos bens para impostos de herança.'
    ],
    desire: [
      'Ter tranquilidade jurídica total, caixa da empresa protegido e pagar apenas o imposto estritamente devido por lei.',
      'Receber a justa indenização rapidamente para recomeçar a vida profissional com segurança financeira.',
      'Garantir a transferência harmoniosa dos bens para os filhos em vida, sem burocracia e economizando milhares de reais.'
    ],
    knownFor: [
      'Atuação preventiva rápida, comunicação sem "juridiquês" e estratégias de acordo eficiente.',
      'Defesa técnica implacável na Justiça do Trabalho com altíssima taxa de procedência.',
      'Especialização em planejamento sucessório e holdings familiares com foco em economia fiscal.'
    ],
    idealClient: [
      'Empresários com faturamento acima de R$ 50 mil/mês preocupados com passivo trabalhista.',
      'Trabalhadores e executivos que ocupavam cargos de média/alta liderança e foram desligados recentemente.',
      'Famílias com múltiplos imóveis ou empresas que desejam organizar a sucessão patrimonial.'
    ],
    myth: [
      'Que processo judicial demora obrigatoriamente mais de 10 anos para ter resultado.',
      'Que planejamento tributário e holding familiar é coisa apenas para milionários.',
      'Que a Justiça do Trabalho sempre beneficia o empregador se ele tiver advogados caros.'
    ]
  },
  programacao: {
    specialization: [
      'Eu ajudo desenvolvedores iniciantes e transição de carreira a conquistarem a primeira vaga Dev internacional ganhando em Dólar.',
      'Eu ajudo engenheiros de software a dominarem arquitetura de microsserviços e se tornarem Tech Leads em empresas Globais.',
      'Eu ajudo startups a construírem MVPs escaláveis em poucas semanas usando Next.js, AI e Cloud Serverless.'
    ],
    pain: [
      'Enviar centenas de currículos sem resposta, síndrome do impostor e medo de não passar nos testes técnicos.',
      'Ficar estagnado como pleno por anos sem aumento salarial e com medo de obsolescência tecnológica.',
      'Gastar milhares de reais com agências lentas que entregam softwares cheios de bugs e lentos.'
    ],
    desire: [
      'Trabalhar de casa para empresas dos EUA/Europa ganhando $4.000+ por mês com flexibilidade de horário.',
      'Ser promovido a líder técnico, ter autoridade na equipe e salário acima de R$ 18 mil.',
      'Lançar um produto digital rápido, validado no mercado com alta performance e código limpo.'
    ],
    knownFor: [
      'Didática direto ao ponto focada em projetos reais do mercado ao invés de teoria rasa de faculdade.',
      'Mentoria individualizada de entrevistas em inglês e preparação para leetcode e system design.',
      'Desenvolvimento ultra-rápido com padrão de código de grande empresa de tecnologia.'
    ],
    idealClient: [
      'Estudantes e profissionais em transição que já sabem lógica de programação básica e querem vaga urgente.',
      'Devs plenos com 2+ anos de experiência que querem destravar a carreira internacional.',
      'Fundadores de startups e empreendedores digitais que precisam de produto rodando rápido.'
    ],
    myth: [
      'Que para trabalhar como desenvolvedor para fora do Brasil é preciso ter diploma de faculdade federal.',
      'Que é necessário saber todas as linguagens de programação do mercado para conseguir um bom emprego.',
      'Que inteligência artificial vai substituir totalmente os programadores nos próximos anos.'
    ]
  },
  geral: {
    specialization: [
      'Eu ajudo profissionais e experts no seu nicho a atraírem novos clientes e vendas no digital através de vídeos estratégicos no YouTube.',
      'Eu ajudo prestadores de serviço a estruturarem ofertas de alto valor e dobrarem o faturamento sem trabalhar mais horas.',
      'Eu ajudo profissionais liberais a se posicionarem como autoridade máxima no seu mercado regional.'
    ],
    pain: [
      'Falta de clientes e vendas diárias, depender apenas de indicações ou gastar fortunas com tráfego pago sem retorno.',
      'Trabalhar 12 a 14 horas por dia sem ver a cor do dinheiro e ficar com o caixa da empresa no limite.',
      'Ser visto como mais um no mercado e ter que dar descontos frequentes para não perder o cliente para concorrentes.'
    ],
    desire: [
      'Ter agenda lotada e demanda alta de clientes batendo na porta, vendo vendas acontecerem com 1 vídeo por semana.',
      'Aumentar o ticket médio em 2x ou 3x, atendendo clientes seletos que valorizam o seu trabalho.',
      'Ser a primeira opção lembrada na sua cidade/nicho e ter previsibilidade financeira o ano todo.'
    ],
    knownFor: [
      'Foco em estratégia que traz vendas e clientes de verdade ao invés de métricas de vaidade.',
      'Método prático de implementação sem enrolação ou teorias impraticáveis.',
      'Acompanhamento individual focado em gerar ROI rápido para o investimento do cliente.'
    ],
    idealClient: [
      'Experts e profissionais com método validado dispostos a investir para crescer rápido.',
      'Donos de negócios que entenderam que precisam do digital para escalar.',
      'Profissionais sérios que buscam construir uma marca forte e duradoura.'
    ],
    myth: [
      'Que é necessário estar em todas as redes sociais e postar todo santo dia para vender.',
      'Que para vender no digital você precisa ter dezenas de milhares de seguidores.',
      'Que vender serviços caros exige anos de renome ou aparições frequentes na mídia.'
    ]
  }
};

export const NicheExamplesPopover: React.FC<NicheExamplesPopoverProps> = ({
  fieldKey,
  fieldTitle,
  niche,
  onSelectExample,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Normalize niche category
  const n = (niche || '').toLowerCase();
  let category = 'geral';
  if (n.includes('nutri') || n.includes('saúde') || n.includes('emagre') || n.includes('fit')) {
    category = 'nutricao';
  } else if (n.includes('advo') || n.includes('direit') || n.includes('juríd')) {
    category = 'advocacia';
  } else if (n.includes('progra') || n.includes('dev') || n.includes('tec') || n.includes('soft')) {
    category = 'programacao';
  }

  const examplesDict = NICHE_DATABASE[category] || NICHE_DATABASE.geral;
  const currentExamples = examplesDict[fieldKey] || NICHE_DATABASE.geral[fieldKey] || [];

  const handleSelect = (text: string, idx: number) => {
    onSelectExample(text);
    setCopiedIdx(idx);
    setTimeout(() => {
      setCopiedIdx(null);
      setIsOpen(false);
    }, 600);
  };

  return (
    <>
      {/* Compact Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-amber-400 bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/30 hover:border-amber-400/60 px-2.5 py-1 rounded-full transition-all active:scale-95 shadow-sm cursor-pointer shrink-0"
        title="Ver sugestões ricas de IA para este campo"
      >
        <Lightbulb className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
        <span>💡 Sugestões IA</span>
      </button>

      {/* Centered Modal Backdrop & Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#181818] border border-[#333] p-5 sm:p-6 rounded-2xl max-w-xl w-full shadow-2xl space-y-4 text-neutral-200 relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#333] pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">
                    Sugestões Estratégicas ({fieldTitle})
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Mercado: <strong className="text-amber-400 uppercase">{category}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-[#282828] transition-colors"
                title="Fechar"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Clique em qualquer exemplo abaixo para preencher automaticamente o campo <strong>{fieldTitle}</strong> no seu formulário:
            </p>

            {/* Examples List */}
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {currentExamples.map((ex, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelect(ex, idx)}
                  className="p-3.5 bg-[#111] hover:bg-[#222] border border-[#2d2d2d] hover:border-amber-500/60 rounded-xl cursor-pointer transition-all group relative text-xs leading-relaxed"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-neutral-100 font-normal">{ex}</span>
                    <div className="shrink-0 pt-0.5">
                      {copiedIdx === idx ? (
                        <span className="inline-flex items-center space-x-1 text-[11px] text-emerald-400 font-bold bg-emerald-950/80 border border-emerald-700/50 px-2.5 py-1 rounded-md">
                          <Check className="w-3.5 h-3.5" />
                          <span>Inserido!</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-amber-300 font-semibold flex items-center space-x-1 bg-amber-950/80 border border-amber-700/50 group-hover:bg-amber-600 group-hover:text-white px-2.5 py-1 rounded-md transition-all">
                          <span>Usar Exemplo</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-[#333] flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-[#282828] hover:bg-[#333] text-neutral-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
