"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, CheckCheck, MessageCircle, BriefcaseBusiness, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet, apiRequest, ApiError } from "@/lib/api";
import { NotificationItem } from "@/types";

const POLL_INTERVAL_MS = 15000;

function formatNotificationTime(value?: string | null) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return date.toLocaleString();
}

function notificationHref(notification: NotificationItem): string {
  if (notification.applicationId) {
    return `/chat/${notification.applicationId}`;
  }
  if (notification.jobId) {
    return `/jobs/${notification.jobId}`;
  }
  return "/applications";
}

function notificationIcon(notification: NotificationItem) {
  if (notification.type === "CHAT_MESSAGE") {
    return <MessageCircle className="h-4 w-4 text-blue-500" />;
  }
  if (notification.type === "APPLICATION_SUBMITTED") {
    return <ClipboardList className="h-4 w-4 text-orange-500" />;
  }
  return <BriefcaseBusiness className="h-4 w-4 text-green-500" />;
}

export function NotificationsBell() {
  const { isAuthenticated, token } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async (silent = false) => {
    if (!isAuthenticated || !token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    if (!silent) {
      setLoading(true);
    }

    try {
      const [items, unread] = await Promise.all([
        apiGet<NotificationItem[]>("/notifications?limit=12", token),
        apiGet<{ unreadCount: number }>("/notifications/unread-count", token),
      ]);
      setNotifications(items || []);
      setUnreadCount(unread?.unreadCount || 0);
      setError("");
    } catch (err) {
      if (!silent) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load notifications.");
        }
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    loadNotifications(false);
  }, [loadNotifications]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    const timer = window.setInterval(() => {
      loadNotifications(true);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [isAuthenticated, token, loadNotifications]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const hasNotifications = useMemo(() => notifications.length > 0, [notifications]);

  const markAsRead = useCallback(async (notificationId: number) => {
    if (!token) {
      return;
    }

    try {
      const updated = await apiRequest<NotificationItem>(
        `/notifications/${notificationId}/read`,
        { method: "PATCH" },
        token
      );

      setNotifications((prev) =>
        prev.map((item) => (item.id === notificationId ? { ...item, isRead: updated.isRead } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // keep existing state if mark-as-read fails
    }
  }, [token]);

  const markAllRead = useCallback(async () => {
    if (!token) {
      return;
    }

    setMarkingAll(true);
    try {
      await apiRequest<{ updatedCount: number }>("/notifications/read-all", { method: "PATCH" }, token);
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } finally {
      setMarkingAll(false);
    }
  }, [token]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        className="relative rounded-full"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) {
            loadNotifications(false);
          }
        }}
      >
        <Bell className="h-[1.1rem] w-[1.1rem]" />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
        <span className="sr-only">Notifications</span>
      </Button>

      {open ? (
        <div className="absolute right-0 mt-2 w-[22rem] overflow-hidden rounded-xl border border-border bg-background shadow-2xl">
          <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              disabled={markingAll || unreadCount === 0}
              onClick={markAllRead}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          </div>

          {loading ? (
            <div className="px-3 py-4 text-xs text-muted-foreground">Loading notifications...</div>
          ) : error ? (
            <div className="px-3 py-4 text-xs text-red-600 dark:text-red-300">{error}</div>
          ) : !hasNotifications ? (
            <div className="px-3 py-4 text-xs text-muted-foreground">No notifications yet.</div>
          ) : (
            <div className="max-h-80 overflow-y-auto p-1.5">
              {notifications.map((notification) => (
                <Link
                  key={notification.id}
                  href={notificationHref(notification)}
                  onClick={() => {
                    if (!notification.isRead) {
                      markAsRead(notification.id);
                    }
                    setOpen(false);
                  }}
                  className={`block rounded-lg border p-2.5 transition-colors hover:bg-muted/70 ${
                    notification.isRead ? "border-border/40 bg-background" : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5">{notificationIcon(notification)}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{notification.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{notification.message}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{formatNotificationTime(notification.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
