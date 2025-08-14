import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getNotifications, getUnreadNotificationCount, markNotificationAsRead, deleteNotification } from '@/api/notifications';
import { useToast } from '@/hooks/useToast';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const NotificationDropdown: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingRef = useRef(false);

  console.log('[NOTIFICATION_DROPDOWN] Component rendered, unreadCount:', unreadCount);

  // Fetch unread count with proper error handling and debouncing
  const fetchUnreadCount = async () => {
    // Prevent multiple simultaneous requests
    if (isPollingRef.current) {
      console.log('[NOTIFICATION_DROPDOWN] Skipping fetchUnreadCount - already in progress');
      return;
    }

    try {
      isPollingRef.current = true;
      console.log('[NOTIFICATION_DROPDOWN] Fetching unread count...');
      
      const count = await getUnreadNotificationCount();
      console.log('[NOTIFICATION_DROPDOWN] Unread count received:', count);
      
      setUnreadCount(count);
    } catch (error) {
      console.error('[NOTIFICATION_DROPDOWN] Error fetching unread count:', error);
      // Don't show toast for polling errors to avoid spam
    } finally {
      isPollingRef.current = false;
    }
  };

  // Fetch notifications when dropdown is opened
  const fetchNotifications = async () => {
    if (loading) return;

    try {
      setLoading(true);
      console.log('[NOTIFICATION_DROPDOWN] Fetching notifications...');
      
      const response = await getNotifications({ page: 1, limit: 10 });
      console.log('[NOTIFICATION_DROPDOWN] Notifications received:', response.notifications?.length || 0);
      
      setNotifications(response.notifications || []);
    } catch (error) {
      console.error('[NOTIFICATION_DROPDOWN] Error fetching notifications:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Không thể tải thông báo"
      });
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      console.log('[NOTIFICATION_DROPDOWN] Marking notification as read:', notificationId);
      
      await markNotificationAsRead(notificationId);
      
      // Update local state
      setNotifications(prev => 
        prev.map(notif => 
          notif._id === notificationId 
            ? { ...notif, isRead: true }
            : notif
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      console.log('[NOTIFICATION_DROPDOWN] Notification marked as read successfully');
    } catch (error) {
      console.error('[NOTIFICATION_DROPDOWN] Error marking notification as read:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Không thể đánh dấu thông báo đã đọc"
      });
    }
  };

  // Delete notification
  const handleDelete = async (notificationId: string) => {
    try {
      console.log('[NOTIFICATION_DROPDOWN] Deleting notification:', notificationId);
      
      await deleteNotification(notificationId);
      
      // Update local state
      setNotifications(prev => prev.filter(notif => notif._id !== notificationId));
      
      // Update unread count if it was unread
      const notification = notifications.find(n => n._id === notificationId);
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      console.log('[NOTIFICATION_DROPDOWN] Notification deleted successfully');
    } catch (error) {
      console.error('[NOTIFICATION_DROPDOWN] Error deleting notification:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Không thể xóa thông báo"
      });
    }
  };

  // Setup polling with proper cleanup
  useEffect(() => {
    console.log('[NOTIFICATION_DROPDOWN] Setting up notification polling...');
    
    // Initial fetch
    fetchUnreadCount();

    // Setup polling with longer interval to prevent spam
    pollingIntervalRef.current = setInterval(() => {
      console.log('[NOTIFICATION_DROPDOWN] Polling interval triggered');
      fetchUnreadCount();
    }, 30000); // Poll every 30 seconds instead of more frequently

    // Cleanup function
    return () => {
      console.log('[NOTIFICATION_DROPDOWN] Cleaning up notification polling...');
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      isPollingRef.current = false;
    };
  }, []); // Empty dependency array - only run once on mount

  // Handle dropdown open/close
  const handleOpenChange = (open: boolean) => {
    console.log('[NOTIFICATION_DROPDOWN] Dropdown open state changed:', open);
    setIsOpen(open);
    
    if (open) {
      fetchNotifications();
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {loading ? (
          <DropdownMenuItem disabled>
            Đang tải...
          </DropdownMenuItem>
        ) : notifications.length === 0 ? (
          <DropdownMenuItem disabled>
            Không có thông báo nào
          </DropdownMenuItem>
        ) : (
          notifications.slice(0, 5).map((notification) => (
            <DropdownMenuItem
              key={notification._id}
              className={`flex flex-col items-start p-3 cursor-pointer ${
                !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
              onClick={() => {
                if (!notification.isRead) {
                  handleMarkAsRead(notification._id);
                }
              }}
            >
              <div className="flex justify-between items-start w-full">
                <div className="flex-1">
                  <div className="font-medium text-sm">{notification.title}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                    {notification.message}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {formatDate(notification.createdAt)}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 ml-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(notification._id);
                  }}
                >
                  ×
                </Button>
              </div>
            </DropdownMenuItem>
          ))
        )}
        
        {notifications.length > 5 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-center text-sm text-gray-500">
              Và {notifications.length - 5} thông báo khác...
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationDropdown;