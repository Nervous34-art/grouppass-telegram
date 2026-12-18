import type { DemoDatabase, Member, MonthlyRevenue } from '../types';

function daysFromNow(days: number, base: Date = new Date()): string {
  return new Date(base.getTime() + days * 24 * 3600 * 1000).toISOString();
}

function hoursAgo(hours: number, base: Date = new Date()): string {
  return new Date(base.getTime() - hours * 3600 * 1000).toISOString();
}

function buildRecentMonths(base: Date = new Date()): MonthlyRevenue[] {
  const starValues = [680, 940, 1120, 1390, 1680, 1940];
  const months: MonthlyRevenue[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    months.push({
      month: label,
      stars: starValues[5 - i],
    });
  }
  return months;
}

function buildMember(
  id: string,
  telegramId: number,
  firstName: string,
  lastName: string,
  username: string,
  planId: string,
  planName: string,
  priceStars: number,
  joinedDaysAgo: number,
  expiresInDays: number,
  autoRenew: boolean,
  base: Date
): Member {
  const payments = [
    {
      id: `${id}-pay-1`,
      planName,
      amountStars: priceStars,
      paidAt: daysFromNow(-Math.max(1, joinedDaysAgo - 90), base),
      status: 'paid' as const,
    },
    {
      id: `${id}-pay-2`,
      planName,
      amountStars: priceStars,
      paidAt: daysFromNow(-Math.max(1, joinedDaysAgo - 60), base),
      status: 'paid' as const,
    },
    {
      id: `${id}-pay-3`,
      planName,
      amountStars: priceStars,
      paidAt: daysFromNow(-Math.max(1, joinedDaysAgo - 30), base),
      status: 'paid' as const,
    },
  ];

  return {
    id,
    telegramId,
    firstName,
    lastName,
    username,
    planId,
    planName,
    joinedAt: daysFromNow(-joinedDaysAgo, base),
    expiresAt: daysFromNow(expiresInDays, base),
    autoRenew,
    payments,
  };
}

export function createSeedDatabase(now: Date = new Date()): DemoDatabase {
  const plans = [
    {
      id: 'plan-monthly',
      name: 'Monthly Insider',
      priceStars: 50,
      durationDays: 30,
      perks: [
        'Full access to private group chat',
        'Weekly market & product teardowns',
        'Members-only Q&A threads',
        'Direct feedback from founders',
      ],
      isRecurring: true,
      status: 'active' as const,
      subscriberCount: 9,
      createdAt: daysFromNow(-120, now),
    },
    {
      id: 'plan-quarterly',
      name: 'Quarterly Pro',
      priceStars: 120,
      durationDays: 90,
      perks: [
        'Everything in Monthly Insider',
        'Save 20% compared to monthly',
        'Archive of all past templates',
        'Priority intro thread pin',
        'Quarterly live office hours',
      ],
      isRecurring: true,
      status: 'active' as const,
      subscriberCount: 6,
      createdAt: daysFromNow(-95, now),
    },
    {
      id: 'plan-vip',
      name: 'Founding Cohort',
      priceStars: 250,
      durationDays: 180,
      perks: [
        'All Quarterly Pro benefits',
        '1-on-1 async product review',
        'Early beta feature testing',
        'Founder directory listing',
      ],
      isRecurring: false,
      status: 'paused' as const,
      subscriberCount: 1,
      createdAt: daysFromNow(-180, now),
    },
  ];

  const members: Member[] = [
    // Active (> 7 days left)
    buildMember('mem-1', 20101, 'Alice', 'Vance', 'alicev', 'plan-monthly', 'Monthly Insider', 50, 120, 24, true, now),
    buildMember('mem-2', 20102, 'Marcus', 'Chen', 'mchen', 'plan-quarterly', 'Quarterly Pro', 120, 140, 62, true, now),
    buildMember('mem-3', 20103, 'Elena', 'Rostova', 'elena_r', 'plan-monthly', 'Monthly Insider', 50, 95, 19, true, now),
    buildMember('mem-4', 20104, 'Devon', 'Brooks', 'dbrooks', 'plan-quarterly', 'Quarterly Pro', 120, 110, 48, true, now),
    buildMember('mem-5', 20105, 'Sofia', 'Lindqvist', 'sofialind', 'plan-monthly', 'Monthly Insider', 50, 75, 15, false, now),
    buildMember('mem-6', 20106, 'Tariq', 'Al-Mansoor', 'tariq_m', 'plan-quarterly', 'Quarterly Pro', 120, 150, 71, true, now),
    buildMember('mem-7', 20107, 'Hannah', 'Kim', 'hannahk', 'plan-monthly', 'Monthly Insider', 50, 88, 11, true, now),
    buildMember('mem-8', 20108, 'Lucas', 'Meyer', 'lucasm', 'plan-vip', 'Founding Cohort', 250, 160, 28, false, now),

    // Expiring soon (1..7 days left)
    buildMember('mem-9', 20109, 'Nadia', 'Patel', 'nadiap', 'plan-monthly', 'Monthly Insider', 50, 92, 2, false, now),
    buildMember('mem-10', 20110, 'Julian', 'Ortiz', 'jortiz', 'plan-monthly', 'Monthly Insider', 50, 64, 4, true, now),
    buildMember('mem-11', 20111, 'Chloe', 'Bennett', 'chloeb', 'plan-quarterly', 'Quarterly Pro', 120, 175, 6, false, now),
    buildMember('mem-12', 20112, 'Omar', 'Farooq', 'ofarooq', 'plan-monthly', 'Monthly Insider', 50, 81, 5, false, now),

    // Expired (<= 0 days)
    buildMember('mem-13', 20113, 'Bob', 'Kowalski', 'bob_k', 'plan-monthly', 'Monthly Insider', 50, 102, -3, false, now),
    buildMember('mem-14', 20114, 'Mei', 'Tanaka', 'meitanaka', 'plan-monthly', 'Monthly Insider', 50, 70, -1, false, now),
    buildMember('mem-15', 20115, 'Victor', 'Silva', 'vsilva', 'plan-quarterly', 'Quarterly Pro', 120, 190, -5, false, now),
    buildMember('mem-16', 20116, 'Grace', 'Okafor', 'grace_o', 'plan-monthly', 'Monthly Insider', 50, 85, -2, false, now),
  ];

  const monthlyRevenue = buildRecentMonths(now);

  return {
    group: {
      id: 'grp-founders',
      title: 'Design & Product Founders',
      username: 'founders_club',
      inviteLink: 'https://t.me/+GroupPassDemoInvite',
      telegramLink: 'https://t.me/founders_club',
      isConnected: true,
      connectedAt: daysFromNow(-180, now),
    },
    plans,
    members,
    monthlyRevenue,
    totalStarsEarned: 7750,
    activities: [
      {
        id: 'act-1',
        type: 'renewed',
        text: 'Alice Vance renewed Monthly Insider',
        stars: 50,
        createdAt: hoursAgo(2, now),
      },
      {
        id: 'act-2',
        type: 'expired',
        text: 'Bob Kowalski expired — removed automatically',
        createdAt: hoursAgo(5, now),
      },
      {
        id: 'act-3',
        type: 'joined',
        text: 'Marcus Chen subscribed to Quarterly Pro',
        stars: 120,
        createdAt: hoursAgo(14, now),
      },
      {
        id: 'act-4',
        type: 'renewed',
        text: 'Elena Rostova renewed Monthly Insider',
        stars: 50,
        createdAt: hoursAgo(28, now),
      },
      {
        id: 'act-5',
        type: 'extended',
        text: 'Grace Okafor received a 2-day grace period notice',
        createdAt: hoursAgo(42, now),
      },
      {
        id: 'act-6',
        type: 'joined',
        text: 'Tariq Al-Mansoor subscribed to Quarterly Pro',
        stars: 120,
        createdAt: hoursAgo(64, now),
      },
    ],
    settings: {
      autoRemoveExpired: true,
      gracePeriodDays: 2,
      reminderDaysBefore: 3,
    },
    memberSubscription: {
      id: 'sub-demo-current',
      planId: 'plan-monthly',
      planName: 'Monthly Insider',
      priceStars: 50,
      durationDays: 30,
      perks: [
        'Full access to private group chat',
        'Weekly market & product teardowns',
        'Members-only Q&A threads',
        'Direct feedback from founders',
      ],
      startedAt: daysFromNow(-18, now),
      expiresAt: daysFromNow(12, now),
      autoRenew: true,
      isRecurring: true,
      groupTitle: 'Design & Product Founders',
      groupLink: 'https://t.me/founders_club',
    },
  };
}
