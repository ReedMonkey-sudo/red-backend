import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => {
  const nodeCron = {
    schedule: vi.fn(),
  };

  const notificationService = {
    queueNotification: vi.fn(),
  };

  const eventService = {
    getAllGuestUserAndOrganizer: vi.fn(),
  };

  const selectMock = vi.fn();
  const fromMock = vi.fn();
  const whereMock = vi.fn();

  const db = {
    select: selectMock,
  };

  return {
    nodeCron,
    notificationService,
    eventService,
    db,
    selectMock,
    fromMock,
    whereMock,
  };
});

vi.mock("node-cron", () => ({
  default: m.nodeCron,
}));

vi.mock("@/modules/notifications/service", () => ({
  notificationService: m.notificationService,
}));

vi.mock("@/modules/event/service", () => ({
  default: m.eventService,
}));

vi.mock("../db", () => ({
  default: m.db,
}));

import {
  checkAndNotifyRsvpDeadlines,
  checkCateringCountdownReminders,
  checkAndNotifyCateringStarts,
  checkAndNotifyTaskDeadlines,
  checkTaskDeadlineReminders,
  checkAndNotifySubEventStarts,
  getEventRecipients,
  todayDateStr,
} from "../scheduler";

describe("Scheduler Cron Configuration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    m.selectMock.mockReturnValue({
      from: m.fromMock.mockReturnValue({
        where: m.whereMock,
      }),
    });
  });

  describe("todayDateStr", () => {
    it("should return a string in YYYY-MM-DD format", () => {
      const result = todayDateStr();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe("getEventRecipients", () => {
    it("should return deduplicated user IDs from organizer, members, and guests", async () => {
      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [
          { user: { id: 10 }, role: "Organizer" },
          { user: { id: 11 }, role: "Co-host" },
        ],
        guests: [
          { eventGuest: { userId: 20 }, user: { id: 20 } },
          { eventGuest: { userId: 21 }, user: { id: 21 } },
          { user: { id: 11 } },
        ],
      });

      const userIds = await getEventRecipients(1, 10);
      expect(userIds.sort()).toEqual([10, 11, 20, 21].sort());
    });

    it("should handle empty members and guests", async () => {
      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [],
        guests: [],
      });

      const userIds = await getEventRecipients(1, null);
      expect(userIds).toEqual([]);
    });
  });

  describe("checkAndNotifyRsvpDeadlines", () => {
    it("should return early when no events have RSVP deadline in next 4 minutes", async () => {
      m.whereMock.mockResolvedValueOnce([]);

      const result = await checkAndNotifyRsvpDeadlines();

      expect(result).toEqual({ notifiedEvents: 0, totalUsersNotified: 0 });
      expect(m.eventService.getAllGuestUserAndOrganizer).not.toHaveBeenCalled();
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should process event and queue notification with minutes countdown", async () => {
      const targetTime = new Date(Date.now() + 4 * 60 * 1000).toISOString();
      const mockEvent = {
        id: 42,
        title: "Summer Gala 2026",
        rsvpDeadline: targetTime,
        organizer: 10,
      };

      m.whereMock.mockResolvedValueOnce([mockEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [
          { user: { id: 10 }, role: "Organizer" },
          { user: { id: 11 }, role: "Co-host" },
        ],
        guests: [
          { eventGuest: { userId: 20 }, user: { id: 20 } },
          { eventGuest: { userId: 21 }, user: { id: 21 } },
          { user: { id: 11 } },
        ],
      });

      const result = await checkAndNotifyRsvpDeadlines();

      expect(result).toEqual({ notifiedEvents: 1, totalUsersNotified: 4 });
      expect(m.eventService.getAllGuestUserAndOrganizer).toHaveBeenCalledWith(42, 1);
      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(1);

      const [userIds, payload] = m.notificationService.queueNotification.mock.calls[0];
      expect(userIds.sort()).toEqual([10, 11, 20, 21].sort());
      expect(payload).toEqual({
        title: "RSVP deadline in 4 minutes",
        body: 'The deadline to respond to "Summer Gala 2026" is in 4 minutes.',
        data: {
          type: "rsvp_deadline_4min_reminder",
          eventId: 42,
        },
        channels: ["push"],
      });
    });

    it("should handle multiple events with RSVP deadline in 4-minute window", async () => {
      const timeIn4Min = new Date(Date.now() + 3.8 * 60 * 1000).toISOString();
      const timeIn1Min = new Date(Date.now() + 0.8 * 60 * 1000).toISOString();
      const mockEvents = [
        { id: 1, title: "Birthday Party", rsvpDeadline: timeIn4Min, organizer: 5 },
        { id: 2, title: "Wedding Reception", rsvpDeadline: timeIn1Min, organizer: 8 },
      ];

      m.whereMock.mockResolvedValueOnce(mockEvents);

      m.eventService.getAllGuestUserAndOrganizer
        .mockResolvedValueOnce({
          members: [{ user: { id: 5 } }],
          guests: [{ eventGuest: { userId: 15 } }],
        })
        .mockResolvedValueOnce({
          members: [{ user: { id: 8 } }],
          guests: [{ eventGuest: { userId: 25 } }],
        });

      await checkAndNotifyRsvpDeadlines();

      expect(m.eventService.getAllGuestUserAndOrganizer).toHaveBeenCalledTimes(2);
      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(2);

      expect(m.notificationService.queueNotification).toHaveBeenNthCalledWith(
        1,
        [5, 15],
        expect.objectContaining({
          title: "RSVP deadline in 4 minutes",
          body: 'The deadline to respond to "Birthday Party" is in 4 minutes.',
          data: { type: "rsvp_deadline_4min_reminder", eventId: 1 },
        }),
      );

      expect(m.notificationService.queueNotification).toHaveBeenNthCalledWith(
        2,
        [8, 25],
        expect.objectContaining({
          title: "RSVP deadline in 1 minute",
          body: 'The deadline to respond to "Wedding Reception" is in 1 minute.',
          data: { type: "rsvp_deadline_1min_reminder", eventId: 2 },
        }),
      );
    });

    it("should process event when targetEventId is passed", async () => {
      const timeIn2Min = new Date(Date.now() + 2 * 60 * 1000).toISOString();
      const mockEvent = {
        id: 77,
        title: "Exclusive Dinner",
        rsvpDeadline: timeIn2Min,
        organizer: 3,
      };

      m.whereMock.mockResolvedValueOnce([mockEvent]);
      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 3 } }],
        guests: [],
      });

      const result = await checkAndNotifyRsvpDeadlines(77);

      expect(result).toEqual({ notifiedEvents: 1, totalUsersNotified: 1 });
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        [3],
        expect.objectContaining({
          title: "RSVP deadline in 2 minutes",
          data: { type: "rsvp_deadline_2min_reminder", eventId: 77 },
        }),
      );
    });

    it("should skip notification when no recipients are found for an event", async () => {
      const mockEvent = {
        id: 99,
        title: "Private Event",
        rsvpDeadline: new Date(Date.now() + 3 * 60 * 1000).toISOString(),
        organizer: null,
      };

      m.whereMock.mockResolvedValueOnce([mockEvent]);
      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [],
        guests: [],
      });

      await checkAndNotifyRsvpDeadlines();

      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should continue processing next events if one event throws an error", async () => {
      const mockEvents = [
        { id: 1, title: "Failing Event", rsvpDeadline: new Date(Date.now() + 4 * 60 * 1000).toISOString(), organizer: 1 },
        { id: 2, title: "Working Event", rsvpDeadline: new Date(Date.now() + 4 * 60 * 1000).toISOString(), organizer: 2 },
      ];

      m.whereMock.mockResolvedValueOnce(mockEvents);

      m.eventService.getAllGuestUserAndOrganizer
        .mockRejectedValueOnce(new Error("Database failure for event 1"))
        .mockResolvedValueOnce({
          members: [{ user: { id: 2 } }],
          guests: [{ eventGuest: { userId: 30 } }],
        });

      await checkAndNotifyRsvpDeadlines();

      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(1);
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        [2, 30],
        expect.objectContaining({
          data: { type: "rsvp_deadline_4min_reminder", eventId: 2 },
        }),
      );
    });
  });

  describe("checkCateringCountdownReminders", () => {
    it("should return early when no caterings are in the window", async () => {
      m.whereMock.mockResolvedValueOnce([]);

      const result = await checkCateringCountdownReminders();

      expect(result).toEqual({ notifiedCaterings: 0, totalUsersNotified: 0 });
      expect(m.eventService.getAllGuestUserAndOrganizer).not.toHaveBeenCalled();
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should process catering starting in 4 minutes and queue notification to parent event recipients", async () => {
      const mockCatering = {
        id: 101,
        name: "Royal Buffet Lunch",
        eventId: 50,
        startDateTime: new Date(Date.now() + 4 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 50,
        title: "Annual Gala",
        organizer: 1,
      };

      m.whereMock
        .mockResolvedValueOnce([mockCatering])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 1 } }, { user: { id: 2 } }],
        guests: [{ eventGuest: { userId: 3 } }],
      });

      const result = await checkCateringCountdownReminders();

      expect(result).toEqual({ notifiedCaterings: 1, totalUsersNotified: 3 });
      expect(m.eventService.getAllGuestUserAndOrganizer).toHaveBeenCalledWith(50, 1);
      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(1);

      const [userIds, payload] = m.notificationService.queueNotification.mock.calls[0];
      expect(userIds.sort()).toEqual([1, 2, 3].sort());
      expect(payload).toEqual({
        title: "Catering starting in 4 minutes",
        body: 'Catering "Royal Buffet Lunch" for "Annual Gala" starts in 4 minutes.',
        data: {
          type: "catering_4min_reminder",
          eventId: 50,
          cateringId: 101,
        },
        channels: ["push"],
      });
    });

    it("should process catering when targetCateringId is passed", async () => {
      const mockCatering = {
        id: 105,
        name: "Welcome Drinks",
        eventId: 75,
        startDateTime: new Date(Date.now() + 1 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 75,
        title: "Wedding Reception",
        organizer: 10,
      };

      m.whereMock
        .mockResolvedValueOnce([mockCatering])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 10 } }],
        guests: [{ eventGuest: { userId: 20 } }],
      });

      const result = await checkCateringCountdownReminders(105);

      expect(result).toEqual({ notifiedCaterings: 1, totalUsersNotified: 2 });
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        [10, 20],
        expect.objectContaining({
          title: "Catering starting in 1 minute",
          data: {
            type: "catering_1min_reminder",
            eventId: 75,
            cateringId: 105,
          },
        }),
      );
    });

    it("should support alias checkAndNotifyCateringStarts", () => {
      expect(checkAndNotifyCateringStarts).toBe(checkCateringCountdownReminders);
    });

    it("should skip catering if parent event is not found", async () => {
      const mockCatering = {
        id: 102,
        name: "Dinner",
        eventId: 999,
        startDateTime: new Date(Date.now() + 2 * 60 * 1000),
      };

      m.whereMock
        .mockResolvedValueOnce([mockCatering])
        .mockResolvedValueOnce([]); // parent event not found

      const result = await checkCateringCountdownReminders();

      expect(result).toEqual({ notifiedCaterings: 0, totalUsersNotified: 0 });
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should skip catering if no recipients found", async () => {
      const mockCatering = {
        id: 103,
        name: "Snacks",
        eventId: 60,
        startDateTime: new Date(Date.now() + 3 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 60,
        title: "Private Meeting",
        organizer: null,
      };

      m.whereMock
        .mockResolvedValueOnce([mockCatering])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [],
        guests: [],
      });

      const result = await checkCateringCountdownReminders();

      expect(result).toEqual({ notifiedCaterings: 0, totalUsersNotified: 0 });
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });
  });

  describe("checkAndNotifyTaskDeadlines", () => {
    it("should return early when no tasks are in the window", async () => {
      m.whereMock.mockResolvedValueOnce([]);

      const result = await checkAndNotifyTaskDeadlines();

      expect(result).toEqual({ notifiedTasks: 0, totalUsersNotified: 0 });
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should process task due in 3 minutes and notify assigned user", async () => {
      const mockTask = {
        id: 301,
        title: "Confirm stage flowers",
        eventId: 10,
        assignedTo: 45,
        dueDate: new Date(Date.now() + 3 * 60 * 1000),
        isComplete: false,
      };

      const mockParentEvent = {
        id: 10,
        title: "Spring Wedding",
        organizer: 5,
      };

      m.whereMock
        .mockResolvedValueOnce([mockTask])
        .mockResolvedValueOnce([mockParentEvent]);

      const result = await checkAndNotifyTaskDeadlines();

      expect(result).toEqual({ notifiedTasks: 1, totalUsersNotified: 1 });
      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(1);
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        [45],
        expect.objectContaining({
          title: "Task deadline in 3 minutes",
          body: 'Task "Confirm stage flowers" for "Spring Wedding" is due in 3 minutes.',
          data: {
            type: "task_deadline_3min_reminder",
            eventId: 10,
            taskId: 301,
          },
        }),
      );
    });

    it("should fallback to event recipients if task is unassigned", async () => {
      const mockTask = {
        id: 302,
        title: "Setup projector",
        eventId: 20,
        assignedTo: null,
        dueDate: new Date(Date.now() + 1 * 60 * 1000),
        isComplete: false,
      };

      const mockParentEvent = {
        id: 20,
        title: "Keynote Talk",
        organizer: 2,
      };

      m.whereMock
        .mockResolvedValueOnce([mockTask])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 2 } }],
        guests: [{ eventGuest: { userId: 7 } }],
      });

      const result = await checkAndNotifyTaskDeadlines();

      expect(result).toEqual({ notifiedTasks: 1, totalUsersNotified: 2 });
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        expect.arrayContaining([2, 7]),
        expect.objectContaining({
          title: "Task deadline in 1 minute",
          data: {
            type: "task_deadline_1min_reminder",
            eventId: 20,
            taskId: 302,
          },
        }),
      );
    });

    it("should support alias checkTaskDeadlineReminders", () => {
      expect(checkTaskDeadlineReminders).toBe(checkAndNotifyTaskDeadlines);
    });
  });

  describe("checkAndNotifySubEventStarts", () => {
    it("should return early when no sub-events are in the window", async () => {
      m.whereMock.mockResolvedValueOnce([]);

      const result = await checkAndNotifySubEventStarts();

      expect(result).toEqual({ notifiedSubEvents: 0, totalUsersNotified: 0 });
      expect(m.eventService.getAllGuestUserAndOrganizer).not.toHaveBeenCalled();
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should process sub-event starting in 4 minutes and queue notification to parent event recipients", async () => {
      const mockSubEvent = {
        id: 201,
        title: "Haldi Ceremony",
        parentId: 100,
        startDateTime: new Date(Date.now() + 4 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 100,
        title: "Grand Wedding",
        organizer: 5,
      };

      m.whereMock
        .mockResolvedValueOnce([mockSubEvent])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 5 } }],
        guests: [{ eventGuest: { userId: 15 } }, { eventGuest: { userId: 16 } }],
      });

      const result = await checkAndNotifySubEventStarts();

      expect(result).toEqual({ notifiedSubEvents: 1, totalUsersNotified: 3 });
      expect(m.eventService.getAllGuestUserAndOrganizer).toHaveBeenCalledWith(100, 1);
      expect(m.notificationService.queueNotification).toHaveBeenCalledTimes(1);

      const [userIds, payload] = m.notificationService.queueNotification.mock.calls[0];
      expect(userIds.sort()).toEqual([5, 15, 16].sort());
      expect(payload).toEqual({
        title: "Sub-event starting in 4 minutes",
        body: 'Sub-event "Haldi Ceremony" for "Grand Wedding" starts in 4 minutes.',
        data: {
          type: "sub_event_4min_reminder",
          eventId: 100,
          subEventId: 201,
        },
        channels: ["push"],
      });
    });

    it("should process sub-event when targetSubEventId is passed", async () => {
      const mockSubEvent = {
        id: 205,
        title: "Sangeet Night",
        parentId: 150,
        startDateTime: new Date(Date.now() + 2 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 150,
        title: "Wedding Festival",
        organizer: 20,
      };

      m.whereMock
        .mockResolvedValueOnce([mockSubEvent])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [{ user: { id: 20 } }],
        guests: [{ eventGuest: { userId: 30 } }],
      });

      const result = await checkAndNotifySubEventStarts(205);

      expect(result).toEqual({ notifiedSubEvents: 1, totalUsersNotified: 2 });
      expect(m.notificationService.queueNotification).toHaveBeenCalledWith(
        [20, 30],
        expect.objectContaining({
          title: "Sub-event starting in 2 minutes",
          data: {
            type: "sub_event_2min_reminder",
            eventId: 150,
            subEventId: 205,
          },
        }),
      );
    });

    it("should skip sub-event if parent event is not found", async () => {
      const mockSubEvent = {
        id: 202,
        title: "Orphaned Sub-event",
        parentId: 888,
        startDateTime: new Date(Date.now() + 1 * 60 * 1000),
      };

      m.whereMock
        .mockResolvedValueOnce([mockSubEvent])
        .mockResolvedValueOnce([]); // parent event not found

      const result = await checkAndNotifySubEventStarts();

      expect(result).toEqual({ notifiedSubEvents: 0, totalUsersNotified: 0 });
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });

    it("should skip sub-event if no recipients found", async () => {
      const mockSubEvent = {
        id: 203,
        title: "Secret Session",
        parentId: 120,
        startDateTime: new Date(Date.now() + 3 * 60 * 1000),
      };

      const mockParentEvent = {
        id: 120,
        title: "Private Conference",
        organizer: null,
      };

      m.whereMock
        .mockResolvedValueOnce([mockSubEvent])
        .mockResolvedValueOnce([mockParentEvent]);

      m.eventService.getAllGuestUserAndOrganizer.mockResolvedValueOnce({
        members: [],
        guests: [],
      });

      const result = await checkAndNotifySubEventStarts();

      expect(result).toEqual({ notifiedSubEvents: 0, totalUsersNotified: 0 });
      expect(m.notificationService.queueNotification).not.toHaveBeenCalled();
    });
  });
});

