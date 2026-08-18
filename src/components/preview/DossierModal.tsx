'use client';

import React, { useRef, useState } from 'react';
import { GeneratedChannel, FormData } from '../../types';
import { PDFDocumentTemplate } from '../pdf/PDFDocumentTemplate';
import { 
  X, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  Zap,
  FileSpreadsheet,
  Calendar,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateBannerImageDataUrl, downloadBannerAsPng } from '@/lib/bannerImageGenerator';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  channel: GeneratedChannel | null;
  formData: FormData;
}

export const DossierModal: React.FC<DossierModalProps> = ({
  isOpen,
  onClose,
  channel,
  formData,
}) => {
  const printContainerRef = useRef<HTMLDivElement>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  if (!isOpen || !channel) return null;

  // Real PDF Export using html2pdf.js with dedicated A4 Template
  const handleDownloadPDF = async () => {
    setIsExportingPDF(true);

    try {
      // Fire confetti
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }

      // Dynamically import html2pdf.js on client side
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default || html2pdfModule;

      const element = printContainerRef.current;
      if (!element) return;

      const opt = {
        margin: 0,
        filename: `Dossie_Estrategico_YouTube_${channel.channelName.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.warn('Erro ao gerar PDF com html2pdf.js, fallback para impressão em PDF:', err);
      // Fallback: trigger browser native PDF print
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleDownloadTXT = () => {
    const dossierText = `
===================================================
   DOSSIÊ ESTRATÉGICO DE CANAL DO YOUTUBE (IA)
===================================================

[DADOS DO CANAL]
Nome do Canal: ${channel.channelName}
Handle: ${channel.handle}
E-mail do Especialista: ${formData.email}
Nicho: ${formData.niche}
Especialização: ${formData.specialization}

[POSICIONAMENTO E BANNER]
Título da Capa: ${channel.bannerTitle}
Promessa da Capa: ${channel.bannerSubtitle}

[DESCRIÇÃO COMPLETA DO CANAL]
${channel.descriptionFull}

[8 TÍTULOS MAGNÉTICOS DE ALTA CONVERSÃO]
${channel.videos.map((v, i) => `${i + 1}. [${v.tag}] ${v.title} (${v.duration})`).join('\n')}

[DIRETRIZES RECOMENDADAS PELA IA]
1. Publique 2 vídeos por semana no horário nobre (Terça e Quinta às 20h).
2. Use os primeiros 15 segundos para confirmar a promessa da thumbnail.
3. Insira chamadas para ação (CTA) para o seu produto/serviço no minuto 03:00 e na descrição.
    `.trim();

    const blob = new Blob([dossierText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dossie_Estrategico_YouTube_${channel.channelName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      
      {/* Off-screen Printable Template for html2pdf.js */}
      <div className="absolute left-[-9999px] top-[-9999px]">
        <div ref={printContainerRef}>
          <PDFDocumentTemplate channel={channel} formData={formData} />
        </div>
      </div>

      <div className="bg-[#181818] border border-[#333] rounded-2xl max-w-2xl w-full text-neutral-100 shadow-2xl overflow-hidden my-8">
        
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-red-950 via-neutral-900 to-black p-6 border-b border-[#333] relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white bg-black/40 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 text-xs font-bold text-red-500 uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Dossiê Pronto & Validação por IA</span>
          </div>

          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <span>Dossiê Estratégico do Canal</span>
          </h2>
          <p className="text-xs text-neutral-300 mt-1">
            Cópia formatada pronta para exportação para <span className="text-white font-semibold underline">{formData.email || 'seu e-mail'}</span>.
          </p>
        </div>

        {/* Content Body Preview Container */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto bg-[#181818] text-neutral-100">
          
          {/* Document Header for Modal */}
          <div className="border-b border-[#333] pb-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest">Relatório Estratégico de Posicionamento</span>
              <h1 className="text-xl font-bold text-white mt-0.5">{channel.channelName}</h1>
              <p className="text-xs text-neutral-400">{channel.handle} • {formData.specialization || formData.niche}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] bg-red-950 border border-red-800 text-red-400 px-2 py-0.5 rounded font-mono font-bold">
                FORMATO A4 (2 PÁGINAS)
              </span>
            </div>
          </div>

          {/* Channel Summary Card */}
          <div className="bg-[#212121] p-4 rounded-xl border border-[#333] flex items-center space-x-4">
            <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xl shrink-0 overflow-hidden border-2 border-red-500">
              {formData.profilePhoto ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={formData.profilePhoto} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <span>{channel.channelName.charAt(0)}</span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-white text-base">{channel.channelName}</h3>
              <p className="text-xs text-neutral-400">{channel.handle} • {formData.specialization}</p>
              <span className="inline-block mt-1 text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                Status: Posicionamento Validado por IA
              </span>
            </div>
          </div>

          {/* PDF Structure Preview Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-[#111] rounded-xl border border-[#272727] space-y-1.5">
              <span className="text-[9px] font-bold text-red-400 uppercase tracking-widest flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>Página 1 do PDF</span>
              </span>
              <p className="text-xs font-bold text-white">Visual do Canal + 8 Títulos</p>
              <p className="text-[11px] text-neutral-400">
                Banner em destaque, perfil do especialista e os 8 títulos magnéticos prontos para gravação.
              </p>
            </div>

            <div className="p-3.5 bg-[#111] rounded-xl border border-[#272727] space-y-1.5">
              <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest flex items-center space-x-1">
                <Award className="w-3 h-3" />
                <span>Página 2 do PDF</span>
              </span>
              <p className="text-xs font-bold text-white">Caso de Aluno + Agendamento</p>
              <p className="text-[11px] text-neutral-400">
                Prova social com resultado de aluno e chamada direta para agendamento de consultoria via QR Code.
              </p>
            </div>
          </div>

          {/* 8 Magnetic Titles Summary */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>8 Títulos Magnéticos Gerados</span>
            </h4>
            <div className="space-y-2">
              {channel.videos.map((video, idx) => (
                <div key={video.id} className="p-3 bg-[#111] rounded-lg border border-[#272727] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                    <span className="w-5 h-5 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center font-bold shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="text-neutral-200 font-medium truncate">{video.title}</span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[9px] bg-red-950/80 text-red-300 border border-red-900/50 px-1.5 py-0.5 rounded font-semibold">
                      {video.tag}
                    </span>
                    <span className="text-[10px] text-neutral-500 font-mono bg-[#222] px-2 py-1 rounded">
                      {video.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strategic Tips */}
          <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl space-y-2 text-xs text-red-200">
            <p className="font-bold flex items-center space-x-1 text-red-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Próximos Passos de Produção Recomendados:</span>
            </p>
            <ul className="list-disc list-inside space-y-1 text-neutral-300 text-[11px]">
              <li>Grave o primeiro vídeo utilizando o título número 1 ("{channel.videos[0]?.title || 'Vídeo de Alta Conversão'}").</li>
              <li>Mantenha a paleta de cores do seu canal consistente em todas as futuras capas.</li>
              <li>Insira links do seu produto/serviço nos primeiros 3 linhas da descrição.</li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#111] border-t border-[#333] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDownloadTXT}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border border-[#333] text-xs font-semibold text-neutral-300 hover:bg-[#222] transition-colors flex items-center justify-center space-x-1.5"
              title="Baixar versão legível em formato texto .txt"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-neutral-400" />
              <span>Baixar em TXT</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const bannerUrl = channel.bannerUrl || generateBannerImageDataUrl({
                  sloganText: channel.bannerSubtitle || 'Se inscreva para conquistar seus próximos 100 clientes',
                  subtextNote: channel.bannerNote || '(Te mostro o método exato passo a passo)',
                  niche: channel.bannerTitle || '',
                });
                downloadBannerAsPng(bannerUrl, channel.channelName || 'YouTube');
              }}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border border-red-900/50 bg-red-950/30 text-xs font-semibold text-red-300 hover:bg-red-900/50 transition-colors flex items-center justify-center space-x-1.5"
              title="Baixar imagem da capa do banner em alta resolução (PNG 2560x700)"
            >
              <Download className="w-3.5 h-3.5 text-red-400" />
              <span>Baixar Capa (PNG)</span>
            </button>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#333] text-xs font-semibold text-neutral-300 hover:bg-[#222] transition-colors"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isExportingPDF}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-lg flex items-center justify-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingPDF ? 'Gerando PDF A4...' : 'Baixar Dossiê em PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
