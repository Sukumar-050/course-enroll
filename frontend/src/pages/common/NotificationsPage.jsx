import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import NotificationFeed from '../../components/dashboard/NotificationFeed.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { dashboardService } from '../../services/dashboard.service.js';

export default function NotificationsPage() {
  const { notificationVersion } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    setLoading(true);

    try {
      const result = await dashboardService.notifications({ limit: 20 });
      setNotifications(result.items);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, [notificationVersion]);

  async function markAllAsRead() {
    try {
      await dashboardService.markAllNotificationsRead();
      setNotifications((items) => items.map((item) => ({ ...item, isRead: true })));
      toast.success('All notifications marked as read.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update notifications.');
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Inbox"
        title="Notification Center"
        description="Every update that matters, from deadlines and announcements to certificates."
        action={
          <Button variant="secondary" onClick={markAllAsRead}>
            Mark all as read
          </Button>
        }
      />

      {loading ? (
        <EmptyState title="Loading notifications" description="Real-time updates are syncing into your inbox." />
      ) : (
        <NotificationFeed items={notifications} title="All Notifications" />
      )}
    </div>
  );
}

