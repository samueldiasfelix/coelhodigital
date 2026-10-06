import csrf from '@fastify/csrf-protection';
import fp from 'fastify-plugin';
import {
	CSRF_SECRET_COOKIE_NAME,
	csrfSecretCookieOptions,
	XSRF_TOKEN_COOKIE_NAME,
	xsrfTokenCookieOptions,
} from '#/config/cookie';

/**
 * Proteção CSRF com dois cookies.
 *
 * - `_csrf` guarda o **segredo**, `httpOnly` e assinado. Nunca sai do navegador
 *   por JavaScript.
 * - `XSRF-TOKEN` guarda o **token** derivado dele, legível por JavaScript, para
 *   o cliente conseguir devolvê-lo num header.
 *
 * Expor o token não enfraquece nada: ele só vale acompanhado do segredo, que
 * continua inacessível. É o que separa este desenho do double-submit ingênuo —
 * lá, quem consegue escrever um cookie (um subdomínio comprometido, por
 * exemplo) forja a requisição inteira; aqui, um `XSRF-TOKEN` plantado à toa não
 * casa com o segredo e é recusado.
 *
 * O ganho é de integração: `axios` e Angular leem `XSRF-TOKEN` e mandam o
 * header sozinhos, sem uma chamada prévia. Quem usa `fetch` lê o cookie e
 * repassa numa linha.
 *
 * O cookie de sessão já é `sameSite: 'lax'`, o que sozinho barra POST/DELETE
 * vindos de outro site. Isto é a segunda camada, para o que `lax` não cobre —
 * navegador antigo sem suporte a `SameSite`, ou um subdomínio comprometido, que
 * conta como same-site.
 *
 * Só as rotas autenticadas que mudam estado usam `app.csrfProtection`. Os
 * endpoints públicos de login ficam de fora de propósito: CSRF explora a
 * credencial ambiente que o navegador envia sozinho, e ali ainda não existe
 * sessão nenhuma para ser abusada.
 *
 * Depende de `cookie`: o `@fastify/csrf-protection` grava o segredo num cookie
 * assinado e falha na inicialização se o `@fastify/cookie` ainda não estiver
 * registrado. O hook abaixo, por ser global, só alcança rotas registradas
 * depois — quem registra rotas próprias declara `csrf` em `dependencies`.
 */
export default fp(
	async (app) => {
		await app.register(csrf, {
			cookieOpts: csrfSecretCookieOptions,
			// O padrão do plugin também aceita o token pelo corpo (`_csrf`), o que não
			// funciona com `onRequest` — o corpo ainda nem foi lido nessa fase.
			// Aceitamos os dois headers customizados: `x-csrf-token` para quem monta a
			// requisição à mão, `x-xsrf-token` porque é o que o `axios` envia sozinho.
			//
			// Restringir a headers customizados é a recomendação do OWASP: um `<form>`
			// de outro site não consegue definir header algum, e `fetch` com header
			// customizado obriga o preflight de CORS — que a nossa política de origem
			// única recusa.
			getToken: (request) => {
				const token =
					request.headers['x-csrf-token'] ?? request.headers['x-xsrf-token'];

				// Header repetido chega como array. Devolver o array faria a comparação
				// falhar de um jeito difícil de diagnosticar; `undefined` cai no mesmo
				// caminho de "token ausente", que é o tratamento correto.
				return typeof token === 'string' ? token : undefined;
			},
		});

		// Garante o par de cookies antes de o cliente precisar dele.
		//
		// Só emite quando o segredo ainda não existe: regerar a cada requisição
		// invalidaria o token que outra aba acabou de ler.
		app.addHook('onRequest', async (request, reply) => {
			if (request.cookies[CSRF_SECRET_COOKIE_NAME]) {
				return;
			}

			// `generateCsrf` já grava o cookie do segredo com os `cookieOpts` acima.
			const token = reply.generateCsrf();

			reply.setCookie(XSRF_TOKEN_COOKIE_NAME, token, xsrfTokenCookieOptions);
		});
	},
	{ name: 'csrf', dependencies: ['cookie'] },
);
