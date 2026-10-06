/**
 * Utilitários de string para o CLI de scaffolding.
 *
 * Todos aceitam qualquer convenção de entrada (kebab-case, snake_case,
 * camelCase ou PascalCase) e normalizam para o formato desejado, para que
 * `gen module order-items` e `gen module orderItems` produzam o mesmo módulo.
 */

/** Quebra uma string em palavras, respeitando limites de camelCase e separadores. */
function splitWords(value: string): string[] {
	return value
		.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
		.replace(/[_-]+/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean);
}

export function toPascalCase(value: string): string {
	return splitWords(value)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
		.join('');
}

export function toCamelCase(value: string): string {
	const pascal = toPascalCase(value);
	return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

export function toKebabCase(value: string): string {
	return splitWords(value)
		.map((word) => word.toLowerCase())
		.join('-');
}

export function toSnakeCase(value: string): string {
	return splitWords(value)
		.map((word) => word.toLowerCase())
		.join('_');
}

/** `order-items` → `ORDER_ITEMS`. Formato do `code` dos erros de domínio. */
export function toScreamingSnakeCase(value: string): string {
	return toSnakeCase(value).toUpperCase();
}

/**
 * Normaliza o nome de um módulo em segmentos de caminho, para suportar módulos
 * aninhados (`auth/oauth/google` → `['auth', 'oauth', 'google']`). Cada segmento
 * é convertido para kebab-case; um módulo plano vira um array de um item.
 */
export function toModuleSegments(value: string): string[] {
	return value
		.split(/[/\\]+/)
		.map((segment) => toKebabCase(segment))
		.filter(Boolean);
}
