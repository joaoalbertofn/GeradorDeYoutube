import fs from 'fs';
import path from 'path';

export interface KnowledgeBaseExample {
  folderName: string;
  nicho: string;
  especializacao: string;
  dorPrincipal: string;
  desejoPrincipal: string;
  diferencial: string;
  maiorMito: string;
  banner: {
    titulo: string;
    subtitulo: string;
  };
  titulosExemplo: string[];
}

/**
 * Utility to dynamically read all training examples from /knowledge-base folder
 */
export function getKnowledgeBaseExamples(): KnowledgeBaseExample[] {
  try {
    const kbDir = path.join(process.cwd(), 'knowledge-base');
    if (!fs.existsSync(kbDir)) {
      return [];
    }

    const subfolders = fs.readdirSync(kbDir, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);

    const examples: KnowledgeBaseExample[] = [];

    for (const folder of subfolders) {
      const jsonPath = path.join(kbDir, folder, 'dados.json');
      if (fs.existsSync(jsonPath)) {
        try {
          const raw = fs.readFileSync(jsonPath, 'utf-8');
          const data = JSON.parse(raw);
          examples.push({
            folderName: folder,
            ...data,
          });
        } catch (err) {
          console.warn(`Erro ao ler dados.json da pasta knowledge-base/${folder}:`, err);
        }
      }
    }

    return examples;
  } catch (error) {
    console.warn('Erro ao carregar pasta /knowledge-base:', error);
    return [];
  }
}

/**
 * Format loaded examples as a clean text prompt snippet for Gemini Few-Shot Training
 */
export function getFormattedKnowledgeBasePrompt(): string {
  const examples = getKnowledgeBaseExamples();
  if (examples.length === 0) return '';

  let promptSnippet = '\n--- BASE DE CONHECIMENTO & EXEMPLOS DE REFERÊNCIA (FEW-SHOT TRINNING) ---\n';
  examples.forEach((ex, idx) => {
    promptSnippet += `EXEMPLO DE REFERÊNCIA #${idx + 1} (${ex.nicho}):\n`;
    promptSnippet += `- Especialização: ${ex.especializacao}\n`;
    promptSnippet += `- Dor: ${ex.dorPrincipal}\n`;
    promptSnippet += `- Desejo: ${ex.desejoPrincipal}\n`;
    promptSnippet += `- Diferencial: ${ex.diferencial}\n`;
    promptSnippet += `- Maior Mito: ${ex.maiorMito}\n`;
    promptSnippet += `- Banner Título: "${ex.banner?.titulo}"\n`;
    promptSnippet += `- Banner Subtítulo: "${ex.banner?.subtitulo}"\n`;
    promptSnippet += `- Títulos Magnéticos de Exemplo:\n`;
    ex.titulosExemplo.forEach((t) => {
      promptSnippet += `  * ${t}\n`;
    });
    promptSnippet += '\n';
  });
  promptSnippet += '--------------------------------------------------------------\n';

  return promptSnippet;
}
