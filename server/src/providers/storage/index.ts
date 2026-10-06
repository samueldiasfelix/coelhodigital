import { cloudinaryStorage } from './cloudinary.provider';

export * from './storage.error';
export type * from './storage.interface';

/**
 * Implementação de armazenamento em uso.
 *
 * Quem consome importa `storage` daqui, e não `cloudinary.provider` direto —
 * trocar de fornecedor vira uma linha neste arquivo em vez de um replace por
 * todo o `src/`.
 */
export const storage = cloudinaryStorage;
