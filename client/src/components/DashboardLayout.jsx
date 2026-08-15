import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  BellIcon,
  BuildingsIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ClipboardTextIcon,
  FilesIcon,
  GavelIcon,
  ListIcon,
  ListChecksIcon,
  ScalesIcon,
  ShieldCheckIcon,
  SignOutIcon,
  UserCircleIcon,
  UsersIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const ROLE_NAV = {
  court_staff: [
    { title: "New Filings", href: "/filings", icon: FilesIcon },
    { title: "All Cases", href: "/cases", icon: ScalesIcon },
    { title: "Service Requests", href: "/services", icon: ListChecksIcon },
    { title: "Notifications", href: "/notifications", icon: BellIcon },
    { title: "Profile", href: "/profile", icon: UserCircleIcon },
  ],
  judge: [
    { title: "My Hearings", href: "/hearings", icon: GavelIcon },
    { title: "Cases", href: "/cases", icon: ScalesIcon },
    { title: "Notifications", href: "/notifications", icon: BellIcon },
    { title: "Profile", href: "/profile", icon: UserCircleIcon },
  ],
  court_admin: [
    { title: "Staff", href: "/staff", icon: UsersIcon },
    { title: "Services", href: "/court-services", icon: ListChecksIcon },
    { title: "Hours", href: "/hours", icon: ClipboardTextIcon },
    { title: "Notifications", href: "/notifications", icon: BellIcon },
    { title: "Profile", href: "/profile", icon: UserCircleIcon },
  ],
  super_admin: [
    { title: "Courts", href: "/courts", icon: BuildingsIcon },
    { title: "Police Stations", href: "/police-stations", icon: ShieldCheckIcon },
    { title: "Lawyers", href: "/lawyers", icon: UsersIcon },
    { title: "Audit Log", href: "/audit-logs", icon: ClipboardTextIcon },
    { title: "Notifications", href: "/notifications", icon: BellIcon },
    { title: "Profile", href: "/profile", icon: UserCircleIcon },
  ],
};

const formatTimeAgo = (dateString) => {
  const diffInSeconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems = useMemo(
    () => ROLE_NAV[user?.role] || [],
    [user?.role]
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy/40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-navy text-white transition-all duration-300 ease-in-out",
          isSidebarOpen ? "w-64" : "w-20",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-white/10 px-4",
            isSidebarOpen ? "justify-between" : "justify-center"
          )}
        >
          {isSidebarOpen ? (
            <div className="flex items-center gap-2.5">
              <ScalesIcon className="size-6 text-gold" weight="duotone" />
              <div>
                <h1 className="font-heading text-lg leading-none text-white">Court</h1>
                <p className="mt-0.5 text-[10px] tracking-wide text-white/50 uppercase">
                  Legal platform
                </p>
              </div>
            </div>
          ) : (
            <ScalesIcon className="size-7 text-gold" weight="duotone" />
          )}

          <button
            type="button"
            onClick={() => setIsSidebarOpen((open) => !open)}
            className="hidden rounded p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white lg:flex"
            aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {isSidebarOpen ? (
              <CaretLeftIcon className="size-5" />
            ) : (
              <CaretRightIcon className="size-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="rounded p-1 text-white/60 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-4">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.href ||
              location.pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                to={item.href}
                title={!isSidebarOpen ? item.title : undefined}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "border-gold bg-white/10 font-medium text-white"
                    : "border-transparent text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isActive ? "bg-gold" : "bg-white/20",
                    !isSidebarOpen && "hidden"
                  )}
                />
                <item.icon
                  className={cn("shrink-0", isSidebarOpen ? "size-5" : "size-6")}
                />
                {isSidebarOpen && <span className="truncate">{item.title}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div
        className={cn(
          "transition-all duration-300 ease-in-out",
          isSidebarOpen ? "lg:pl-64" : "lg:pl-20"
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-sm md:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <ListIcon className="size-5" />
            </Button>
            <div className="hidden text-sm text-muted-foreground sm:block">
              <span className="capitalize">{user?.role?.replaceAll("_", " ")}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger
                className="relative inline-flex size-9 items-center justify-center rounded-md border border-border bg-card hover:bg-muted"
                aria-label="Notifications"
              >
                <BellIcon className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-medium text-navy">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b px-3 py-2">
                  <p className="text-sm font-medium">Notifications</p>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-xs text-navy hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No notifications
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        className={cn(
                          "flex w-full flex-col gap-1 border-b px-3 py-3 text-left last:border-0 hover:bg-muted/50",
                          !notification.is_read && "border-l-2 border-l-gold bg-accent/40"
                        )}
                        onClick={() => {
                          if (!notification.is_read) markAsRead(notification.id);
                        }}
                      >
                        <span className="text-sm">{notification.message}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatTimeAgo(notification.createdAt)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
                <div className="border-t p-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
                    onClick={() => navigate("/notifications")}
                  >
                    View all notifications
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger
                className="inline-flex items-center justify-center rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-gold"
                aria-label="User menu"
              >
                <Avatar size="sm" className="border border-border">
                  <AvatarFallback className="bg-navy text-[10px] text-white">
                    {getInitials(user?.full_name)}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-foreground">
                        {user?.full_name}
                      </span>
                      <span className="text-xs">{user?.email}</span>
                      <span className="text-xs capitalize">
                        {user?.role?.replaceAll("_", " ")}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <UserCircleIcon className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <SignOutIcon className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
