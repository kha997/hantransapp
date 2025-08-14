import api from './api';

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order_status' | 'payment' | 'assignment' | 'deadline' | 'system' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isRead: boolean;
  relatedEntityType?: 'order' | 'client' | 'contractor' | 'document' | 'payment';
  relatedEntityId?: string;
  actionUrl?: string;
  expiresAt?: string;
  createdAt: string;
  readAt?: string;
}

export interface NotificationResponse {
  success: boolean;
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UnreadCountResponse {
  success: boolean;
  data: {
    count: number;
  };
}

// Description: Get notifications for current user with pagination and filtering
// Endpoint: GET /api/notifications
// Request: { page?: number, limit?: number, includeRead?: boolean, type?: string, priority?: string }
// Response: { success: boolean, data: Notification[], pagination: { page: number, limit: number, total: number, pages: number } }
export const getNotifications = async (params?: {
  page?: number;
  limit?: number;
  includeRead?: boolean;
  type?: string;
  priority?: string;
}): Promise<NotificationResponse> => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.includeRead !== undefined) queryParams.append('includeRead', params.includeRead.toString());
    if (params?.type) queryParams.append('type', params.type);
    if (params?.priority) queryParams.append('priority', params.priority);

    const response = await api.get(`/api/notifications?${queryParams.toString()}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get unread notification count for current user
// Endpoint: GET /api/notifications/unread-count
// Request: {}
// Response: { success: boolean, data: { count: number } }
export const getUnreadNotificationCount = async (): Promise<UnreadCountResponse> => {
  try {
    const response = await api.get('/api/notifications/unread-count');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Mark a notification as read
// Endpoint: PATCH /api/notifications/:id/read
// Request: {}
// Response: { success: boolean, data: Notification, message: string }
export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const response = await api.patch(`/api/notifications/${notificationId}/read`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Mark all notifications as read for current user
// Endpoint: PATCH /api/notifications/mark-all-read
// Request: {}
// Response: { success: boolean, data: { markedCount: number }, message: string }
export const markAllNotificationsAsRead = async () => {
  try {
    const response = await api.patch('/api/notifications/mark-all-read');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a notification
// Endpoint: DELETE /api/notifications/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteNotification = async (notificationId: string) => {
  try {
    const response = await api.delete(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new notification (admin only)
// Endpoint: POST /api/notifications
// Request: { title: string, message: string, type?: string, priority?: string, relatedEntityType?: string, relatedEntityId?: string, actionUrl?: string, expiresAt?: string, targetUserId?: string }
// Response: { success: boolean, data: Notification, message: string }
export const createNotification = async (data: {
  title: string;
  message: string;
  type?: string;
  priority?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  actionUrl?: string;
  expiresAt?: string;
  targetUserId?: string;
}) => {
  try {
    const response = await api.post('/api/notifications', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};