import { NotificationService } from './notification.service.js';

// Example helpers to call from other services (task, friendship, etc.)
export async function notifyTaskCompleted(
  notificationService: NotificationService,
  userId: string,
  taskId: string,
  taskTitle: string,
) {
  return notificationService.sendNotification(
    userId,
    'TASK_COMPLETED',
    'Task completed',
    `You completed the task: ${taskTitle}`,
    { entityType: 'TASK', entityId: taskId },
  );
}

export async function notifyFriendRequestSent(
  notificationService: NotificationService,
  toUserId: string,
  fromUserId: string,
  fromUsername: string,
) {
  return notificationService.sendNotification(
    toUserId,
    'FOLLOW_REQUEST',
    'New friend request',
    `${fromUsername} sent you a friend request`,
    { entityType: 'FRIEND_REQUEST', entityId: fromUserId },
  );
}

export async function notifyFriendRequestAccepted(
  notificationService: NotificationService,
  toUserId: string,
  fromUserId: string,
  fromUsername: string,
) {
  return notificationService.sendNotification(
    toUserId,
    'FOLLOW_REQUEST',
    'Friend request accepted',
    `${fromUsername} accepted your friend request`,
    { entityType: 'FRIEND_REQUEST', entityId: fromUserId },
  );
}
