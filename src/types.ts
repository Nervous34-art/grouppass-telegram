export type Role = 'admin' | 'member';

export type PlanStatus = 'active' | 'paused';

export type MemberStatus = 'active' | 'expiring_soon' | 'expired';

export type PaymentStatus = 'paid' | 'cancelled' | 'failed' | 'pending';

export interface Group {
  id: string;
  title: string;
  username: string;
  inviteLink: string;
  telegramLink: string;
  isConnected: boolean;
  connectedAt: string;
}

export interface Plan {
  id: string;
  name: string;
  priceStars: number;
  durationDays: number;
  perks: string[];
  isRecurring: boolean;
  status: PlanStatus;
  subscriberCount: number;
  createdAt: string;
}

export interface PlanInput {
  id?: string;
  name: string;
  priceStars: number;
  durationDays: number;
  perks: string[];
  isRecurring: boolean;
}

export interface MemberPayment {
  id: string;
  planName: string;
  amountStars: number;
  paidAt: string;
  status: 'paid' | 'refunded';
}

export interface Member {
  id: string;
  telegramId: number;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
  planId: string;
  planName: string;
  joinedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  payments: MemberPayment[];
}

export interface Subscription {
  id: string;
  planId: string;
  planName: string;
  priceStars: number;
  durationDays: number;
  perks: string[];
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  isRecurring: boolean;
  groupTitle: string;
  groupLink: string;
}

export interface MonthlyRevenue {
  month: string;
  stars: number;
}

export interface Stats {
  activeMembers: number;
  expiringSoonMembers: number;
  expiredMembers: number;
  totalStarsEarned: number;
  monthlyRevenue: MonthlyRevenue[];
}

export interface Invoice {
  id: string;
  planId: string;
  planName: string;
  amountStars: number;
  durationDays: number;
  invoiceLink: string;
}

export interface ActivityEvent {
  id: string;
  type: 'renewed' | 'joined' | 'expired' | 'plan_created' | 'extended' | 'removed';
  text: string;
  stars?: number;
  createdAt: string;
}

export interface AdminProfile {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
}

export interface BotSettings {
  autoRemoveExpired: boolean;
  gracePeriodDays: number;
  reminderDaysBefore: 1 | 3 | 7;
}

export interface DemoDatabase {
  group: Group | null;
  plans: Plan[];
  members: Member[];
  monthlyRevenue: MonthlyRevenue[];
  totalStarsEarned: number;
  activities: ActivityEvent[];
  settings: BotSettings;
  memberSubscription: Subscription | null;
}

export type AdminTab = 'home' | 'plans' | 'members' | 'settings';
export type MemberTab = 'pass' | 'plans';

export type NavScreen =
  | { role: 'admin'; tab: AdminTab; screen: 'dashboard' }
  | { role: 'admin'; tab: AdminTab; screen: 'plans' }
  | { role: 'admin'; tab: AdminTab; screen: 'plan-editor'; planId?: string }
  | { role: 'admin'; tab: AdminTab; screen: 'members'; initialFilter?: MemberStatus | 'all' }
  | { role: 'admin'; tab: AdminTab; screen: 'settings' }
  | { role: 'admin'; tab: AdminTab; screen: 'activity' }
  | { role: 'member'; tab: MemberTab; screen: 'my-pass' }
  | { role: 'member'; tab: MemberTab; screen: 'member-plans' }
  | {
      role: 'member';
      tab: MemberTab;
      screen: 'payment-result';
      status: Exclude<PaymentStatus, 'pending'>;
      planId: string;
      planName: string;
      amountStars: number;
      expiresAt?: string;
    };
