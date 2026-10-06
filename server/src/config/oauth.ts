import { type FastifyOAuth2Options, fastifyOauth2 } from '@fastify/oauth2';
import { env } from './env';

export const googleOauthOptions: FastifyOAuth2Options = {
	name: 'googleOAuth2',
	scope: ['profile', 'email'],
	credentials: {
		client: {
			id: env.GOOGLE_CLIENT_ID,
			secret: env.GOOGLE_CLIENT_SECRET,
		},
		auth: fastifyOauth2.GOOGLE_CONFIGURATION,
	},
	startRedirectPath: '/auth/oauth/google/redirect',
	callbackUri: new URL('/auth/oauth/google/callback', env.API_URL).toString(),
};
