import { z } from 'zod';

const envSchema = z.object({
	// SERVER
	APP_NAME: z.string().min(1),
	NODE_ENV: z
		.enum(['development', 'test', 'production'])
		.default('development'),
	PORT: z.coerce.number().default(3000),
	HOST: z.string().default('127.0.0.1'),
	FRONTEND_URL: z.url(),
	/**
	 * URL pública desta API. É o que monta o `callbackUri` do OAuth — o provedor
	 * redireciona o navegador para cá, então precisa ser um endereço que o
	 * usuário alcança, não o `HOST`/`PORT` de bind interno. Sem default de
	 * propósito: um fallback para `localhost` quebraria em produção de forma
	 * silenciosa, e o `redirect_uri` precisa bater com o cadastrado no provedor.
	 */
	API_URL: z.url(),

	// DATABASE
	DATABASE_URL: z.string().min(1),

	// REDIS
	/**
	 * Store do rate limit. Obrigatório, como o `DATABASE_URL`: com store em
	 * memória o contador vive no processo, e o limite efetivo vira
	 * `max × número de instâncias` no momento em que a aplicação escala — uma
	 * degradação silenciosa de controle de segurança.
	 */
	REDIS_URL: z.string().min(1),

	// SECURITY
	TOKEN_SECRET: z.string().min(1),
	JWT_SECRET: z.string().min(1),
	COOKIE_SECRET: z.string().min(1),

	// RESEND
	RESEND_API_KEY: z.string().min(1),
	MAIL_FROM: z.string().min(1),

	// CLOUDINARY
	CLOUDINARY_CLOUD_NAME: z.string().min(1),
	CLOUDINARY_API_KEY: z.string().min(1),
	CLOUDINARY_API_SECRET: z.string().min(1),

	// OAUTH
	// Google
	GOOGLE_CLIENT_ID: z.string().min(1),
	GOOGLE_CLIENT_SECRET: z.string().min(1),

	// EFI BANK
	EFI_BANK_SANDBOX: z
		.enum(['true', 'false'])
		.default('true')
		.transform((val) => val === 'true'),
	EFI_BANK_CLIENT_ID: z.string().min(1),
	EFI_BANK_CLIENT_SECRET: z.string().min(1),
	EFI_BANK_CERTIFICATE: z.string().min(1),
	EFI_BANK_PIX_KEY: z.string().min(1),
});

const _env = envSchema.safeParse(process.env);

if (_env.success === false) {
	console.error('Invalid environment variables.');
	console.error(z.treeifyError(_env.error));
	process.exit(1);
}

export const env = _env.data;
