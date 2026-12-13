import fs from 'fs';
import path from 'path';

export interface MarkdownFileExample {
  fileName: string;
  content: string;
  keywords: string[];
}

const NICHE_KEYWORDS_MAP: Record<string, string[]> = {
  '01-marketing-digital.md': ['marketing', 'vendas', 'digital', 'youtube', 'negócio', 'negocio', 'clientes', 'tráfego', 'trafego', 'infoproduto', 'consultor', 'mentoria', 'agência', 'agencia'],
  '02-nutricao-emagrecimento.md': ['nutri', 'emagrec', 'saúde', 'saude', 'dieta', 'fitness', 'treino', 'médic', 'medic', 'alimenta', 'peso', 'estética', 'estetica', 'clínica', 'clinica'],
  '03-financas-investimentos.md': ['finan', 'invest', 'dinheiro', 'bolsa', 'dividend', 'renda', 'patrimôn', 'patrimon', 'aposent', 'contabil', 'econom', 'cripto', 'ações', 'acoes'],
  '04-advocacia-trabalhista.md': ['advoc', 'direito', 'juríd', 'jurid', 'trabalh', 'processo', 'imposto', 'tribut', 'inventário', 'inventario', 'advogad', 'lei', 'previdenc'],
  '05-odontologia-estetica.md': ['odonto', 'dent', 'sorriso', 'implante', 'lente', 'clareamento', 'harmoniz', 'ortodont', 'consultório', 'consultorio'],
  '06-tecnologia-programacao.md': ['tecnolog', 'program', 'dev', 'software', 'código', 'codigo', 'carreira', 'ti', 'dados', 'ia', 'inteligência', 'fullstack', 'backend', 'frontend', 'cloud'],
};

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
  return results.sort();
}

export function getKnowledgeBaseMarkdownExamples(): MarkdownFileExample[] {
  try {
    const kbDir = path.join(process.cwd(), 'knowledge-base');
    const mdFilePaths = findAllMarkdownFiles(kbDir);
    const examples: MarkdownFileExample[] = [];

    for (const filePath of mdFilePaths) {
      try {
        const fileName = path.basename(filePath);
        const content = fs.readFileSync(filePath, 'utf-8').trim();
        examples.push({
          fileName,
          content,
          keywords: NICHE_KEYWORDS_MAP[fileName] || [],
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
 * Selects the top 1-2 most relevant niche reference examples to avoid token waste
 * and prevent cross-niche contamination in Gemini prompts.
 */
export function getFormattedKnowledgeBasePrompt(nicheInput = '', specializationInput = ''): string {
  const examples = getKnowledgeBaseMarkdownExamples();
  if (examples.length === 0) return '';

  const query = `${nicheInput} ${specializationInput}`.toLowerCase();

  const scored = examples.map((ex) => {
    let score = 0;
    for (const kw of ex.keywords) {
      if (query.includes(kw)) score += 3;
    }
    const firstLine = ex.content.split('\n')[0].toLowerCase();
    for (const token of query.split(/\s+/).filter((t) => t.length >= 4)) {
      if (firstLine.includes(token)) score += 2;
    }
    return { ex, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick top matched niche example + 1 secondary structural example (max 2)
  const selected: MarkdownFileExample[] = [];
  if (scored[0] && scored[0].score > 0) {
    selected.push(scored[0].ex);
    if (scored[1]) selected.push(scored[1].ex);
  } else {
    // General fallback: pick 2 diverse examples (marketing + nutrition/tech) for structure only
    selected.push(examples[0]);
    if (examples.length > 1) selected.push(examples[1]);
  }

  let promptSnippet = '\n=================================================================\n';
  promptSnippet += '   EXEMPLOS DE REFERÊNCIA DA METODOLOGIA (USE APENAS COMO ESTRUTURA — ADAPTE 100% AO NICHO DO CLIENTE)\n';
  promptSnippet += '=================================================================\n\n';

  selected.forEach((ex, idx) => {
    promptSnippet += `--- REFERÊNCIA #${idx + 1} (${ex.fileName}) ---\n`;
    promptSnippet += `${ex.content}\n\n`;
  });

  promptSnippet += '=================================================================\n\n';
  return promptSnippet;
}
