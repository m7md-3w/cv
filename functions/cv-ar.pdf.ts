// Route: /cv-ar.pdf (see server/download.ts)
import { servePdf } from '../server/download'
export const onRequest = (ctx: Parameters<typeof servePdf>[0]) => servePdf(ctx, 'ar')
