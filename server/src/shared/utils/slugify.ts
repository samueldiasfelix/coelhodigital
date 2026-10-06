/**
 * Converte uma string em um slug amigável para URLs.
 * @param text Texto de entrada que será transformado em slug
 * @returns String adequada para uso em URLs
 */
export function slugify(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-+|-+$/g, '');
}
