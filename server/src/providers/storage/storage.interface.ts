/**
 * Contrato de armazenamento de arquivos.
 *
 * Os tipos aqui são neutros de propósito — nenhum tipo do SDK do provedor
 * aparece. É o que permite trocar Cloudinary por S3 sem tocar em quem consome:
 * o módulo importa a capacidade (`#/shared/providers/storage`), nunca o arquivo
 * do fornecedor.
 */

export interface UploadFileInput {
	/** Buffer bruto do arquivo recebido na requisição. */
	buffer: Buffer;

	/** Nome original do arquivo. Serve de base para a chave gerada. */
	filename: string;

	/** MIME type informado no multipart. Vem do cliente — não é confiável. */
	contentType: string;

	/** Pasta lógica de destino. Sem valor, o arquivo vai para a raiz. */
	folder?: string;
}

export interface UploadedFile {
	/**
	 * Identificador do arquivo no provedor. É o que precisa ser **persistido**
	 * para excluir depois — a `url` não serve para isso.
	 */
	key: string;

	/** URL pública e servida por HTTPS. */
	url: string;

	/** Dimensões e formato: só existem quando o arquivo é imagem ou vídeo. */
	width?: number;
	height?: number;
	format?: string;

	/** Tamanho final em bytes, já do lado do provedor. */
	size: number;
}

export interface StorageProvider {
	upload(input: UploadFileInput): Promise<UploadedFile>;

	/**
	 * Remove o arquivo. É **idempotente**: excluir uma `key` que não existe mais
	 * não é erro, porque o efeito desejado já vale.
	 */
	delete(key: string): Promise<void>;
}
