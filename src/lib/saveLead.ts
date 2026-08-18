import { FormData } from '@/types';

/**
 * Envia os dados do formulário para a planilha do Google Sheets através do Webhook do Apps Script.
 * Executado exclusivamente no lado do servidor (Server-side) para proteger a URL e credenciais.
 */
export async function saveLeadToGoogleSheets(formData: FormData): Promise<boolean> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  if (!webhookUrl || webhookUrl.trim() === '') {
    console.warn('⚠️ [saveLead] GOOGLE_SHEETS_WEBHOOK_URL não está configurada no .env.local');
    return false;
  }

  try {
    // Mapeamento completo com aliasing (em inglês e português) para garantir compatibilidade
    // com qualquer variação de leitura do Google Apps Script (e.parameter ou JSON e.postData)
    const leadData: Record<string, string> = {
      // Chaves padrão em camelCase
      fullName: formData.fullName || '',
      email: formData.email || '',
      niche: formData.niche || '',
      specialization: formData.specialization || '',
      mainPain: formData.mainPain || '',
      mainDesire: formData.mainDesire || '',
      knownFor: formData.knownFor || '',
      idealClient: formData.idealClient || '',
      marketMyth: formData.marketMyth || '',

      // Aliases em português alinhados com os cabeçalhos da planilha do Google Sheets
      nome: formData.fullName || '',
      'Nome/Empresa': formData.fullName || '',
      Email: formData.email || '',
      Nicho: formData.niche || '',
      topico: formData.specialization || '',
      'Tópico': formData.specialization || '',
      problema: formData.mainPain || '',
      'Problema': formData.mainPain || '',
      solucao: formData.mainDesire || '',
      'Solução': formData.mainDesire || '',
      servico: formData.knownFor || '',
      'Serviço': formData.knownFor || '',
      publicoAlvo: formData.idealClient || '',
      'Público-Alvo': formData.idealClient || '',
      objecao: formData.marketMyth || '',
      'Objeção': formData.marketMyth || '',
    };

    // No Node.js fetch, requisições POST para Google Apps Script sofrem redirecionamento 302,
    // convertendo POST para GET e descartando o corpo (body). Passar os dados também via URL SearchParams
    // garante que o Apps Script receba os parâmetros via `e.parameter` independentemente do redirecionamento.
    const queryParams = new URLSearchParams();
    Object.entries(leadData).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });

    const targetUrl = `${webhookUrl}${webhookUrl.includes('?') ? '&' : '?'}${queryParams.toString()}`;

    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(leadData),
      redirect: 'follow',
    });

    if (res.ok) {
      console.log('✅ [saveLead] Lead enviado com sucesso para a planilha do Google Sheets!');
      return true;
    } else {
      console.error('❌ [saveLead] Erro ao enviar lead para Google Sheets, status:', res.status);
      return false;
    }
  } catch (error: any) {
    console.error('❌ [saveLead] Exceção ao tentar salvar lead no Google Sheets:', error?.message || error);
    return false;
  }
}

