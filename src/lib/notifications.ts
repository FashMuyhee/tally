import * as Notifications from 'expo-notifications';
import { addDays, endOfMonth, format, parseISO, setHours, setMinutes } from 'date-fns';
import type { BudgetAlert } from './budgets';
import { formatMoney } from './format';
import { forecastUpcoming } from './forecast';
import type { TransactionDoc } from '@/db/schema';

/**
 * Local-only. No FCM, no server, no push token — everything here schedules or
 * fires against the OS's own notification centre, which is why nothing in this
 * module talks to the network.
 */

/** How schedulable notifications are tagged, so a reconcile knows what to cancel. */
export enum NotificationCategory {
  /** A recurring bill is due tomorrow. */
  BillDue = 'bill_due',
  /** A daily nudge if the user has not logged anything in a while. */
  LogReminder = 'log_reminder',
  /** A summary of the just-ended month. */
  MonthEnd = 'month_end',
  /** A budget threshold or overspend, fired immediately from a write path. */
  BudgetAlert = 'budget_alert',
}

interface NotificationData extends Record<string, unknown> {
  category: NotificationCategory;
}

export interface NotificationPrefs {
  enabled: boolean;
  budgetAlerts: boolean;
  billsDue: boolean;
  logReminder: boolean;
  monthEnd: boolean;
  /** HH:mm — when the daily reminder fires. */
  logReminderTime: string;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  budgetAlerts: true,
  billsDue: true,
  logReminder: false,
  monthEnd: true,
  logReminderTime: '20:00',
};

/**
 * How the app wants notifications shown while the app is foregrounded — Expo's
 * default suppresses them, which is the opposite of what a budget alert wants.
 */
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * True if the user has already granted permission — we never prompt from a
 * background context, so the caller checks and then decides.
 */
export async function hasNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

/** Ask for permission the first time the user turns notifications on. */
export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Cancels every notification carrying `category` in its data, then optionally
 * reschedules new ones with `schedule`. The single-shot swap is why every
 * reconciled trigger has to declare its category up front — an appended
 * notification with no category cannot be cancelled next time.
 */
async function reconcile(
  category: NotificationCategory,
  schedule: () => Promise<void>,
): Promise<void> {
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => (n.content.data as NotificationData | undefined)?.category === category)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  await schedule();
}

/** Cancels every scheduled notification the app has queued. Used on sign-out. */
export async function cancelAllScheduled(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Bill-due notifications: one per unique recurring template with an occurrence
 * inside the next window, fired the day before at 9am.
 *
 * Reconciled rather than appended — editing a recurring transaction changes
 * when the next one is due, so a stale reminder for a bill that moved would
 * still fire otherwise.
 */
export async function reconcileBillReminders(
  transactions: TransactionDoc[],
  symbol: string,
): Promise<number> {
  return withCount(NotificationCategory.BillDue, async () => {
    const forecast = forecastUpcoming(transactions, 14);
    const seen = new Set<string>();

    // The dashboard's Coming Up card is the source, so one notification per
    // template — three weekly rows to the same subscription should not be
    // three separate reminders.
    for (const item of forecast.items) {
      if (seen.has(item.sourceId)) continue;
      seen.add(item.sourceId);

      const dueDate = parseISO(item.date);
      const fireAt = setMinutes(setHours(addDays(dueDate, -1), 9), 0);
      if (fireAt.getTime() <= Date.now()) continue;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${item.merchant} due tomorrow`,
          body: formatMoney(item.amount, symbol),
          data: {
            category: NotificationCategory.BillDue,
            sourceId: item.sourceId,
          } satisfies NotificationData,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireAt },
      });
    }
  });
}

/**
 * Daily nudge at the user's chosen time — nothing more than "still there?".
 * A cheap thing to reconcile, because it is exactly one repeating trigger.
 */
export async function reconcileLogReminder(time: string): Promise<void> {
  const [hourStr, minuteStr] = time.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;

  await reconcile(NotificationCategory.LogReminder, async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'A quick tally?',
        body: 'Log what went out today while it is still fresh.',
        data: { category: NotificationCategory.LogReminder } satisfies NotificationData,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  });
}

/**
 * One-shot summary the morning after the month ends. Reconciled the same way
 * as the others so it does not stack when the app reschedules on launch.
 */
export async function reconcileMonthEndSummary(): Promise<void> {
  await reconcile(NotificationCategory.MonthEnd, async () => {
    const now = new Date();
    const summaryAt = setMinutes(setHours(addDays(endOfMonth(now), 1), 9), 0);
    if (summaryAt.getTime() <= Date.now()) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Your ${format(now, 'MMMM')} in review`,
        body: 'See how the month landed against your budgets.',
        data: { category: NotificationCategory.MonthEnd } satisfies NotificationData,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: summaryAt },
    });
  });
}

/**
 * Fires the budget-threshold notification immediately.
 *
 * The paired in-app toast still runs — this is for when the user is not in
 * Tally, which is the only time a push adds anything over what is already on
 * screen.
 */
export async function fireBudgetAlert(alert: BudgetAlert, symbol: string): Promise<void> {
  const isOver = alert.level === 'over';
  const title = isOver
    ? `${alert.categoryName} is over budget`
    : `${alert.categoryName} is close to its limit`;
  const body = isOver
    ? `${formatMoney(alert.overBy, symbol)} past ${formatMoney(alert.limit, symbol)}`
    : `${formatMoney(alert.remaining, symbol)} left of ${formatMoney(alert.limit, symbol)}`;

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { category: NotificationCategory.BudgetAlert } satisfies NotificationData,
    },
    // A null trigger fires immediately, so the notification appears while the
    // user is elsewhere on the phone. In-app the toast has already spoken.
    trigger: null,
  });
}

/** Cancels then reschedules just the bill-due category, returning the count. */
async function withCount(
  category: NotificationCategory,
  schedule: () => Promise<void>,
): Promise<number> {
  await reconcile(category, schedule);
  const after = await Notifications.getAllScheduledNotificationsAsync();
  return after.filter(
    (n) => (n.content.data as NotificationData | undefined)?.category === category,
  ).length;
}
