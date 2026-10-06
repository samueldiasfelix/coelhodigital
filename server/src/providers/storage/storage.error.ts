import { AppError } from '#/shared/errors/app.error';

/**
 * Base dos erros de armazenamento.
 *
 * Estende `AppError` de propósito: o `error-handler` só monta o envelope
 * `{ code, message }` para instâncias de `AppError`. Uma hierarquia paralela
 * cairia no ramo de erro inesperado e viraria 500 genérico — o cliente perderia
 * a razão da falha e o log encheria de falso alarme.
 *
 * 502 porque quem falhou foi um serviço externo, não a requisição do cliente —
 * a mesma leitura que `mail.send` faz do Resend.
 *
 * A `cause` vai para `details`, que **nunca** é enviado ao cliente: é onde mora
 * a mensagem crua do SDK, com nome de pasta, chave e afins.
 */
export class StorageError extends AppError {
	constructor(message: string, code: string, cause?: unknown) {
		super(message, 502, code, cause);
	}
}

export class StorageUploadError extends StorageError {
	constructor(cause?: unknown) {
		super(
			'Não foi possível fazer upload do arquivo.',
			'STORAGE_UPLOAD_ERROR',
			cause,
		);
	}
}

export class StorageDeleteError extends StorageError {
	constructor(cause?: unknown) {
		super('Não foi possível excluir o arquivo.', 'STORAGE_DELETE_ERROR', cause);
	}
}
