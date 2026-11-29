import cron from "node-cron";
import { notificationService } from "@/modules/notifications/service";
import event from "@/modules/event/schema";
import catering from "@/modules/catering/schema";
import todo from "@/modules/todo/schema";
import db from "./db";
import EventService from "@/modules/event/service";
import { eq, and, isNotNull, sql, gte, lte } from "drizzle-orm";
import logger from "./logger";

export function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export const getEventRecipients = async (
  eventId: number,
  organizerId?: number | null,
): Promise<number[]> => {
  const recipientIds = new Set<number>();

  if (typeof organizerId === "number") {
    recipientIds.add(organizerId);
  }

  const { guests, members } = (await EventService.getAllGuestUserAndOrganizer(
    eventId,
    1,
  )) || {};

  if (Array.isArray(members)) {
    for (const m of members) {
      const mUserId = (m as any)?.user?.id ?? (m as any)?.userId;
      if (typeof mUserId === "number") {
        recipientIds.add(mUserId);
      }
    }
  }

  if (Array.isArray(guests)) {
    for (const g of guests) {
      const gUserId =
        (g as any)?.eventGuest?.userId ?? (g as any)?.user?.id ?? (g as any)?.userId;
      if (typeof gUserId === "number") {
        recipientIds.add(gUserId);
      }
    }
  }

  return Array.from(recipientIds);
};

export const checkAndNotifyRsvpDeadlines = async (
  targetEventId?: number,
): Promise<{ notifiedEvents: number; totalUsersNotified: number }> => {
  try {
    const now = new Date();
    const fourMinFromNow = new Date(now.getTime() + 4 * 60 * 1000);

    let eventsToProcess: any[] = [];
    if (targetEventId) {
      eventsToProcess = await db
        .select()
        .from(event)
        .where(eq(event.id, targetEventId));
    } else {
      logger.info(`[Scheduler] Checking for events with RSVP deadline in next 4 minutes`);

      eventsToProcess = await db
        .select()
        .from(event)
        .where(
          and(
            isNotNull(event.rsvpDeadline),
            sql`(${event.rsvpDeadline} ~ '^\\d{4}-\\d{2}-\\d{2}')`,
            sql`(${event.rsvpDeadline}::timestamptz >= ${now} AND ${event.rsvpDeadline}::timestamptz <= ${fourMinFromNow})`,
          ),
        );
    }

    if (!eventsToProcess || eventsToProcess.length === 0) {
      logger.info(`[Scheduler] No events found to notify for RSVP deadline`);
      return { notifiedEvents: 0, totalUsersNotified: 0 };
    }

    logger.info(`[Scheduler] Found ${eventsToProcess.length} event(s) to notify for RSVP deadline`);
    let totalUsersNotified = 0;
    let notifiedEvents = 0;

    for (const ev of eventsToProcess) {
      try {
        if (!ev.rsvpDeadline) continue;
        const deadline = new Date(ev.rsvpDeadline);
        if (isNaN(deadline.getTime())) continue;

        const minutesUntil = (deadline.getTime() - now.getTime()) / (60 * 1000);
        if (!targetEventId && (minutesUntil <= 0 || minutesUntil > 4)) {
          continue;
        }

        const minutesRemaining = Math.min(Math.max(Math.ceil(minutesUntil), 1), 4);
        const minutesLabel = minutesRemaining === 1 ? "1 minute" : `${minutesRemaining} minutes`;

        const eventId = ev.id;
        const eventTitle = ev.title || "the event";

        const userIds = await getEventRecipients(eventId, ev.organizer);
        if (userIds.length === 0) {
          logger.info(`[Scheduler] No recipients found for event ${eventId} ("${eventTitle}")`);
          continue;
        }

        logger.info(
          `[Scheduler] Queuing RSVP deadline reminder for event ${eventId} ("${eventTitle}") in ${minutesLabel} to ${userIds.length} user(s): [${userIds.join(", ")}]`
        );

        await notificationService.queueNotification(userIds, {
          title: `RSVP deadline in ${minutesLabel}`,
          body: `The deadline to respond to "${eventTitle}" is in ${minutesLabel}.`,
          data: {
            type: `rsvp_deadline_${minutesRemaining}min_reminder`,
            eventId: ev.id,
          },
          channels: ["push"],
        });

        totalUsersNotified += userIds.length;
        notifiedEvents++;
      } catch (eventErr: any) {
        logger.error(`[Scheduler] Error processing event ${ev.id}:`, eventErr);
      }
    }

    return { notifiedEvents, totalUsersNotified };
  } catch (err: any) {
    logger.error("[Scheduler] Error in RSVP deadline reminder job:", err);
    return { notifiedEvents: 0, totalUsersNotified: 0 };
  }
};

export const checkCateringCountdownReminders = async (
  targetCateringId?: number,
): Promise<{
  notifiedCaterings: number;
  totalUsersNotified: number;
}> => {
  let notifiedCaterings = 0;
  let totalUsersNotified = 0;

  try {
    const now = new Date();
    const fourMinFromNow = new Date(now.getTime() + 4 * 60 * 1000);

    let upcomingCaterings: any[] = [];
    if (targetCateringId) {
      upcomingCaterings = await db
        .select()
        .from(catering)
        .where(eq(catering.id, targetCateringId));
    } else {
      upcomingCaterings = await db
        .select()
        .from(catering)
        .where(
          and(
            gte(catering.startDateTime, now),
            lte(catering.startDateTime, fourMinFromNow),
          ),
        );
    }

    if (!upcomingCaterings || upcomingCaterings.length === 0) {
      return { notifiedCaterings: 0, totalUsersNotified: 0 };
    }

    for (const cat of upcomingCaterings) {
      try {
        const startTime = new Date(cat.startDateTime);
        const minutesUntilStart = (startTime.getTime() - now.getTime()) / (60 * 1000);

        if (!targetCateringId && (minutesUntilStart <= 0 || minutesUntilStart > 4)) {
          continue;
        }

        const minutesRemaining = Math.min(Math.max(Math.ceil(minutesUntilStart), 1), 4);
        const minutesLabel = minutesRemaining === 1 ? "1 minute" : `${minutesRemaining} minutes`;

        const cateringId = cat.id;
        const cateringName = cat.name || "Catering service";
        const parentEventId = cat.eventId;

        if (!parentEventId) {
          logger.warn(`[Scheduler] Catering ${cateringId} has no parent eventId`);
          continue;
        }

        const parentEvents = await db
          .select()
          .from(event)
          .where(eq(event.id, parentEventId));

        const parentEvent = parentEvents?.[0];
        if (!parentEvent) {
          logger.warn(`[Scheduler] Parent event ${parentEventId} not found for catering ${cateringId}`);
          continue;
        }

        const parentEventTitle = parentEvent.title || "the event";
        const userIds = await getEventRecipients(parentEventId, parentEvent.organizer);

        if (userIds.length === 0) {
          logger.info(`[Scheduler] No recipients found for catering ${cateringId}`);
          continue;
        }

        logger.info(
          `[Scheduler] Sending ${minutesLabel}-remaining reminder for catering ${cateringId} ("${cateringName}") to ${userIds.length} user(s)`
        );

        await notificationService.queueNotification(userIds, {
          title: `Catering starting in ${minutesLabel}`,
          body: `Catering "${cateringName}" for "${parentEventTitle}" starts in ${minutesLabel}.`,
          data: {
            type: `catering_${minutesRemaining}min_reminder`,
            eventId: parentEventId,
            cateringId: cateringId,
          },
          channels: ["push"],
        });

        totalUsersNotified += userIds.length;
        notifiedCaterings++;
      } catch (catErr: any) {
        logger.error(`[Scheduler] Error processing catering ${cat.id}:`, catErr);
      }
    }

    return { notifiedCaterings, totalUsersNotified };
  } catch (err: any) {
    logger.error("[Scheduler] Error in catering countdown reminder job:", err);
    return { notifiedCaterings: 0, totalUsersNotified: 0 };
  }
};

export const checkAndNotifyCateringStarts = checkCateringCountdownReminders;

export const checkAndNotifyTaskDeadlines = async (
  targetTaskId?: number,
): Promise<{ notifiedTasks: number; totalUsersNotified: number }> => {
  let notifiedTasks = 0;
  let totalUsersNotified = 0;

  try {
    const now = new Date();
    const fourMinFromNow = new Date(now.getTime() + 4 * 60 * 1000);

    let upcomingTasks: any[] = [];
    if (targetTaskId) {
      upcomingTasks = await db
        .select()
        .from(todo)
        .where(eq(todo.id, targetTaskId));
    } else {
      logger.info(`[Scheduler] Checking for tasks with deadline in next 4 minutes`);

      upcomingTasks = await db
        .select()
        .from(todo)
        .where(
          and(
            eq(todo.isComplete, false),
            isNotNull(todo.dueDate),
            gte(todo.dueDate, now),
            lte(todo.dueDate, fourMinFromNow),
          ),
        );
    }

    if (!upcomingTasks || upcomingTasks.length === 0) {
      return { notifiedTasks: 0, totalUsersNotified: 0 };
    }

    for (const t of upcomingTasks) {
      try {
        if (!t.dueDate) continue;
        const dueDate = new Date(t.dueDate);
        const minutesUntilDue = (dueDate.getTime() - now.getTime()) / (60 * 1000);

        if (!targetTaskId && (minutesUntilDue <= 0 || minutesUntilDue > 4)) {
          continue;
        }

        const minutesRemaining = Math.min(Math.max(Math.ceil(minutesUntilDue), 1), 4);
        const minutesLabel = minutesRemaining === 1 ? "1 minute" : `${minutesRemaining} minutes`;

        const taskId = t.id;
        const taskTitle = t.title || t.task || "Task";
        const parentEventId = t.eventId;

        let parentEventTitle = "the event";
        let parentOrganizer: number | null = null;

        if (parentEventId) {
          const parentEvents = await db
            .select()
            .from(event)
            .where(eq(event.id, parentEventId));
          const parentEvent = parentEvents?.[0];
          if (parentEvent) {
            parentEventTitle = parentEvent.title || "the event";
            parentOrganizer = parentEvent.organizer;
          }
        }

        const recipientIds = new Set<number>();
        if (typeof t.assignedTo === "number") {
          recipientIds.add(t.assignedTo);
        }

        if (recipientIds.size === 0 && parentEventId) {
          const eventRecipients = await getEventRecipients(parentEventId, parentOrganizer);
          eventRecipients.forEach((uid) => recipientIds.add(uid));
        }

        const userIds = Array.from(recipientIds);
        if (userIds.length === 0) {
          logger.info(`[Scheduler] No recipients found for task ${taskId} ("${taskTitle}")`);
          continue;
        }

        logger.info(
          `[Scheduler] Queuing task deadline reminder for task ${taskId} ("${taskTitle}") in ${minutesLabel} to ${userIds.length} user(s)`
        );

        await notificationService.queueNotification(userIds, {
          title: `Task deadline in ${minutesLabel}`,
          body: `Task "${taskTitle}" for "${parentEventTitle}" is due in ${minutesLabel}.`,
          data: {
            type: `task_deadline_${minutesRemaining}min_reminder`,
            eventId: parentEventId,
            taskId: taskId,
          },
          channels: ["push"],
        });

        totalUsersNotified += userIds.length;
        notifiedTasks++;
      } catch (taskErr: any) {
        logger.error(`[Scheduler] Error processing task ${t.id}:`, taskErr);
      }
    }

    return { notifiedTasks, totalUsersNotified };
  } catch (err: any) {
    logger.error("[Scheduler] Error in task deadline reminder job:", err);
    return { notifiedTasks: 0, totalUsersNotified: 0 };
  }
};

export const checkTaskDeadlineReminders = checkAndNotifyTaskDeadlines;

export const checkAndNotifySubEventStarts = async (
  targetSubEventId?: number,
): Promise<{ notifiedSubEvents: number; totalUsersNotified: number }> => {
  try {
    const now = new Date();
    const fourMinFromNow = new Date(now.getTime() + 4 * 60 * 1000);

    let subEventsToProcess: any[] = [];
    if (targetSubEventId) {
      subEventsToProcess = await db
        .select()
        .from(event)
        .where(and(eq(event.id, targetSubEventId), isNotNull(event.parentId)));
    } else {
      logger.info(`[Scheduler] Checking for sub-events starting in next 4 minutes`);

      subEventsToProcess = await db
        .select()
        .from(event)
        .where(
          and(
            isNotNull(event.parentId),
            gte(event.startDateTime, now),
            lte(event.startDateTime, fourMinFromNow),
          ),
        );
    }

    if (!subEventsToProcess || subEventsToProcess.length === 0) {
      logger.info(`[Scheduler] No sub-events found to notify for start countdown`);
      return { notifiedSubEvents: 0, totalUsersNotified: 0 };
    }

    logger.info(`[Scheduler] Found ${subEventsToProcess.length} sub-event(s) to notify`);
    let totalUsersNotified = 0;
    let notifiedSubEvents = 0;

    for (const subEv of subEventsToProcess) {
      try {
        const startTime = new Date(subEv.startDateTime);
        const minutesUntilStart = (startTime.getTime() - now.getTime()) / (60 * 1000);

        if (!targetSubEventId && (minutesUntilStart <= 0 || minutesUntilStart > 4)) {
          continue;
        }

        const minutesRemaining = Math.min(Math.max(Math.ceil(minutesUntilStart), 1), 4);
        const minutesLabel = minutesRemaining === 1 ? "1 minute" : `${minutesRemaining} minutes`;

        const subEventId = subEv.id;
        const subEventTitle = subEv.title || "Sub-event";
        const parentEventId = subEv.parentId;

        if (!parentEventId) {
          logger.warn(`[Scheduler] Event ${subEventId} is not a sub-event (no parentId)`);
          continue;
        }

        // Fetch parent event details
        const parentEvents = await db
          .select()
          .from(event)
          .where(eq(event.id, parentEventId));

        const parentEvent = parentEvents?.[0];
        if (!parentEvent) {
          logger.warn(`[Scheduler] Parent event ${parentEventId} not found for sub-event ${subEventId}`);
          continue;
        }

        const parentEventTitle = parentEvent.title || "the event";
        const userIds = await getEventRecipients(parentEventId, parentEvent.organizer);

        if (userIds.length === 0) {
          logger.info(
            `[Scheduler] No recipients found for parent event ${parentEventId} of sub-event ${subEventId} ("${subEventTitle}")`
          );
          continue;
        }

        logger.info(
          `[Scheduler] Queuing sub-event start reminder for sub-event ${subEventId} ("${subEventTitle}") under parent event ${parentEventId} ("${parentEventTitle}") in ${minutesLabel} to ${userIds.length} user(s): [${userIds.join(", ")}]`
        );

        await notificationService.queueNotification(userIds, {
          title: `Sub-event starting in ${minutesLabel}`,
          body: `Sub-event "${subEventTitle}" for "${parentEventTitle}" starts in ${minutesLabel}.`,
          data: {
            type: `sub_event_${minutesRemaining}min_reminder`,
            eventId: parentEventId,
            subEventId: subEventId,
          },
          channels: ["push"],
        });

        totalUsersNotified += userIds.length;
        notifiedSubEvents++;
      } catch (subErr: any) {
        logger.error(`[Scheduler] Error processing sub-event ${subEv.id}:`, subErr);
      }
    }

    return { notifiedSubEvents, totalUsersNotified };
  } catch (err: any) {
    logger.error("[Scheduler] Error in sub-event countdown reminder job:", err);
    return { notifiedSubEvents: 0, totalUsersNotified: 0 };
  }
};

export const checkSubEventCountdownReminders = checkAndNotifySubEventStarts;

// Run every minute to check 4-minute upcoming window
const scheduledJob = cron.schedule("* * * * *", async () => {
  logger.info(`[Scheduler] Tick at ${new Date().toISOString()}`);
  await checkAndNotifyRsvpDeadlines();
  await checkCateringCountdownReminders();
  await checkAndNotifyTaskDeadlines();
  await checkAndNotifySubEventStarts();
});

export default scheduledJob;
