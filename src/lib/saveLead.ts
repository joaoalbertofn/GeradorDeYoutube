import { FormData } from '@/types';

/**
 * Envia os dados do formulário para a planilha do Google Sheets através do Webhook do Apps Script.
 * Executado exclusivamente no lado do servidor (Server-side) via POST JSON (sem expor PII na URL).
 */
export async function saveLeadToGoogleSheets(formData: FormData): Promise<boolean> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  if (!webhookUrl || webhookUrl.trim() === '') {
    return false;
  }

  try {
    const leadData: Record<string, string> = {
      fullName: formData.fullName || '',
      email: formData.email || '',
      niche: formData.niche || '',
      specialization: formData.specialization || '',
      mainPain: formData.mainPain || '',
      mainDesire: formData.mainDesire || '',
      knownFor: formData.knownFor || '',
      idealClient: formData.idealClient || '',
      marketMyth: formData.marketMyth || '',
      instagram: formData.instagram || '',
      website: formData.website || '',

      // Aliases em português para compatibilidade com a planilha existente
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

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(leadData),
      redirect: 'follow',
    });

    if (res.ok) {
      console.log('✅ [saveLead] Lead enviado com sucesso para o Google Sheets.');
      return true;
    }

    console.warn('⚠️ [saveLead] Resposta não-OK do webhook Google Sheets:', res.status);
    return false;
  } catch (error: unknown) {
    console.error(
      '❌ [saveLead] Erro ao salvar lead:',
      error instanceof Error ? error.message : error
    );
    return false;
  }
}
