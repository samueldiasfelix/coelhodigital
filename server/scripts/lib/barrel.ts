import fs from 'node:fs';

/**
 * Helpers compartilhados para os arquivos barrel (`index.ts`) gerados.
 * Todos os barrels do projeto seguem o mesmo formato: um cabeçalho de aviso,
 * uma linha em branco e `export * from './<arquivo>';` em ordem alfabética.
 */

/** Monta o conteúdo de um barrel a partir dos arquivos `.ts` de um diretório. */
export function buildBarrelContent(dir: string, header: string): string {
	const exportLines = fs
		.readdirSync(dir)
		.filter((file) => file.endsWith('.ts') && file !== 'index.ts')
		.map((file) => file.replace(/\.ts$/, ''))
		.sort((a, b) => a.localeCompare(b))
		.map((name) => `export * from './${name}';`);

	return `${header}\n\n${exportLines.join('\n')}\n`;
}

/**
 * Escreve o barrel apenas quando o conteúdo muda.
 * Retorna `true` se o arquivo foi (re)escrito, `false` se já estava sincronizado.
 */
export function writeBarrelIfChanged(
	indexPath: string,
	content: string,
): boolean {
	if (fs.existsSync(indexPath)) {
		const currentContent = fs.readFileSync(indexPath, 'utf-8');
		if (currentContent === content) {
			return false;
		}
	}

	fs.writeFileSync(indexPath, content, 'utf-8');
	return true;
}
