import { useNotifications } from "@/contexts/NotificationContext";
import { PageHeader } from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const formatTimeAgo = (dateString) => {
  const diffInSeconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Updates from cases, hearings, and service requests"
        actions={
          unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          )
        }
      />

      {loading && notifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : notifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notifications yet.</p>
      ) : (
        <ul className="divide-y border border-border">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={cn(
                "flex items-start justify-between gap-4 px-4 py-3",
                !n.is_read && "bg-muted/40"
              )}
            >
              <button
                type="button"
                className="flex-1 text-left"
                onClick={() => !n.is_read && markAsRead(n.id)}
              >
                <p className={cn("text-sm", !n.is_read && "font-medium")}>{n.message}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="capitalize">
                    {n.type}
                  </Badge>
                  <span>{formatTimeAgo(n.createdAt)}</span>
                </div>
              </button>
              {!n.is_read && (
                <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
                  Mark read
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
