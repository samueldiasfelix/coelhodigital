import {
	GoogleAccountAlreadyLinkedError,
	GoogleAccountTakenError,
} from '../google.error';
import type { GoogleProfile } from '../google.interface';
import { googleRepository } from '../google.repository';
import { GOOGLE_PROVIDER } from '../google.util';

/**
 * Vincula a conta Google ao usuário já autenticado (intenção `connect`).
 *
 * Idempotente quando o vínculo já é do próprio usuário: repetir o fluxo não é
 * erro, é o usuário clicando duas vezes.
 */
export async function connectGoogleProvider(
	profile: GoogleProfile,
	userId: string,
) {
	const linked = await googleRepository.findByProviderAccount(
		GOOGLE_PROVIDER,
		profile.sub,
	);

	if (linked) {
		// Vinculada a outra pessoa: seguir adiante roubaria a conta Google de quem
		// a registrou primeiro.
		if (linked.userId !== userId) {
			throw new GoogleAccountTakenError(profile.sub);
		}

		return {
			provider: GOOGLE_PROVIDER,
			providerAccountId: profile.sub,
		};
	}

	const current = await googleRepository.findByUser(userId, GOOGLE_PROVIDER);

	if (current) {
		throw new GoogleAccountAlreadyLinkedError();
	}

	await googleRepository.link({
		userId,
		provider: GOOGLE_PROVIDER,
		providerAccountId: profile.sub,
	});

	return { provider: GOOGLE_PROVIDER, providerAccountId: profile.sub };
}
