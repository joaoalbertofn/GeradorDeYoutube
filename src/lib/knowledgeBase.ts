import fs from 'fs';
import path from 'path';

export interface MarkdownFileExample {
  fileName: string;
  content: string;
}

/**
 * Helper function to recursively find all .md files in knowledge-base folder
 */
function findAllMarkdownFiles(dir: string): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  const list = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of list) {
    const fullPath = path.join(dir, file.name);
    if (file.isDirectory()) {
      results = results.concat(findAllMarkdownFiles(fullPath));
    } else if (file.isFile() && file.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Dynamically reads all Markdown (.md) training files from /knowledge-base folder
 */
export function getKnowledgeBaseMarkdownExamples(): MarkdownFileExample[] {
  try {
    const kbDir = path.join(process.cwd(), 'knowledge-base');
    const mdFilePaths = findAllMarkdownFiles(kbDir);

    const examples: MarkdownFileExample[] = [];

    for (const filePath of mdFilePaths) {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        examples.push({
          fileName: path.basename(filePath),
          content: content.trim(),
        });
      } catch (err) {
        console.warn(`Erro ao ler arquivo Markdown ${filePath}:`, err);
      }
    }

    return examples;
  } catch (error) {
    console.warn('Erro ao carregar pasta /knowledge-base:', error);
    return [];
  }
}

/**
 * Formats all loaded Markdown files into a consolidated "DIRETRIZ DE OURO MULTI-NICHO"
 * for Gemini Few-Shot Training & Business Rules Reinforcement.
 */
export function getFormattedKnowledgeBasePrompt(): string {
  const examples = getKnowledgeBaseMarkdownExamples();
  if (examples.length === 0) return '';

  let promptSnippet = '\n=================================================================\n';
  promptSnippet += '   BASE DE CONHECIMENTO & DIRETRIZ DE OURO DA METODOLOGIA (FEW-SHOT)\n';
  promptSnippet += '=================================================================\n';
  promptSnippet += 'Estude atentamente os exemplos reais abaixo para entender como a nossa metodologia transforma respostas do formulário em canais de altíssima conversão:\n\n';

  examples.forEach((ex, idx) => {
    promptSnippet += `--- EXEMPLO DE REFERÊNCIA #${idx + 1} (${ex.fileName}) ---\n`;
    promptSnippet += `${ex.content}\n\n`;
  });

  promptSnippet += '=================================================================\n';
  promptSnippet += 'FIM DA BASE DE CONHECIMENTO\n';
  promptSnippet += '=================================================================\n\n';

  return promptSnippet;
}
