import z from "zod"

export const checkoutSchema = z
  .object({
    email: z.string().trim().email('Digite um e-mail válido.'),
    confirmEmail: z.string().trim().email('Digite um e-mail válido.'),
    name: z.string().trim().min(3, 'Informe seu nome completo.'),
    document: z.string().trim().min(11, 'Informe seu CPF ou CNPJ.').max(18, 'Documento inválido.'),
    coupon: z.string().trim().optional().or(z.literal('')),
    paymentMethod: z.enum(['pix', 'credit-card']).default('pix'),
    cardNumber: z.string().trim().optional().or(z.literal('')),
    expiration: z.string().trim().optional().or(z.literal('')),
    cvv: z.string().trim().optional().or(z.literal('')),
    holderName: z.string().trim().optional().or(z.literal('')),
    installments: z.string().trim().optional().or(z.literal('1')),
  })
  .refine((data) => data.email === data.confirmEmail, {
    path: ['confirmEmail'],
    message: 'Os e-mails não coincidem.',
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== 'credit-card') return
    if (!data.cardNumber?.trim()) ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'Informe o número do cartão.' })
    if (!data.expiration?.trim()) ctx.addIssue({ code: 'custom', path: ['expiration'], message: 'Informe a validade.' })
    if (!data.cvv?.trim()) ctx.addIssue({ code: 'custom', path: ['cvv'], message: 'Informe o CVV.' })
    if (!data.holderName?.trim()) ctx.addIssue({ code: 'custom', path: ['holderName'], message: 'Informe o nome no cartão.' })
  })

export type CheckoutForm = z.infer<typeof checkoutSchema>
