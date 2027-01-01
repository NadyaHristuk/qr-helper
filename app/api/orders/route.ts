import { readJson, invalidJson } from '@/lib/request-json';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { priceForTemplate } from '@/lib/pricing';
import { PayloadError, STICKER_TYPES, type StickerValue } from '@/lib/qr/payloads';
import { inspectQr } from '@/lib/qr/encoding';

const itemSchema = z.object({
  type: z.enum(STICKER_TYPES),
  value: z.union([z.string().max(2000), z.record(z.string(), z.unknown())]),
  label: z.string().trim().max(80).optional(),
  subtitle: z.string().trim().max(120).optional(),
  icon: z.string().max(16).optional(),
  shape: z.enum(['rect', 'circle', 'phone']).optional(),
  template: z.enum(['standard', 'individual']).optional(),
  colors: z.record(z.string(), z.string()).optional(),
  productType: z.enum(['sticker', 'vinyl', 'transparent', 'sign', 'stand', 'poster', 'business_card', 'qr_nfc']).default('sticker'),
  size: z.enum(['S', 'M', 'L']).default('M'),
  quantity: z.number().int().min(1).max(999).default(1),
});

const phoneSchema = z
  .string()
  .trim()
  .min(10, 'Укажите телефон')
  .max(24, 'Слишком длинный номер телефона')
  .refine((value) => /^\+?[\d\s().-]{10,24}$/.test(value), 'Проверьте формат телефона');

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, 'Укажите имя').max(120),
    phone: phoneSchema,
    city: z.string().trim().min(1, 'Укажите город').max(120),
    npOffice: z.string().trim().max(120).default(''),
    note: z.string().trim().max(500).optional().default(''),
  }),
  template: z.enum(['standard', 'individual']),
  deliveryMethod: z.enum(['nova_poshta', 'pickup', 'courier']).default('nova_poshta'),
  paymentMethod: z.enum(['demo', 'online', 'manager']).default('demo'),
  items: z.array(itemSchema).min(1, 'Добавьте хотя бы одну наклейку').max(50, 'Слишком много позиций в одном заказе'),
}).superRefine((order, ctx) => {
  if (order.deliveryMethod !== 'pickup' && !order.customer.npOffice) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['customer', 'npOffice'], message: 'Укажите отделение или адрес доставки' });
  }
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return invalidJson();
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Проверьте заполнение формы', details: parsed.error.flatten() }, { status: 400 });
  }

  const { customer, template, deliveryMethod, items } = parsed.data;
  const paymentMethod = parsed.data.paymentMethod === 'manager' ? 'demo' : parsed.data.paymentMethod;

  try {
    for (const item of items) {
      inspectQr(item.type, item.value as StickerValue);
    }
  } catch (err) {
    if (err instanceof PayloadError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }

  const priceKop = priceForTemplate(template);

  const order = await prisma.order.create({
    data: {
      status: 'created',
      template,
      priceKop,
      customerName: customer.name,
      customerPhone: customer.phone,
      city: customer.city,
      npOffice: customer.npOffice,
      customerNote: customer.note,
      deliveryMethod,
      paymentMethod,
      itemsJson: JSON.stringify(items),
    },
  });

  return NextResponse.json({ id: order.id, priceKop: order.priceKop, status: order.status }, { status: 201 });
}
