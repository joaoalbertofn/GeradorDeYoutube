import React from 'react';
import { GeneratedChannel, FormData } from '../../types';
import { defaultPDFConfig, PDFExportConfig } from '../../config/pdfConfig';
import { Sparkles, Zap, CheckCircle2, Award, Calendar, ExternalLink, QrCode } from 'lucide-react';

interface PDFDocumentTemplateProps {
  channel: GeneratedChannel;
  formData: FormData;
  config?: PDFExportConfig;
}

export const PDFDocumentTemplate: React.FC<PDFDocumentTemplateProps> = ({
  channel,
  formData,
  config = defaultPDFConfig,
}) => {
  const currentDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const studentCase = config.studentCase.activeCase;
  const cta = config.consultingCTA;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
    cta.bookingUrl
  )}`;

  return (
    <div className="pdf-document-wrapper text-neutral-100 font-sans text-xs leading-relaxed bg-[#0d0d0d]">
      
      {/* ========================================================================= */}
      {/* PÁGINA 1: VISUAL DO CANAL + MOCKUP + 8 TÍTULOS MAGNÉTICOS                  */}
      {/* ========================================================================= */}
      <div 
        className="pdf-page bg-[#141414] p-7 text-neutral-100 relative flex flex-col justify-between border-b border-neutral-800"
        style={{ width: '210mm', minHeight: '296mm', boxSizing: 'border-box' }}
      >
        <div>
          {/* Header Superior do Relatório */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-5">
            <div>
              <div className="flex items-center space-x-1.5 text-red-500 font-bold uppercase tracking-widest text-[9px] mb-1">
                <Sparkles className="w-3 h-3" />
                <span>{config.branding.agencyName}</span>
              </div>
              <h1 className="text-xl font-black tracking-tight text-white uppercase">
                Dossiê Estratégico de Posicionamento
              </h1>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Especialista: <strong className="text-white">{formData.fullName || 'Especialista'}</strong> • Nicho: <strong className="text-white">{formData.specialization || formData.niche}</strong>
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-block bg-red-950/80 border border-red-800 text-red-400 text-[9px] font-mono px-2.5 py-1 rounded font-bold uppercase">
                Validação Inteligente IA
              </span>
              <p className="text-[9px] text-neutral-500 mt-1">{currentDate}</p>
            </div>
          </div>

          {/* MOCKUP VISUAL DO CANAL YOUTUBE */}
          <div className="mb-5 bg-[#1f1f1f] rounded-xl border border-neutral-700/60 overflow-hidden shadow-xl">
            {/* Banner do Canal */}
            <div className={`p-4 min-h-[90px] flex flex-col justify-center ${channel.bannerGradient || 'bg-gradient-to-r from-red-900 via-neutral-900 to-black'}`}>
              <div className="max-w-xl">
                <span className="text-[8px] uppercase tracking-wider text-red-300 font-bold bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                  Banner Recomendado para Capa
                </span>
                <h2 className="text-base font-extrabold text-white mt-1 drop-shadow-sm leading-tight">
                  {channel.bannerTitle}
                </h2>
                <p className="text-[10px] text-neutral-200 mt-0.5 font-medium drop-shadow-sm">
                  {channel.bannerSubtitle}
                </p>
              </div>
            </div>

            {/* Sub-header do Canal (Avatar, Handle e Estatísticas) */}
            <div className="p-3.5 bg-[#181818] flex items-center justify-between border-t border-neutral-800">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-red-600 border-2 border-red-500 overflow-hidden shrink-0 flex items-center justify-center text-white font-bold text-lg shadow-md">
                  {formData.profilePhoto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={formData.profilePhoto} alt="Perfil" className="w-full h-full object-cover" />
                  ) : (
                    <span>{channel.channelName.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">{channel.channelName}</h3>
                  <p className="text-[10px] text-neutral-400 font-mono">{channel.handle} • {channel.subscribers} inscritos</p>
                  <p className="text-[9px] text-neutral-300 line-clamp-1 mt-0.5 max-w-md">{channel.descriptionShort}</p>
                </div>
              </div>
              
              <div className="hidden sm:block text-right shrink-0 bg-[#252525] px-3 py-1.5 rounded-lg border border-neutral-700">
                <span className="text-[8px] text-emerald-400 font-bold uppercase block">Status de Ativação</span>
                <span className="text-[10px] font-bold text-white">Pronto para Gravação</span>
              </div>
            </div>
          </div>

          {/* LISTA DOS 8 TÍTULOS MAGNÉTICOS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>8 Títulos Magnéticos Recomendados pela IA</span>
              </h3>
              <span className="text-[9px] text-neutral-400">Ordenados por Potencial de Tração</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {channel.videos.slice(0, 8).map((video, idx) => (
                <div 
                  key={video.id || idx}
                  className="p-2.5 bg-[#1a1a1a] rounded-lg border border-neutral-800 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                    <span className="w-5 h-5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center font-bold shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="text-neutral-100 font-semibold text-[11px] truncate">
                      {video.title}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[8px] bg-red-950/90 text-red-300 border border-red-800/60 px-2 py-0.5 rounded font-bold uppercase">
                      {video.tag}
                    </span>
                    <span className="text-[9px] text-neutral-400 font-mono bg-[#282828] px-2 py-0.5 rounded">
                      {video.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rodapé da Página 1 */}
        <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-500">
          <span>{channel.channelName} • Dossiê Estratégico de Youtube</span>
          <span>Página 1 de 2</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUEBRA DE PÁGINA IMPRESSÃO                                                */}
      {/* ========================================================================= */}
      <div style={{ pageBreakBefore: 'always', breakBefore: 'page' }} />

      {/* ========================================================================= */}
      {/* PÁGINA 2: ESTRATÉGIA + CASO DE SUCESSO + CTA DE CONSULTORIA COM QR CODE   */}
      {/* ========================================================================= */}
      <div 
        className="pdf-page bg-[#141414] p-7 text-neutral-100 relative flex flex-col justify-between"
        style={{ width: '210mm', minHeight: '296mm', boxSizing: 'border-box' }}
      >
        <div className="space-y-5">
          
          {/* Header Página 2 */}
          <div className="border-b border-neutral-800 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Diretrizes de Produção & Plano de Aceleração</span>
            </h2>
            <span className="text-[9px] text-neutral-500 font-mono">FASE 2 • TRAÇÃO</span>
          </div>

          {/* Diretrizes Recomendadas da IA */}
          <div className="p-3.5 bg-[#1c1c1c] border border-neutral-800 rounded-xl space-y-2">
            <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
              Regras de Ouro para Execução do Conteúdo:
            </h4>
            <ul className="space-y-1.5 text-[10px] text-neutral-300">
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span><strong>Frequência Ideal:</strong> Publique 2 vídeos longos por semana em dias estratégicos (ex: Terça e Quinta às 20h).</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span><strong>Hook de 15 Segundos:</strong> Confirme a promessa do título imediatamente nos primeiros segundos sem introduções longas.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span><strong>Conversão Direta:</strong> Insira a chamada para o seu produto/serviço no minuto 03:00 e nas 3 primeiras linhas da descrição.</span>
              </li>
            </ul>
          </div>

          {/* BLOC0 DINÂMICO: CASO DE SUCESSO DE ALUNO */}
          {config.studentCase.enabled && studentCase && (
            <div className="p-4 bg-gradient-to-br from-[#1a1c23] to-[#121318] border border-neutral-700/80 rounded-xl space-y-3 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center space-x-1">
                  <Award className="w-3 h-3" />
                  <span>{studentCase.badgeText || 'Caso de Sucesso de Aluno'}</span>
                </span>
                <span className="text-[9px] text-neutral-400 font-medium">{studentCase.niche}</span>
              </div>

              <div className="flex items-start space-x-3">
                {studentCase.avatarUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img 
                    src={studentCase.avatarUrl} 
                    alt={studentCase.name} 
                    className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500 shrink-0" 
                  />
                )}
                <div>
                  <h4 className="text-xs font-bold text-white">{studentCase.name}</h4>
                  <p className="text-[10px] text-emerald-300 font-bold mt-0.5">
                    🎯 Resultado: {studentCase.result}
                  </p>
                  <p className="text-[10px] text-neutral-300 italic mt-1.5 bg-black/40 p-2.5 rounded-lg border border-neutral-800">
                    {studentCase.testimonial}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* BLOCO DINÂMICO: CTA DE CONSULTORIA COM LINK E QR CODE */}
          {cta.enabled && (
            <div className="p-4 bg-gradient-to-r from-red-950 via-neutral-900 to-black border-2 border-red-600/80 rounded-xl space-y-3 shadow-2xl relative">
              <div className="flex items-center justify-between">
                <span className="text-[8px] bg-red-600 text-white px-2.5 py-0.5 rounded font-bold uppercase tracking-widest flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span>{cta.badge}</span>
                </span>
                <span className="text-[9px] text-red-300 font-mono font-bold">VAGAS LIMITADAS</span>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-white tracking-tight leading-snug">
                  {cta.title}
                </h3>
                <p className="text-[10px] text-red-200 font-semibold mt-0.5">
                  {cta.subtitle}
                </p>
                <p className="text-[10px] text-neutral-300 mt-1.5 leading-relaxed">
                  {cta.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-black/50 p-3 rounded-lg border border-red-900/40">
                
                {/* Botão / Link Clicável */}
                <div className="flex-1 w-full text-center sm:text-left space-y-1">
                  <a 
                    href={cta.bookingUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] rounded-lg shadow-lg w-full transition-all text-center uppercase tracking-wider"
                  >
                    <span>{cta.buttonText}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <p className="text-[8px] text-neutral-400 text-center sm:text-left truncate font-mono">
                    Link direto: {cta.bookingUrl}
                  </p>
                </div>

                {/* QR Code para Leitura via Celular */}
                {cta.qrCodeEnabled && (
                  <div className="flex items-center space-x-2 bg-white p-1.5 rounded-lg shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={qrCodeUrl} 
                      alt="QR Code Agendamento" 
                      className="w-16 h-16 object-contain" 
                    />
                    <div className="text-black text-[8px] font-bold leading-tight pr-1">
                      <QrCode className="w-3.5 h-3.5 text-red-600 mb-0.5" />
                      <span>Escaneie<br />para agendar</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé da Página 2 */}
        <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-500">
          <span>{config.branding.agencyName} • {formData.email || 'Consultoria'}</span>
          <span>Página 2 de 2</span>
        </div>
      </div>

    </div>
  );
};
