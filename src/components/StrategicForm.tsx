import React, { useRef } from 'react';
import { FormData, GenerationPhase, ThumbnailRenderMode } from '../types';
import { NicheExamplesPopover } from './NicheExamplesPopover';
import { 
  Upload, 
  User, 
  Mail, 
  Sparkles, 
  CheckCircle2, 
  X,
  Zap,
  RotateCcw,
  RefreshCw,
  Save,
  BookmarkCheck,
  Globe,
  AtSign,
  Sliders
} from 'lucide-react';

interface StrategicFormProps {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  phase: GenerationPhase;
  buttonText: string;
  onSubmit: (e: React.FormEvent) => void;
  onClearCache?: () => void;
  onSaveTestProfile?: () => void;
  onLoadTestProfile?: () => void;
  hasSavedProfile?: boolean;
  toastMessage?: string | null;
  renderMode?: ThumbnailRenderMode;
  setRenderMode?: (mode: ThumbnailRenderMode) => void;
}

// Keep high-resolution (960x960 JPEG 0.90) portrait for accurate AI facial likeness (stored in IndexedDB)
const compressImage = (file: File, maxWidth = 960, maxHeight = 960): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.9));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
};

export const StrategicForm: React.FC<StrategicFormProps> = ({
  formData,
  setFormData,
  phase,
  buttonText,
  onSubmit,
  onClearCache,
  onSaveTestProfile,
  onLoadTestProfile,
  hasSavedProfile,
  toastMessage,
  renderMode = 'hybrid',
  setRenderMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form is locked ONLY while generation is in progress, NEVER after completion
  const isGenerating = phase !== 'idle' && phase !== 'complete';
  const hasGenerated = phase === 'complete';

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressed = await compressImage(file);
      if (compressed) {
        setFormData((prev) => ({ ...prev, profilePhoto: compressed }));
      }
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData((prev) => ({ ...prev, profilePhoto: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="h-full flex flex-col bg-[#121212] border-r border-[#272727] text-neutral-200 overflow-y-auto">
      {/* Form Header Title Banner & Quick Dev Tools */}
      <div className="p-4 md:p-5 border-b border-[#272727] bg-[#181818]/80 sticky top-0 backdrop-blur-md z-10">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-red-500 shrink-0">
            <Zap className="w-4 h-4 fill-red-500" />
            <span>Configuração Estratégica</span>
          </div>

          {/* Quick Testing & Cache Buttons */}
          <div className="flex items-center space-x-1.5 shrink-0">
            {onLoadTestProfile && (
              <button
                type="button"
                onClick={onLoadTestProfile}
                disabled={isGenerating}
                className="flex items-center space-x-1 text-xs text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 rounded-lg transition-all disabled:opacity-50 font-medium"
                title="Preencher formulário com dados de teste salvos"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{hasSavedProfile ? 'Meu Perfil' : 'Preencher Teste'}</span>
              </button>
            )}

            {onSaveTestProfile && (
              <button
                type="button"
                onClick={onSaveTestProfile}
                disabled={isGenerating}
                className="flex items-center space-x-1 text-xs text-neutral-300 hover:text-white bg-[#222] hover:bg-[#2a2a2a] border border-[#3f3f3f] px-2 py-1 rounded-lg transition-all disabled:opacity-50"
                title="Salvar preenchimento atual como perfil de teste padrão"
              >
                <Save className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salvar Perfil</span>
              </button>
            )}

            {onClearCache && (
              <button
                type="button"
                onClick={onClearCache}
                disabled={isGenerating}
                className="flex items-center space-x-1 text-xs text-neutral-400 hover:text-red-400 bg-[#222] hover:bg-[#2a2a2a] border border-[#3f3f3f] px-2 py-1 rounded-lg transition-all disabled:opacity-50"
                title="Limpar formulário"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Resetar</span>
              </button>
            )}
          </div>
        </div>

        <h1 className="text-lg md:text-xl font-bold text-white tracking-tight">
          Crie seu Canal do YouTube com IA
        </h1>

        {/* Toast feedback message */}
        {toastMessage && (
          <div className="mt-2 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/40 rounded-lg text-emerald-400 text-xs flex items-center space-x-2 animate-fadeIn">
            <BookmarkCheck className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className="font-medium">{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Form Content */}
      <form onSubmit={onSubmit} className="p-6 space-y-6 flex-1">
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
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            className={`relative flex items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all ${
              isGenerating ? 'opacity-60 cursor-not-allowed border-[#3f3f3f]' : 'cursor-pointer border-[#3f3f3f] hover:border-red-500/60 bg-[#181818] hover:bg-[#1f1f1f]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              disabled={isGenerating}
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
                  {!isGenerating && (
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                disabled={isGenerating}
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
                disabled={isGenerating}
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
            disabled={isGenerating}
            value={formData.niche}
            onChange={(e) => handleChange('niche', e.target.value)}
            placeholder="Ex: Nutrição, Advocacia, Programação, Finanças, Odontologia, Marketing..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
          />
        </div>

        {/* 5. Especialização / Subnicho com Sugestão IA */}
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
            disabled={isGenerating}
            value={formData.specialization}
            onChange={(e) => handleChange('specialization', e.target.value)}
            placeholder="Descreva quem você ajuda e qual o meio..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 6. Principal dor dos clientes */}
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
            disabled={isGenerating}
            value={formData.mainPain}
            onChange={(e) => handleChange('mainPain', e.target.value)}
            placeholder="O que tira o sono da sua audiência hoje?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 7. Principal desejo resolvido */}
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
            rows={3}
            required
            disabled={isGenerating}
            value={formData.mainDesire}
            onChange={(e) => handleChange('mainDesire', e.target.value)}
            placeholder="Qual a grande transformação ou cenário dos sonhos entregue?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 8. Pelo que você é conhecido(a)? */}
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
            disabled={isGenerating}
            value={formData.knownFor}
            onChange={(e) => handleChange('knownFor', e.target.value)}
            placeholder="Qual seu método ou diferencial marcante no mercado?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 9. O perfil do cliente ideal */}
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
            disabled={isGenerating}
            value={formData.idealClient}
            onChange={(e) => handleChange('idealClient', e.target.value)}
            placeholder="Quem é o cliente que tem facilidade e ama atender?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 10. O maior mito do mercado */}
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
            disabled={isGenerating}
            value={formData.marketMyth}
            onChange={(e) => handleChange('marketMyth', e.target.value)}
            placeholder="Qual a mentira popular que você desmente no seu nicho?..."
            className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none disabled:opacity-60"
          />
        </div>

        {/* 11. Instagram e Website (Opcionais — exibidos no Sobre e Descrição) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-neutral-700/60 text-neutral-300 flex items-center justify-center text-[10px] font-bold">11</span>
              <span>Instagram (Opcional)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <AtSign className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                disabled={isGenerating}
                value={formData.instagram || ''}
                onChange={(e) => handleChange('instagram', e.target.value)}
                placeholder="@seuperfil"
                className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-200 flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-neutral-700/60 text-neutral-300 flex items-center justify-center text-[10px] font-bold">12</span>
              <span>Site / Link (Opcional)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                disabled={isGenerating}
                value={formData.website || ''}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="https://seusite.com.br"
                className="w-full bg-[#181818] border border-[#3f3f3f] focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* Thumbnail Render Mode Selector */}
        {setRenderMode && (
          <div className="p-3 rounded-xl bg-[#181818] border border-[#2d2d2d] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-neutral-300 flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-red-400" />
                <span>Estilo das Thumbnails</span>
              </span>
              <span className="text-[10px] text-neutral-500">1280×720 (16:9)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => setRenderMode('hybrid')}
                className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-all text-left cursor-pointer ${
                  renderMode === 'hybrid'
                    ? 'bg-red-600/15 border-red-500/60 text-white'
                    : 'bg-[#121212] border-[#2e2e2e] text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <div>Híbrido (Recomendado)</div>
                <div className="text-[9px] text-neutral-400 font-normal mt-0.5">Cena IA + Texto PT-BR nítido</div>
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => setRenderMode('full_ai')}
                className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-all text-left cursor-pointer ${
                  renderMode === 'full_ai'
                    ? 'bg-red-600/15 border-red-500/60 text-white'
                    : 'bg-[#121212] border-[#2e2e2e] text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <div>100% IA Generativa</div>
                <div className="text-[9px] text-neutral-400 font-normal mt-0.5">Cena e texto gerados pela IA</div>
              </button>
            </div>
          </div>
        )}

        {/* Big Action Button (ALWAYS ALIVE FOR GENERATING & RE-GENERATING) */}
        <div className="pt-4 pb-6">
          <button
            type="submit"
            disabled={isGenerating}
            className={`w-full py-4 px-6 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center space-x-2 ${
              isGenerating
                ? 'bg-neutral-800 text-neutral-400 cursor-not-allowed border border-neutral-700'
                : hasGenerated
                ? 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white shadow-red-900/40 border border-red-500/40 cursor-pointer active:scale-[0.98]'
                : 'bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white shadow-red-900/30 hover:shadow-red-600/40 border border-red-500/40 cursor-pointer'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
                <span>{buttonText}</span>
              </>
            ) : hasGenerated ? (
              <>
                <RefreshCw className="w-5 h-5 text-amber-300" />
                <span>Regerar Canal com Novas Alterações</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Gerar Meu Canal</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
