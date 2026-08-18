'use client';

import React, { useRef } from 'react';
import { FormData, GenerationPhase } from '../types';
import { NicheExamplesPopover } from './NicheExamplesPopover';
import { 
  Upload, 
  User, 
  Mail, 
  Sparkles, 
  CheckCircle2, 
  X,
  FileText,
  Zap,
  RotateCcw
} from 'lucide-react';

interface StrategicFormProps {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  phase: GenerationPhase;
  buttonText: string;
  onSubmit: (e: React.FormEvent) => void;
  onDownloadDossier: () => void;
  onClearCache?: () => void;
}

export const StrategicForm: React.FC<StrategicFormProps> = ({
  formData,
  setFormData,
  phase,
  buttonText,
  onSubmit,
  onDownloadDossier,
  onClearCache,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isFormLocked = phase !== 'idle' && phase !== 'complete';
  const isComplete = phase === 'complete';

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profilePhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData((prev) => ({ ...prev, profilePhoto: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="h-full flex flex-col bg-[#121212] border-r border-[#272727] text-neutral-200 overflow-y-auto">
      {/* Form Header Title Banner */}
      <div className="p-4 sm:p-5 border-b border-[#272727] bg-[#181818]/60 sticky top-0 backdrop-blur-md z-10 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-wider text-red-500 mb-1">
            <Zap className="w-3.5 h-3.5 fill-red-500" />
            <span>Configuração Estratégica</span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-tight">
            Crie seu Canal no YouTube com IA
          </h1>
        </div>

        {onClearCache && (
          <button
            type="button"
            onClick={onClearCache}
            disabled={isFormLocked}
            className="text-[11px] text-neutral-400 hover:text-red-400 flex items-center space-x-1 border border-[#333] hover:border-red-900/60 bg-[#161616] px-2 py-1 rounded transition-all disabled:opacity-50"
            title="Limpar formulário e apagar rascunho salvo"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Limpar Rascunho</span>
          </button>
        )}
      </div>

      {/* Form Content */}
      <form onSubmit={onSubmit} className="p-4 sm:p-5 space-y-5 flex-1">
        {/* 1. Upload de Foto de Perfil */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-neutral-200 flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-xs font-bold">1</span>
              <span>Foto de Perfil (Opcional)</span>
            </span>
            <span className="text-xs text-neutral-500 font-normal">Rosto claro e profissional</span>
          </label>

          <div
            onClick={() => !isFormLocked && fileInputRef.current?.click()}
            className={`relative flex items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all ${
              isFormLocked ? 'opacity-60 cursor-not-allowed border-[#3f3f3f]' : 'cursor-pointer border-[#3f3f3f] hover:border-red-500/60 bg-[#181818] hover:bg-[#1f1f1f]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              disabled={isFormLocked}
              className="hidden"
            />

            {formData.profilePhoto ? (
              <div className="flex items-center space-x-4 w-full">
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-red-500 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.profilePhoto}
                    alt="Preview de Perfil"
                    className="w-full h-full object-cover"
                  />
                  {!isFormLocked && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                    >
                      <X className="w-5 h-5 text-white" />
                    </button>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Foto carregada!</span>
                  </p>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    Clique para trocar a imagem
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-2">
                <div className="w-10 h-10 rounded-full bg-red-600/10 flex items-center justify-center text-red-500 mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-neutral-300">
                  Arraste sua foto ou clique para enviar
                </p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  PNG, JPG ou WEBP (opcional)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 2 & 3: Nome e E-mail */}
        <div className="grid grid-cols-1 gap-4">
          {/* 2. Nome Completo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">2</span>
              <span>Nome completo / Como quer ser chamado *</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                disabled={isFormLocked}
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="Ex: Dra. Patricia Silva / João Alberto"
                className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>

          {/* 3. Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">3</span>
              <span>E-mail profissional para o dossiê *</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                disabled={isFormLocked}
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="seuemail@empresa.com"
                className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* 4. Nicho de Atuação */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
            <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">4</span>
            <span>Qual o seu Nicho de atuação? *</span>
          </label>
          <input
            type="text"
            required
            disabled={isFormLocked}
            value={formData.niche}
            onChange={(e) => handleChange('niche', e.target.value)}
            placeholder="Ex: Nutrição, Advocacia, Programação, Finanças, Odontologia, Marketing..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
          />
        </div>

        {/* 5. Especialização / Subnicho com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">5</span>
              <span>Qual sua Especialização / Subnicho? *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="specialization"
              fieldTitle="Especialização"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('specialization', text)}
            />
          </div>
          <textarea
            rows={2}
            required
            disabled={isFormLocked}
            value={formData.specialization}
            onChange={(e) => handleChange('specialization', e.target.value)}
            placeholder="Descreva quem você ajuda e qual o meio..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 6. Principal dor dos clientes com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">6</span>
              <span>Qual a Principal dor dos seus clientes? *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="pain"
              fieldTitle="Principal Dor"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('mainPain', text)}
            />
          </div>
          <textarea
            rows={2}
            required
            disabled={isFormLocked}
            value={formData.mainPain}
            onChange={(e) => handleChange('mainPain', e.target.value)}
            placeholder="O que tira o sono da sua audiência hoje?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 7. Principal desejo resolvido com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">7</span>
              <span>Qual o Principal desejo dos seus clientes? *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="desire"
              fieldTitle="Principal Desejo"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('mainDesire', text)}
            />
          </div>
          <textarea
            rows={2.5}
            required
            disabled={isFormLocked}
            value={formData.mainDesire}
            onChange={(e) => handleChange('mainDesire', e.target.value)}
            placeholder="Qual a grande transformação ou cenário dos sonhos entregue?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 8. Pelo que você é conhecido(a)? com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">8</span>
              <span>Pelo que você é conhecido(a)? *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="knownFor"
              fieldTitle="Diferencial"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('knownFor', text)}
            />
          </div>
          <textarea
            rows={2}
            required
            disabled={isFormLocked}
            value={formData.knownFor}
            onChange={(e) => handleChange('knownFor', e.target.value)}
            placeholder="Qual seu método ou diferencial marcante no mercado?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 9. O perfil do cliente ideal com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">9</span>
              <span>O perfil do cliente ideal *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="idealClient"
              fieldTitle="Cliente Ideal"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('idealClient', text)}
            />
          </div>
          <textarea
            rows={2}
            required
            disabled={isFormLocked}
            value={formData.idealClient}
            onChange={(e) => handleChange('idealClient', e.target.value)}
            placeholder="Quem é o cliente que tem facilidade e ama atender?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 10. O maior mito do mercado com Sugestão A */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-[10px] font-bold">10</span>
              <span>O maior mito do mercado *</span>
            </label>
            <NicheExamplesPopover
              fieldKey="myth"
              fieldTitle="Maior Mito"
              niche={formData.niche}
              onSelectExample={(text) => handleChange('marketMyth', text)}
            />
          </div>
          <textarea
            rows={2}
            required
            disabled={isFormLocked}
            value={formData.marketMyth}
            onChange={(e) => handleChange('marketMyth', e.target.value)}
            placeholder="Qual a mentira popular que você desmente no seu nicho?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* Big Action Button */}
        <div className="pt-4 pb-6">
          {!isComplete ? (
            <button
              type="submit"
              disabled={isFormLocked}
              className={`w-full py-4 px-6 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center space-x-2 ${
                isFormLocked
                  ? 'bg-neutral-800 text-neutral-400 cursor-not-allowed border border-neutral-700'
                  : 'bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white shadow-red-900/30 hover:shadow-red-600/40 border border-red-500/40 cursor-pointer'
              }`}
            >
              {isFormLocked ? (
                <>
                  <div className="w-4 h-4 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
                  <span>{buttonText}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>Gerar Meu Canal</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDownloadDossier}
              className="w-full py-4 px-6 rounded-xl font-bold text-sm tracking-wide bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white shadow-lg shadow-emerald-900/30 border border-emerald-500/40 cursor-pointer transition-all flex items-center justify-center space-x-2 animate-bounce"
            >
              <FileText className="w-5 h-5" />
              <span>Baixar Meu Dossiê Estratégico (PDF)</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
