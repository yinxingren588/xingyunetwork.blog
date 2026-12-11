import { getActiveCoupons, getPlanCouponOffers, type Brand } from './brands';

export const invisiblePlanRecommendationsId = 'brand-plan-recommendations';

const recommendations = [
  { name: '白银纪元', label: '新手首选', audience: '第一次使用，想先试一个月。适合日常浏览和偶尔开会。' },
  { name: '黄金序列', label: '性价比推荐', audience: '每月约用 150–350 GB，常看高清视频、开会或同步文件。' },
  { name: '铂金至臻', label: undefined, audience: '每月约用 400–700 GB，经常上传大文件或有多台设备共享流量。' },
  { name: '钻石穹顶', label: undefined, audience: '每月经常超过 750 GB，有高画质视频或频繁的大文件传输需求。' },
];

export function getInvisiblePlanRecommendations(brand: Brand) {
  const coupons = getActiveCoupons(brand.coupons).filter(({ code }) => code === 'yxr888');
  const [coupon] = coupons;
  const plans = recommendations.flatMap((recommendation) => {
    const plan = brand.plans.find(({ name, period }) => name === recommendation.name && period === '月付');
    if (!plan) return [];

    const [offer] = getPlanCouponOffers(plan, coupons);
    const discountedPrice = offer ? `¥${(offer.discountedCents / 100).toFixed(2)}` : undefined;
    return [{ ...recommendation, plan, discountedPrice }];
  });

  return { coupon, plans };
}
