import type { NotificationCategory, UserPreferences } from '../types';

const CATEGORY_TO_PREFERENCE: Record<
  NotificationCategory,
  keyof UserPreferences
> = {
  pattern_alert: 'emailPatternAlerts',
  billing: 'emailBillingNotices',
  team_invite: 'emailTeamInvites',
  weekly_digest: 'emailWeeklyDigest',
};

const TEMPLATE_TO_CATEGORY: Record<string, NotificationCategory> = {
  'pattern-alert': 'pattern_alert',
  'billing-confirmation': 'billing',
  'checkout-success': 'billing',
  'checkout-expired': 'billing',
  'payment-failed': 'billing',
  'organization-invite': 'team_invite',
  'added-to-organization': 'team_invite',
  invite: 'team_invite',
};

export const resolveCategory = (
  explicitCategory: NotificationCategory | undefined,
  template: string | undefined
): NotificationCategory | null =>
  explicitCategory ??
  (template ? (TEMPLATE_TO_CATEGORY[template] ?? null) : null);

const fetchUserPreferences = async (
  userServiceUrl: string,
  internalKey: string,
  userId: string
): Promise<UserPreferences | null> => {
  try {
    const response = await fetch(
      `${userServiceUrl}/api/v1/users/${userId}/preferences`,
      { headers: { 'X-Internal-Key': internalKey } }
    );

    if (!response.ok) return null;

    return (await response.json()) as UserPreferences;
  } catch {
    return null;
  }
};

export const shouldSendNotification = async (
  userServiceUrl: string,
  internalKey: string,
  recipientUserId: string,
  category: NotificationCategory
): Promise<{ allowed: boolean; reason?: string }> => {
  const preferences = await fetchUserPreferences(
    userServiceUrl,
    internalKey,
    recipientUserId
  );

  if (!preferences) return { allowed: true, reason: 'preference_check_failed' };

  const preferenceKey = CATEGORY_TO_PREFERENCE[category];
  const isEnabled = preferences[preferenceKey];

  return isEnabled
    ? { allowed: true }
    : { allowed: false, reason: `user_disabled_${preferenceKey}` };
};
