import { Link, useParams } from 'react-router-dom'
import type { Localized } from '@sf/shared'
import { useI18n } from '../lib/i18n'

const POLICIES: Record<string, Localized[]> = {
  delivery: [
    { en: 'Inside Dhaka: ৳70, usually in 2 days. Outside Dhaka: ৳130, usually in 4 days.', bn: 'ঢাকার ভেতরে: ৳৭০, সাধারণত ২ দিনে। ঢাকার বাইরে: ৳১৩০, সাধারণত ৪ দিনে।' },
    { en: 'Delivery is free on orders of ৳5,000 or more.', bn: '৳৫,০০০ বা তার বেশি অর্ডারে ডেলিভারি ফ্রি।' },
    { en: 'Orders with tailoring take the tailoring time plus delivery, 4–5 extra days.', bn: 'সেলাইসহ অর্ডারে ডেলিভারির সাথে সেলাইয়ের সময় যোগ হয়: আরও ৪–৫ দিন।' },
    { en: 'Cash on delivery is available on orders up to ৳30,000 anywhere in Bangladesh.', bn: '৳৩০,০০০ পর্যন্ত অর্ডারে সারা বাংলাদেশে ক্যাশ অন ডেলিভারি আছে।' },
  ],
  returns: [
    { en: 'Check your parcel in front of the delivery person. Wrong or damaged items are exchanged free of charge.', bn: 'ডেলিভারিম্যানের সামনে পার্সেল দেখে নিন। ভুল বা ত্রুটিপূর্ণ পণ্য বিনা খরচে বদলে দেওয়া হয়।' },
    { en: 'Unworn ready-made items can be exchanged for another size within 3 days.', bn: 'না পরা রেডিমেড পণ্য ৩ দিনের মধ্যে অন্য সাইজে বদলানো যায়।' },
    { en: 'Fabric cut to length, than, and items stitched to your measurements cannot be returned unless faulty.', bn: 'মাপে কাটা কাপড়, থান ও আপনার মাপে সেলাই করা পণ্য ত্রুটি না থাকলে ফেরত নেওয়া হয় না।' },
    { en: 'If our stitching does not match the measurements you gave, we alter it free of charge.', bn: 'আপনার দেওয়া মাপের সাথে সেলাই না মিললে বিনা খরচে ঠিক করে দেওয়া হয়।' },
  ],
  terms: [
    { en: 'Prices are in Bangladeshi taka and include VAT.', bn: 'দাম বাংলাদেশি টাকায় এবং ভ্যাটসহ।' },
    { en: 'Colours can look slightly different on screen than in the fabric.', bn: 'স্ক্রিনে কাপড়ের রং সামান্য ভিন্ন দেখাতে পারে।' },
    { en: 'We call to confirm every cash-on-delivery order before packing.', bn: 'প্যাক করার আগে প্রতিটি ক্যাশ অন ডেলিভারি অর্ডার কল করে নিশ্চিত করা হয়।' },
  ],
  privacy: [
    { en: 'We use your mobile number and address only to deliver your orders and contact you about them.', bn: 'আপনার মোবাইল নম্বর ও ঠিকানা শুধু অর্ডার ডেলিভারি ও সে বিষয়ে যোগাযোগের জন্য ব্যবহার করা হয়।' },
    { en: 'Your measurements are seen only by our tailors.', bn: 'আপনার মাপ শুধু আমাদের দর্জিরা দেখেন।' },
    { en: 'We never sell your information.', bn: 'আমরা আপনার তথ্য কখনো বিক্রি করি না।' },
  ],
}

export default function Policy() {
  const { kind = '' } = useParams()
  const { t, L } = useI18n()
  const items = POLICIES[kind]
  const key = (['delivery', 'returns', 'terms', 'privacy'] as const).find((k) => k === kind)
  if (!items || !key) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t(`policy.${key}`)}</h1>
      <div className="zari-rule mt-3 mb-8 w-24" />
      <ul className="card space-y-4 p-6">
        {items.map((x) => (
          <li key={x.en} className="flex gap-3 leading-relaxed text-stone-700">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
            {L(x)}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        {(['delivery', 'returns', 'terms', 'privacy'] as const)
          .filter((k) => k !== key)
          .map((k) => (
            <Link key={k} to={`/policy/${k}`} className="chip">
              {t(`policy.${k}`)}
            </Link>
          ))}
      </div>
    </div>
  )
}
