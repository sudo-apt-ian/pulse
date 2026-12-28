import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { Bell, Sun, Moon, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export function TopNav({
  user,
  onSidebarOpen,
}: {
  user: any;
  onSidebarOpen: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const { signOut } = useAuth();
  const location = useLocation();

  const isAuthPage = location.pathname === "/login";

  return (
    <div className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-6">
      {!isAuthPage && (
        <>
          <button
            onClick={onSidebarOpen}
            aria-label="Open sidebar"
            className="rounded-lg h-11 w-11 shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors md:hidden"
          >
            <span className="sr-only">Open sidebar</span>
            <div className="w-5 h-[2px] bg-foreground rounded-full relative">
              <div className="absolute inset-0 w-full h-full bg-foreground rounded-full top-[8px]" />
              <div className="absolute inset-0 w-full h-full bg-foreground rounded-full top-[-8px]" />
            </div>
          </button>
          <div className="flex-1 max-w-2xl mx-auto hidden xl:flex items-center justify-between px-8">
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className={cn(
                  "min-h-11 items-center gap-2",
                  location.pathname === "/"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-[10px] shadow-lg shadow-black/30">
                  P
                </div>
                <span className="font-bold text-foreground">PULSE</span>
              </Link>
            </div>
            <nav className="hidden xl:flex items-center gap-6 text-sm font-medium">
              {[
                { name: "Dashboard", href: "/" },
                { name: "Transactions", href: "/transactions" },
                { name: "Budgets", href: "/budgets" },
                { name: "Analytics", href: "/analytics" },
                { name: "Savings", href: "/savings" },
                { name: "Wrapped", href: "/money-wrapped" },
              ].map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "px-3 min-h-11 flex items-center rounded-xl transition-colors",
                    location.pathname === item.href
                      ? "bg-card text-[#C4B5FD] shadow-lg shadow-black/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-surface",
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}

      <div className="flex items-center gap-3">
        {!isAuthPage && (
          <>
            <button
              onClick={toggleTheme}
              className="rounded-lg h-11 w-11 shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
              title="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <button
              className="rounded-lg h-11 w-11 shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
          </>
        )}

        <div className="hidden xl:flex items-center gap-3">
          <div className="flex flex-col items-end">
            <div className="text-xs text-muted-foreground">Account</div>
            <div className="text-sm font-medium text-foreground">
              {user?.full_name || "User"}
            </div>
          </div>
          <Avatar
            src={user?.avatar_url}
            alt={user?.full_name || "U"}
            size="md"
          />
        </div>

        <button
          onClick={signOut}
          className="hidden xl:flex items-center gap-2 rounded-lg px-3 min-h-11 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <User className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}
