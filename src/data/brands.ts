import { z } from 'astro:content';
import records from './brands.json';
import profileRecords from './brand-profiles.json';
import guideRecords from './brand-guides.json';
import couponRecords from './brand-coupons.json';

const httpsUrl = z.string().url().refine((url) => url.startsWith('https://'));
const planReference = z.object({
  url: httpsUrl,
  kind: z.enum(['brand', 'public']),
  date: z.string().date().optional(),
});
const rank = z.object({
  position: z.number().int().positive(),
  evidence: httpsUrl,
});

const profileSchema = z.object({
  overview: z.string().min(1),
  network: z.string().min(1),
  clients: z.string().min(1),
  terms: z.string().min(1),
  suitable: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  references: z.array(httpsUrl).nonempty(),
});

const guideSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  strengths: z.array(z.object({
    title: z.string().min(1),
    text: z.string().min(1),
  })).default([]),
  sections: z.array(z.object({
    id: z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/),
    title: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).nonempty(),
  })).nonempty(),
  questions: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).default([]),
  references: z.array(httpsUrl).default([]),
});

const couponSchema = z.object({
  code: z.string().regex(/^[a-z\d-]+$/i),
  offer: z.string().min(1),
  conditions: z.string().min(1),
  validity: z.string().min(1).optional(),
  expiresOn: z.string().date().optional(),
  pricing: z.object({
    payPercent: z.number().int().min(1).max(99),
    plans: z.array(z.string().min(1)).nonempty(),
    periods: z.array(z.string().min(1)).nonempty().optional(),
  }).optional(),
  references: z.array(httpsUrl).nonempty(),
});

const brandsSchema = z.array(z.object({
  slug: z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/),
  name: z.string().min(1),
  logo: z.string().regex(/^\/images\/brands\/[a-z0-9-]+\.webp$/).optional(),
  featured: z.boolean().default(false),
  summary: z.string().min(1).optional(),
  officialUrl: httpsUrl.optional(),
  affiliateUrl: httpsUrl.optional(),
  verifiedOn: z.string().date().optional(),
  rank: rank.optional(),
  planReference: planReference.optional(),
  lineReference: httpsUrl.optional(),
  planNotes: z.array(z.object({ text: z.string().min(1), source: httpsUrl.optional() })).default([]),
  plans: z.array(z.object({
    name: z.string().min(1),
    price: z.string().min(1),
    period: z.string().min(1),
    traffic: z.string().min(1),
    line: z.string().min(1),
    source: httpsUrl.optional(),
    note: z.string().min(1).optional(),
  })).default([]),
})).superRefine((brands, ctx) => {
  const slugs = new Set<string>();
  const positions = new Set<number>();
  brands.forEach(({ slug, rank, officialUrl, affiliateUrl, plans, planReference, verifiedOn }, index) => {
    if (slugs.has(slug)) ctx.addIssue({ code: 'custom', path: [index, 'slug'], message: '品牌路径必须唯一' });
    slugs.add(slug);
    if (!officialUrl && !affiliateUrl) {
      ctx.addIssue({ code: 'custom', path: [index], message: '品牌应提供官网或推广链接' });
    }
    if ((plans.length > 0 || rank) && !verifiedOn) {
      ctx.addIssue({ code: 'custom', path: [index, 'verifiedOn'], message: '展示套餐或排名前需填写资料查阅日期' });
    }
    if (!planReference && plans.some(({ source }) => !source)) {
      ctx.addIssue({ code: 'custom', path: [index, 'plans'], message: '每个套餐必须有独立来源或品牌通用来源' });
    }
    if (!rank) return;
    if (positions.has(rank.position)) ctx.addIssue({ code: 'custom', path: [index, 'rank', 'position'], message: '榜单名次必须唯一' });
    positions.add(rank.position);
  });
});

const profiles = z.record(profileSchema).parse(profileRecords);
const guides = z.record(guideSchema).parse(guideRecords);
const coupons = z.record(z.array(couponSchema)).parse(couponRecords);

export const brands = brandsSchema.parse(records).map((brand) => {
  const profile = profiles[brand.slug];
  return {
    ...brand,
    profile,
    guide: guides[brand.slug],
    coupons: coupons[brand.slug] ?? [],
    summary: brand.summary ?? profile?.overview ?? `查看星域网络收录的 ${brand.name} 品牌入口和套餐资料。`,
  };
});

export type Brand = (typeof brands)[number];

export function getActiveCoupons(coupons: Brand['coupons']) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' }).format();
  return coupons.filter(({ expiresOn }) => !expiresOn || expiresOn >= today);
}

export function getPlanCouponOffers(plan: Brand['plans'][number], coupons: Brand['coupons']) {
  const amount = Number(plan.price.replace(/^¥/, '').replaceAll(',', ''));
  if (!Number.isFinite(amount) || amount <= 0) return [];

  const cents = Math.round(amount * 100);
  return coupons.flatMap(({ code, offer, pricing }) => {
    if (!pricing?.plans.includes(plan.name)) return [];
    if (pricing.periods && !pricing.periods.includes(plan.period)) return [];
    return [{ code, offer, discountedCents: Math.round(cents * pricing.payPercent / 100) }];
  });
}

export function getEntryPlans(plans: Brand['plans']) {
  const byPrice = plans.flatMap((plan) => {
    const amount = Number(plan.price.replace(/^¥/, '').replaceAll(',', ''));
    return Number.isFinite(amount) && amount > 0 ? [{ ...plan, amount }] : [];
  }).sort((a, b) => a.amount - b.amount);

  return {
    monthly: byPrice.find(({ period }) => period === '月付'),
    annual: byPrice.find(({ period }) => period === '年付'),
    oneTime: byPrice.find(({ period }) => period === '一次性'),
  };
}
