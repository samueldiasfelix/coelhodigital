import type { FastifyHelmetOptions } from '@fastify/helmet';
import { env } from './env';

export const helmetConfig: FastifyHelmetOptions = {
	// A CSP padrão do helmet bloqueia script inline, e a página do Scalar em
	// `/docs` monta a configuração dela exatamente assim — com a padrão, a
	// documentação abre em branco.
	//
	// `'unsafe-inline'` custa pouco aqui: CSP governa o que um documento HTML
	// pode carregar, e a única página HTML servida por este servidor é a própria
	// documentação, que não renderiza dado de usuário. As respostas da API são
	// JSON. Se um dia o servidor devolver HTML com conteúdo de terceiros, esta
	// decisão precisa ser revista.
	contentSecurityPolicy: {
		directives: {
			defaultSrc: [`'self'`],
			scriptSrc: [`'self'`, `'unsafe-inline'`],
			styleSrc: [`'self'`, `'unsafe-inline'`],
			imgSrc: [`'self'`, 'data:', 'https:'],
			fontSrc: [`'self'`, 'data:'],
			connectSrc: [`'self'`],
			objectSrc: [`'none'`],
			frameAncestors: [`'none'`],
		},
	},
	// HSTS só faz sentido sob HTTPS. O navegador ignora o header em
	// `http://localhost`, mas deixá-lo ligado por engano em um domínio de teste
	// servido por HTTP tranca o acesso àquele host por meses.
	hsts: env.NODE_ENV === 'production',
};
