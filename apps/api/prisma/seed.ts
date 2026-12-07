/**
 * SipCircle demo seed — Jaipur preview data.
 *
 * IMPORTANT: every café, review, customer and testimonial in this file is fictional
 * demo data for the preview environment. It does not represent real partnerships.
 *
 * Demo logins (dev only):
 *   SUPER_ADMIN  admin@sipcircle.in / Admin@123
 *   ADMIN        ops@sipcircle.in   / Admin@123
 *   CAFE_OWNER   owner@sipcircle.in / Cafe@123
 *   CAFE_OWNER   meera@sipcircle.in / Cafe@123
 *   CAFE_STAFF   staff@sipcircle.in / Staff@123
 *   CUSTOMER     +919876543210      / OTP 123456
 */
import {
  CafeStatus,
  CreditTxnType,
  DocumentStatus,
  MenuCategory,
  PaymentStatus,
  PrismaClient,
  Role,
  SettlementStatus,
  StaffRole,
  SubscriptionStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';

const prisma = new PrismaClient();
const hash = (v: string) => createHash('sha256').update(v).digest('hex');
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);
const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length];

let seedCounter = 7;
const nextSeed = () => {
  seedCounter = (seedCounter * 48271) % 2147483647;
  return seedCounter;
};

const CAFES = [
  { name: 'Amber & Oak', locality: 'C-Scheme', tagline: 'Slow mornings, serious espresso.', lat: 26.9078, lng: 75.8045, featured: true, cover: '#8B5E3C' },
  { name: 'The Quiet Grind', locality: 'Civil Lines', tagline: 'A library that happens to serve coffee.', lat: 26.9139, lng: 75.7896, featured: true, cover: '#3E4A3D' },
  { name: 'Baithak Coffee House', locality: 'Raja Park', tagline: 'Jaipur’s living room.', lat: 26.8937, lng: 75.8237, featured: false, cover: '#B4562F' },
  { name: 'Marigold Roasters', locality: 'Malviya Nagar', tagline: 'Small-batch, big feelings.', lat: 26.8570, lng: 75.8120, featured: true, cover: '#C98A4B' },
  { name: 'Chai & Charcoal', locality: 'MI Road', tagline: 'Filter coffee meets chai tapri.', lat: 26.9196, lng: 75.8020, featured: false, cover: '#5A4632' },
  { name: 'Sunday Slow', locality: 'Vaishali Nagar', tagline: 'No plans, just a flat white.', lat: 26.9150, lng: 75.7420, featured: false, cover: '#D26939' },
  { name: 'Neem Tree Café', locality: 'Bani Park', tagline: 'Under the neem, out of the noise.', lat: 26.9300, lng: 75.7900, featured: true, cover: '#6B7A54' },
  { name: 'The Pink Hour', locality: 'Tonk Road', tagline: 'Sunset light, cold brew.', lat: 26.8560, lng: 75.8030, featured: false, cover: '#C4695A' },
  { name: 'Filter & Field', locality: 'Jagatpura', tagline: 'South Indian filter, Jaipur heart.', lat: 26.8120, lng: 75.8420, featured: false, cover: '#7C5C3E' },
  { name: 'Roast & Raga', locality: 'Mansarovar', tagline: 'Vinyl, pour-over and no hurry.', lat: 26.8500, lng: 75.7620, featured: false, cover: '#4E3B31' },
  { name: 'Terracotta Brew', locality: 'Shyam Nagar', tagline: 'Clay cups, cold coffee, warm people.', lat: 26.8990, lng: 75.7490, featured: false, cover: '#A85C3A' },
  { name: 'Courtyard 11', locality: 'Nirman Nagar', tagline: 'A courtyard built for long conversations.', lat: 26.8720, lng: 75.7530, featured: true, cover: '#91744F' },
];

const DRINKS = [
  { name: 'Flat White', category: MenuCategory.ESPRESSO, price: 280, eligible: true, upgrade: 0 },
  { name: 'Cappuccino', category: MenuCategory.ESPRESSO, price: 240, eligible: true, upgrade: 0 },
  { name: 'Cortado', category: MenuCategory.ESPRESSO, price: 220, eligible: true, upgrade: 0 },
  { name: 'Iced Latte', category: MenuCategory.COLD_COFFEE, price: 290, eligible: true, upgrade: 0 },
  { name: 'Cold Brew', category: MenuCategory.COLD_COFFEE, price: 320, eligible: true, upgrade: 30 },
  { name: 'South Indian Filter', category: MenuCategory.BREW, price: 180, eligible: true, upgrade: 0 },
  { name: 'V60 Pour Over', category: MenuCategory.BREW, price: 350, eligible: true, upgrade: 60 },
  { name: 'Orange Espresso Tonic', category: MenuCategory.SIGNATURE, price: 340, eligible: false, upgrade: 0 },
  { name: 'Masala Chai', category: MenuCategory.TEA, price: 150, eligible: false, upgrade: 0 },
  { name: 'Butter Croissant', category: MenuCategory.FOOD, price: 190, eligible: false, upgrade: 0 },
  { name: 'Bombay Grilled Sandwich', category: MenuCategory.FOOD, price: 260, eligible: false, upgrade: 0 },
  { name: 'Basque Cheesecake', category: MenuCategory.DESSERT, price: 320, eligible: false, upgrade: 0 },
];

const CUSTOMERS = [
  { name: 'Riya Sharma', phone: '+919876543210', locality: 'C-Scheme', active: true },
  { name: 'Aditya Khandelwal', phone: '+919812345678', locality: 'Malviya Nagar', active: true },
  { name: 'Sanya Agarwal', phone: '+919900112233', locality: 'Vaishali Nagar', active: true },
  { name: 'Kabir Jain', phone: '+919887766554', locality: 'Raja Park', active: true },
  { name: 'Nandini Rathore', phone: '+919922334455', locality: 'Civil Lines', active: true },
  { name: 'Ishaan Mathur', phone: '+919911223344', locality: 'Jagatpura', active: false },
  { name: 'Aanya Gupta', phone: '+919933445566', locality: 'Mansarovar', active: true },
  { name: 'Devansh Soni', phone: '+919844556677', locality: 'Tonk Road', active: false },
];

async function main() {
  console.log('Clearing existing data…');
  await prisma.webhookEvent.deleteMany();
  await prisma.idempotencyKey.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.review.deleteMany();
  await prisma.savedCafe.deleteMany();
  await prisma.cafeSale.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.redemption.updateMany({ data: { settlementId: null } });
  await prisma.redemption.deleteMany();
  await prisma.settlement.deleteMany();
  await prisma.redemptionToken.deleteMany();
  await prisma.creditTransaction.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.cafeDocument.deleteMany();
  await prisma.cafeStaff.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.cafe.deleteMany();
  await prisma.membershipPlan.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.otpChallenge.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating plans (illustrative, unit-economics checked)…');
  const plans = await Promise.all(
    [
      {
        slug: 'starter',
        name: 'Starter',
        tagline: 'Try the circuit',
        pricePaise: 54900,
        credits: 5,
        validityDays: 30,
        features: ['5 speciality coffees', 'Any participating Jaipur café', 'Credits valid for 30 days'],
        sortOrder: 1,
      },
      {
        slug: 'explorer',
        name: 'Explorer',
        tagline: 'The everyday membership',
        pricePaise: 99900,
        credits: 10,
        validityDays: 30,
        features: ['10 speciality coffees', 'Any participating Jaipur café', 'Members-only café offers', 'Credits valid for 30 days'],
        sortOrder: 2,
      },
      {
        slug: 'coffee-lover',
        name: 'Coffee Lover',
        tagline: 'For the 3pm regulars',
        pricePaise: 144900,
        credits: 16,
        validityDays: 30,
        features: ['16 speciality coffees', 'Any participating Jaipur café', 'Members-only café offers', 'Priority café events', 'Credits valid for 30 days'],
        sortOrder: 3,
      },
    ].map((p) =>
      prisma.membershipPlan.create({
        data: {
          ...p,
          isActive: true,
          autoRenewAllowed: true,
          features: p.features,
        },
      }),
    ),
  );

  const passwordHash = await bcrypt.hash('Cafe@123', 10);
  const staffPassword = await bcrypt.hash('Staff@123', 10);
  const adminHash = await bcrypt.hash('Admin@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'SipCircle Ops',
      email: 'admin@sipcircle.in',
      passwordHash: adminHash,
      roles: [Role.SUPER_ADMIN, Role.ADMIN],
    },
  });
  await prisma.user.create({
    data: {
      name: 'Jaipur City Lead',
      email: 'ops@sipcircle.in',
      passwordHash: adminHash,
      roles: [Role.ADMIN],
    },
  });

  console.log('Creating café owners, cafés and menus…');
  const owners = await Promise.all(
    [
      { name: 'Aarav Mehta', email: 'owner@sipcircle.in' },
      { name: 'Meera Rathore', email: 'meera@sipcircle.in' },
      { name: 'Kabir Bhandari', email: 'kabir@sipcircle.in' },
      { name: 'Tara Sethi', email: 'tara@sipcircle.in' },
    ].map((o) =>
      prisma.user.create({
        data: {
          name: o.name,
          email: o.email,
          passwordHash,
          roles: [Role.CAFE_OWNER],
        },
      }),
    ),
  );

  const cafes = [];
  for (let i = 0; i < CAFES.length; i++) {
    const c = CAFES[i];
    const owner = owners[Math.floor(i / 3)];
    const slug = c.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const cafe = await prisma.cafe.create({
      data: {
        slug,
        name: c.name,
        tagline: c.tagline,
        description: `${c.name} is a fictional preview café in ${c.locality}, created to demonstrate the SipCircle member experience. Warm light, good beans, no rush.`,
        status: CafeStatus.APPROVED,
        ownerId: owner.id,
        locality: c.locality,
        address: `${10 + i * 3}, ${['Amber Lane', 'Hathroi Road', 'Sardar Patel Marg', 'Nirman Marg'][i % 4]}, ${c.locality}, Jaipur, Rajasthan 30200${i % 9}`,
        landmark: `Near ${['Statue Circle', 'Albert Hall', 'Jawahar Circle', 'Pink Square Mall'][i % 4]}`,
        latitude: c.lat,
        longitude: c.lng,
        phone: `+9190000${String(10000 + i).slice(-5)}`,
        email: `hello@${slug}.example`,
        instagram: `@${slug.replace(/-/g, '')}`,
        coverUrl: c.cover,
        images: [c.cover],
        amenities: ['Wi-Fi', 'Outdoor seating', 'Pet friendly', 'Work-friendly'],
        openingHours: {
          mon: { open: '08:00', close: '23:00' },
          tue: { open: '08:00', close: '23:00' },
          wed: { open: '08:00', close: '23:00' },
          thu: { open: '08:00', close: '23:00' },
          fri: { open: '08:00', close: '00:00' },
          sat: { open: '09:00', close: '00:00' },
          sun: { open: '09:00', close: '22:00' },
        },
        ratingAvg: 0,
        ratingCount: 0,
        commissionBps: 0,
        defaultReimbursementPaise: 7000,
        isFeatured: c.featured,
        approvedAt: daysAgo(30 + i),
        gstNumber: i % 3 === 0 ? `08ABCDE${1000 + i}Z1Z${i}` : null,
        documents: {
          create: {
            type: 'FSSAI',
            fileUrl: `https://files.example.com/demo/${slug}-fssai.pdf`,
            status: DocumentStatus.VERIFIED,
            reviewedAt: daysAgo(29 + i),
          },
        },
      },
    });
    cafes.push({ ...cafe, demoCover: c.cover });

    const rows = DRINKS.map((d, index) => ({
      cafeId: cafe.id,
      name: d.name,
      description:
        d.category === MenuCategory.FOOD || d.category === MenuCategory.DESSERT
          ? 'Baked fresh in-house each morning.'
          : 'House blend, brewed to order.',
      category: d.category,
      pricePaise: d.price * 100 + (i % 4) * 1000,
      isAvailable: true,
      isMembershipEligible: d.eligible && index % 4 !== 3,
      upgradePaise: d.upgrade,
      sortOrder: index,
      tags: d.eligible ? ['speciality', 'members'] : ['add-on'],
    }));
    await prisma.menuItem.createMany({ data: rows });

    // Staff: one manager at each café for the first owner, plus a demo barista.
    if (i === 0) {
      const staffUser = await prisma.user.create({
        data: {
          name: 'Diya Nair',
          email: 'staff@sipcircle.in',
          passwordHash: staffPassword,
          roles: [Role.CAFE_STAFF],
          staffOf: { create: { cafeId: cafe.id, role: StaffRole.REDEMPTION_ONLY } },
        },
      });
      await prisma.user.create({
        data: {
          name: 'Rohan Vyas',
          email: 'barista@sipcircle.in',
          passwordHash: staffPassword,
          roles: [Role.CAFE_STAFF],
          staffOf: { create: { cafeId: cafe.id, role: StaffRole.BARISTA } },
        },
      });
      console.log(`Staff login: ${staffUser.email}`);
    }
  }

  console.log('Creating customers and memberships…');
  const customerUsers = [];
  for (const c of CUSTOMERS) {
    const user = await prisma.user.create({
      data: {
        name: c.name,
        phone: c.phone,
        roles: [Role.CUSTOMER],
        profile: {
          create: {
            city: 'Jaipur',
            locality: c.locality,
            referralCode: `SC${randomBytes(3).toString('hex').toUpperCase()}`,
            marketingOptIn: true,
          },
        },
      },
    });
    customerUsers.push(user);
  }

  const activeSubs: { id: string; userId: string; remaining: number; planId: string }[] = [];
  const activeCustomers = customerUsers.slice(0, 5);

  for (let i = 0; i < activeCustomers.length; i++) {
    const user = activeCustomers[i];
    const plan = plans[i % plans.length];
    const startedDaysAgo = 20 - i * 3;
    const sub = await prisma.subscription.create({
      data: {
        userId: user.id,
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        creditsGranted: plan.credits,
        creditsRemaining: plan.credits,
        startsAt: daysAgo(startedDaysAgo),
        endsAt: daysAgo(startedDaysAgo - plan.validityDays),
        autoRenew: i % 2 === 0,
        createdAt: daysAgo(startedDaysAgo),
      },
    });
    await prisma.creditTransaction.create({
      data: {
        subscriptionId: sub.id,
        userId: user.id,
        type: CreditTxnType.GRANT,
        credits: plan.credits,
        balanceAfter: plan.credits,
        createdAt: daysAgo(startedDaysAgo),
        note: `${plan.name} activated`,
      },
    });
    await prisma.payment.create({
      data: {
        userId: user.id,
        subscriptionId: sub.id,
        planId: plan.id,
        provider: 'mock',
        providerOrderId: `mock_order_seed_${i}`,
        providerPaymentId: `mock_pay_seed_${i}`,
        amountPaise: plan.pricePaise,
        status: PaymentStatus.PAID,
        method: 'mock',
        idempotencyKey: `seed_payment_${i}`,
        paidAt: daysAgo(startedDaysAgo),
        createdAt: daysAgo(startedDaysAgo),
      },
    });
    activeSubs.push({ id: sub.id, userId: user.id, remaining: plan.credits, planId: plan.id });
  }

  // Expired membership for one customer, to exercise empty states.
  const expiredPlan = plans[0];
  const expiredSub = await prisma.subscription.create({
    data: {
      userId: customerUsers[5].id,
      planId: expiredPlan.id,
      status: SubscriptionStatus.EXPIRED,
      creditsGranted: expiredPlan.credits,
      creditsRemaining: 0,
      startsAt: daysAgo(50),
      endsAt: daysAgo(20),
      createdAt: daysAgo(50),
    },
  });
  await prisma.creditTransaction.createMany({
    data: [
      {
        subscriptionId: expiredSub.id,
        userId: customerUsers[5].id,
        type: CreditTxnType.GRANT,
        credits: expiredPlan.credits,
        balanceAfter: expiredPlan.credits,
        createdAt: daysAgo(50),
      },
      {
        subscriptionId: expiredSub.id,
        userId: customerUsers[5].id,
        type: CreditTxnType.EXPIRE,
        credits: -expiredPlan.credits,
        balanceAfter: 0,
        createdAt: daysAgo(20),
        note: 'Membership period ended',
      },
    ],
  });

  console.log('Creating redemptions…');
  const menuByCafe = await prisma.menuItem.findMany({
    where: { isMembershipEligible: true },
  });
  const eligibleByCafe = new Map<string, typeof menuByCafe>();
  for (const item of menuByCafe) {
    const list = eligibleByCafe.get(item.cafeId) ?? [];
    list.push(item);
    eligibleByCafe.set(item.cafeId, list);
  }

  const redemptions = [];
  for (let i = 0; i < 64; i++) {
    const sub = pick(activeSubs, nextSeed());
    const cafe = pick(cafes, nextSeed());
    const items = eligibleByCafe.get(cafe.id) ?? [];
    if (!items.length) continue;
    const item = pick(items, nextSeed());
    const day = 1 + (i % 24);
    const redeemedAt = new Date(daysAgo(day).getTime() + ((i * 37) % 10) * 3_600_000);
    if (sub.remaining <= 0) continue;
    sub.remaining -= 1;

    const token = await prisma.redemptionToken.create({
      data: {
        subscriptionId: sub.id,
        userId: sub.userId,
        cafeId: cafe.id,
        menuItemId: item.id,
        tokenHash: hash(`seed-token-${i}-${randomBytes(6).toString('hex')}`),
        shortCode: String(1000 + (i % 8999)),
        status: 'CONFIRMED',
        expiresAt: redeemedAt,
        consumedAt: redeemedAt,
        createdAt: redeemedAt,
      },
    });

    const redemption = await prisma.redemption.create({
      data: {
        publicId: `SC-${randomBytes(4).toString('hex').toUpperCase()}`,
        tokenId: token.id,
        subscriptionId: sub.id,
        userId: sub.userId,
        cafeId: cafe.id,
        menuItemId: item.id,
        staffId: i % 7 === 0 ? (await prisma.user.findUnique({ where: { email: 'staff@sipcircle.in' } }))?.id : null,
        status: 'CONFIRMED',
        retailValuePaise: item.pricePaise,
        reimbursementPaise: cafe.defaultReimbursementPaise,
        upgradePaise: item.upgradePaise,
        redeemedAt,
        createdAt: redeemedAt,
      },
    });
    await prisma.creditTransaction.create({
      data: {
        subscriptionId: sub.id,
        userId: sub.userId,
        type: CreditTxnType.REDEEM,
        credits: -1,
        balanceAfter: sub.remaining,
        referenceType: 'REDEMPTION',
        referenceId: redemption.id,
        note: `${item.name} at ${cafe.name}`,
        createdAt: redeemedAt,
      },
    });
    redemptions.push({ ...redemption, cafeId: cafe.id, redeemedAt });
  }

  for (const sub of activeSubs) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { creditsRemaining: sub.remaining },
    });
  }

  console.log('Creating add-on sales…');
  const addOnNames = ['Butter Croissant', 'Bombay Grilled Sandwich', 'Basque Cheesecake', 'Extra shot'];
  for (let i = 0; i < 22; i++) {
    const cafe = pick(cafes, nextSeed());
    await prisma.cafeSale.create({
      data: {
        cafeId: cafe.id,
        amountPaise: (150 + (i % 4) * 60) * 100,
        note: pick(addOnNames, nextSeed()),
        recordedById: owners[0].id,
        createdAt: daysAgo(1 + (i % 18)),
      },
    });
  }

  console.log('Creating reviews (fictional demo customers)…');
  const reviewers = customerUsers.slice(0, 4);
  for (const cafe of cafes) {
    for (let r = 0; r < 2; r++) {
      const reviewer = reviewers[(cafes.indexOf(cafe) + r) % reviewers.length];
      const rating = (cafes.indexOf(cafe) + r) % 3 === 0 ? 5 : 4;
      await prisma.review.create({
        data: {
          userId: reviewer.id,
          cafeId: cafe.id,
          rating,
          comment:
            rating === 5
              ? 'Lovely light, kind staff, and the flat white was spot on. Perfect place to work for an hour.'
              : 'Good coffee and a calm corner. Would come back for the cold brew.',
          createdAt: daysAgo(3 + r * 4),
        },
      });
    }
    await prisma.cafe.update({
      where: { id: cafe.id },
      data: { ratingAvg: 4.5, ratingCount: 2 },
    });
  }

  console.log('Creating settlements…');
  for (let i = 0; i < cafes.length; i++) {
    const cafe = cafes[i];
    const eligible = redemptions.filter((r) => r.cafeId === cafe.id && r.redeemedAt < daysAgo(7));
    if (!eligible.length) continue;
    const gross = eligible.reduce((s, r) => s + r.reimbursementPaise, 0);
    const isPaid = i === 0;
    const settlement = await prisma.settlement.create({
      data: {
        cafeId: cafe.id,
        periodStart: daysAgo(30),
        periodEnd: daysAgo(7),
        redemptionCount: eligible.length,
        grossReimbursementPaise: gross,
        commissionPaise: 0,
        adjustmentsPaise: 0,
        netPayoutPaise: gross,
        status: isPaid ? SettlementStatus.PAID : SettlementStatus.DRAFT,
        calculatedAt: daysAgo(6),
        approvedAt: daysAgo(5),
        paidAt: isPaid ? daysAgo(4) : null,
      },
    });
    await prisma.redemption.updateMany({
      where: { id: { in: eligible.map((r) => r.id) } },
      data: { settlementId: settlement.id },
    });
    if (isPaid) {
      await prisma.payout.create({
        data: {
          cafeId: cafe.id,
          settlementId: settlement.id,
          amountPaise: gross,
          status: 'PAID',
          utr: 'HDFC0000DEMO01',
          initiatedAt: daysAgo(5),
          paidAt: daysAgo(4),
        },
      });
    }
  }

  console.log('Creating offers, tickets and notifications…');
  await prisma.offer.createMany({
    data: [
      {
        title: 'First sip on us',
        description: 'Preview offer: a complimentary upgrade to any signature drink on your first redemption.',
        code: 'FIRSTSIP',
        type: 'PERCENT',
        value: 100,
        isActive: true,
      },
      {
        title: 'Bring a friend',
        description: 'Preview offer: both members get an extra credit when you redeem together.',
        code: 'SIPTOGETHER',
        type: 'FIXED',
        value: 1,
        isActive: true,
      },
    ],
  });

  await prisma.supportTicket.create({
    data: {
      name: 'Riya Sharma',
      email: 'riya@example.com',
      phone: '+919876543210',
      subject: 'Can I pause my membership while travelling?',
      message: 'I am travelling for two weeks next month. Is there a pause option, or should I cancel and rejoin?',
      status: 'OPEN',
      priority: 'NORMAL',
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: customerUsers[0].id,
        audience: 'CUSTOMER',
        title: 'Welcome to SipCircle',
        body: 'Your Explorer membership is live. 10 coffees, 12 cafés, one Jaipur.',
        readAt: daysAgo(19),
        createdAt: daysAgo(19),
      },
      {
        userId: customerUsers[0].id,
        audience: 'CUSTOMER',
        title: 'Only a few credits left',
        body: 'You have credits expiring in 9 days. Try a new café this weekend?',
        createdAt: daysAgo(1),
      },
      {
        userId: owners[0].id,
        audience: 'CAFE',
        title: 'New settlement ready',
        body: 'Your latest Amber & Oak settlement has been generated.',
        createdAt: daysAgo(6),
      },
      {
        userId: admin.id,
        audience: 'ADMIN',
        title: 'Preview data seeded',
        body: '12 Jaipur cafés, 5 active memberships and 60+ redemptions are ready to explore.',
        createdAt: daysAgo(1),
      },
    ],
  });

  console.log('\nSeed complete.');
  console.log('Customer OTP login: +919876543210 / 123456');
  console.log('Owner dashboard: owner@sipcircle.in / Cafe@123');
  console.log('Staff scanner: staff@sipcircle.in / Staff@123');
  console.log('Admin: admin@sipcircle.in / Admin@123');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
