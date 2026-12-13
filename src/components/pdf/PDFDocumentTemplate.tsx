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
      {/* PÁGINA 1: VISUAL DO CANAL (BANNER REAL) + 8 THUMBNAILS E TÍTULOS          */}
      {/* ========================================================================= */}
      <div
        className="pdf-page bg-[#141414] p-6 text-neutral-100 relative flex flex-col justify-between border-b border-neutral-800"
        style={{ width: '210mm', minHeight: '296mm', boxSizing: 'border-box' }}
      >
        <div>
          {/* Header Superior do Relatório */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
            <div>
              <div className="flex items-center space-x-1.5 text-red-500 font-bold uppercase tracking-widest text-[9px] mb-1">
                <Sparkles className="w-3 h-3" />
                <span>{config.branding.agencyName}</span>
              </div>
              <h1 className="text-lg font-black tracking-tight text-white uppercase">
                Dossiê Estratégico de Posicionamento
              </h1>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Especialista: <strong className="text-white">{formData.fullName || 'Especialista'}</strong> • Nicho:{' '}
                <strong className="text-white">{formData.niche || formData.specialization}</strong>
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-block bg-red-950/80 border border-red-800 text-red-400 text-[9px] font-mono px-2.5 py-1 rounded font-bold uppercase">
                {channel.isRealAI ? 'Estratégia IA Gemini' : 'Dossiê Estratégico'}
              </span>
              <p className="text-[9px] text-neutral-500 mt-1">{currentDate}</p>
            </div>
          </div>

          {/* MOCKUP VISUAL DO CANAL YOUTUBE COM BANNER REAL */}
          <div className="mb-4 bg-[#1f1f1f] rounded-xl border border-neutral-700/60 overflow-hidden shadow-xl">
            {channel.bannerUrl ? (
              <div className="w-full h-[92px] bg-[#08080a] overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={channel.bannerUrl}
                  alt="Banner Oficial do Canal"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            ) : (
              <div className={`p-4 min-h-[84px] flex flex-col justify-center bg-gradient-to-r ${channel.bannerGradient || 'from-red-900 via-neutral-900 to-black'}`}>
                <h2 className="text-sm font-extrabold text-white leading-tight">{channel.bannerSubtitle}</h2>
                {channel.bannerNote && (
                  <p className="text-[10px] text-neutral-300 mt-0.5">{channel.bannerNote}</p>
                )}
              </div>
            )}

            {/* Sub-header do Canal */}
            <div className="p-3 bg-[#181818] flex items-center justify-between border-t border-neutral-800">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-full bg-red-600 border-2 border-red-500 overflow-hidden shrink-0 flex items-center justify-center text-white font-bold text-base shadow-md">
                  {formData.profilePhoto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={formData.profilePhoto} alt="Perfil" className="w-full h-full object-cover" />
                  ) : (
                    <span>{channel.channelName.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white leading-snug">{channel.channelName}</h3>
                  <p className="text-[9px] text-neutral-400 font-mono">
                    {channel.handle} • {channel.subscribers} • {channel.videoCount}
                  </p>
                  <p className="text-[9px] text-neutral-300 line-clamp-1 mt-0.5 max-w-md">
                    {channel.descriptionShort}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 bg-[#252525] px-2.5 py-1 rounded-lg border border-neutral-700">
                <span className="text-[8px] text-emerald-400 font-bold uppercase block">Status</span>
                <span className="text-[9px] font-bold text-white">Pronto para Gravação</span>
              </div>
            </div>
          </div>

          {/* GRADE VISUAL DOS 8 VÍDEOS (THUMBNAILS REAIS + TÍTULOS) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>8 Vídeos & Thumbnails Estratégicas</span>
              </h3>
              <span className="text-[9px] text-neutral-400">Grade de Lançamento (16:9)</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {channel.videos.slice(0, 8).map((video, idx) => (
                <div
                  key={video.id || idx}
                  className="p-2 bg-[#1a1a1a] rounded-lg border border-neutral-800 flex items-center space-x-2.5"
                >
                  {/* Thumbnail Miniatura Real */}
                  <div className="w-[104px] h-[59px] rounded-md overflow-hidden bg-[#111] border border-neutral-700 shrink-0 relative">
                    {video.thumbnailUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] text-neutral-500 font-bold">
                        #{idx + 1}
                      </div>
                    )}
                    <span className="absolute bottom-0.5 right-0.5 bg-black/85 text-white text-[7px] font-mono px-1 rounded">
                      {video.duration}
                    </span>
                  </div>

                  {/* Título e Tag */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center space-x-1">
                      <span className="text-[8px] font-bold text-red-400">#{idx + 1}</span>
                      <span className="text-[7px] bg-red-950/90 text-red-300 border border-red-800/60 px-1.5 py-0.2 rounded font-bold uppercase truncate">
                        {video.tag}
                      </span>
                    </div>
                    <p className="text-neutral-100 font-semibold text-[9.5px] leading-tight line-clamp-2">
                      {video.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rodapé da Página 1 */}
        <div className="pt-2.5 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-500">
          <span>{channel.channelName} • Dossiê Estratégico de YouTube</span>
          <span>Página 1 de 2</span>
        </div>
      </div>

      {/* QUEBRA DE PÁGINA IMPRESSÃO */}
      <div style={{ pageBreakBefore: 'always', breakBefore: 'page' }} />

      {/* ========================================================================= */}
      {/* PÁGINA 2: DESCRIÇÃO + DIRETRIZES + CASO DE SUCESSO + CTA CONSULTORIA      */}
      {/* ========================================================================= */}
      <div
        className="pdf-page bg-[#141414] p-7 text-neutral-100 relative flex flex-col justify-between"
        style={{ width: '210mm', minHeight: '296mm', boxSizing: 'border-box' }}
      >
        <div className="space-y-4">
          {/* Header Página 2 */}
          <div className="border-b border-neutral-800 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Diretrizes de Produção & Plano de Aceleração</span>
            </h2>
            <span className="text-[9px] text-neutral-500 font-mono">FASE 2 • TRAÇÃO</span>
          </div>

          {/* Diretrizes Recomendadas */}
          <div className="p-3.5 bg-[#1c1c1c] border border-neutral-800 rounded-xl space-y-2">
            <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
              Regras de Ouro para Execução do Conteúdo:
            </h4>
            <ul className="space-y-1.5 text-[10px] text-neutral-300">
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span>
                  <strong>Frequência Ideal:</strong> Publique 1 a 2 vídeos longos por semana em dias fixos (ex: Terça e Quinta às 20h).
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span>
                  <strong>Hook de 15 Segundos:</strong> Confirme a promessa do título e da thumbnail imediatamente, sem introduções genéricas.
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-red-500 font-bold">•</span>
                <span>
                  <strong>Conversão Direta:</strong> Insira a chamada para o seu serviço/mentoria no minuto 03:00 e nas 3 primeiras linhas da descrição.
                </span>
              </li>
            </ul>
          </div>

          {/* BLOCO DINÂMICO: CASO DE SUCESSO DE ALUNO */}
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
                <p className="text-[10px] text-red-200 font-semibold mt-0.5">{cta.subtitle}</p>
                <p className="text-[10px] text-neutral-300 mt-1.5 leading-relaxed">{cta.description}</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-black/50 p-3 rounded-lg border border-red-900/40">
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
                      <span>
                        Escaneie
                        <br />
                        para agendar
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé da Página 2 */}
        <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[9px] text-neutral-500">
          <span>
            {config.branding.agencyName} • {formData.email || 'Consultoria'}
          </span>
          <span>Página 2 de 2</span>
        </div>
      </div>
    </div>
  );
};
