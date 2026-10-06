import { Readable } from 'node:stream';
import {
	v2 as cloudinary,
	type UploadApiOptions,
	type UploadApiResponse,
} from 'cloudinary';
import { env } from '#/config/env';
import { StorageDeleteError, StorageUploadError } from './storage.error';
import type {
	StorageProvider,
	UploadedFile,
	UploadFileInput,
} from './storage.interface';

// Configuração global do SDK — efeito colateral do import, por isso vive aqui
// e não em `config/`, que precisa poder ser importado sem consequência.
cloudinary.config({
	cloud_name: env.CLOUDINARY_CLOUD_NAME,
	api_key: env.CLOUDINARY_API_KEY,
	api_secret: env.CLOUDINARY_API_SECRET,
});

/** Traduz a resposta do SDK no DTO neutro do contrato. */
function toUploadedFile(result: UploadApiResponse): UploadedFile {
	return {
		key: result.public_id,
		// `secure_url`, nunca `url`: a segunda vem em HTTP puro e o navegador
		// bloqueia como conteúdo misto assim que a página está em HTTPS.
		url: result.secure_url,
		width: result.width,
		height: result.height,
		format: result.format,
		size: result.bytes,
	};
}

/**
 * Armazenamento em Cloudinary.
 *
 * O client fica privado ao arquivo pelo mesmo motivo do `mail`: exportá-lo cru
 * abriria caminho para chamadas sem a tradução de falha externa em
 * `StorageError`, que é o que faz o `error-handler` responder 502 em vez de
 * um 500 genérico.
 */
export const cloudinaryStorage: StorageProvider = {
	async upload(input: UploadFileInput): Promise<UploadedFile> {
		const options: UploadApiOptions = {
			folder: input.folder,

			// `auto` deixa o Cloudinary classificar o arquivo pelo conteúdo. O
			// `contentType` do multipart é declarado pelo cliente e mentir nele é
			// trivial — quem decide é quem inspeciona os bytes.
			resource_type: 'auto',

			// Mantém o nome original como base legível da chave, mas com sufixo
			// aleatório: dois uploads de `foto.png` não podem se sobrescrever.
			use_filename: true,
			unique_filename: true,
			filename_override: input.filename,
		};

		const result = await new Promise<UploadApiResponse>((resolve, reject) => {
			const uploadStream = cloudinary.uploader.upload_stream(
				options,
				(error, result) => {
					if (error) return reject(new StorageUploadError(error));
					if (!result)
						return reject(
							new StorageUploadError('Upload não retornou resultado.'),
						);

					resolve(result);
				},
			);

			// Sem este `error` o stream de origem falhando deixaria a Promise
			// pendurada para sempre — a requisição ficaria aberta até o timeout.
			Readable.from(input.buffer)
				.on('error', (error) => reject(new StorageUploadError(error)))
				.pipe(uploadStream);
		});

		return toUploadedFile(result);
	},

	async delete(key: string): Promise<void> {
		// O `destroy` assume `resource_type: 'image'`. Vídeo e arquivo `raw`
		// exigiriam o tipo junto da chave — quando entrar upload desses, o
		// `resource_type` precisa ser persistido com a `key`.
		const response = await cloudinary.uploader.destroy(key).catch((error) => {
			throw new StorageDeleteError(error);
		});

		// O SDK devolve `not found` com status 200, sem lançar. É sucesso: o
		// arquivo não estar lá é exatamente o efeito pedido.
		if (response.result !== 'ok' && response.result !== 'not found') {
			throw new StorageDeleteError(response.result);
		}
	},
};
