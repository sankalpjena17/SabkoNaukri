"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { NotificationsBell } from "@/components/NotificationsBell";
import { MoonIcon, SunIcon, User as UserIcon, LogOut as LogOutIcon, Settings as SettingsIcon, LayoutDashboard as LayoutDashboardIcon } from "lucide-react";
import { Role } from "@/types";

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 max-w-7xl mx-auto justify-between w-full">
        <Link href="/" className="font-bold text-2xl bg-gradient-to-r from-orange-500 to-emerald-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
          SabkoNaukri
        </Link>
        
        <div className="hidden md:flex items-center space-x-6 mx-6">
          <Link href="/jobs" className="text-sm font-medium transition-colors hover:text-primary">
            Jobs
          </Link>
          <Link href="/companies" className="text-sm font-medium transition-colors hover:text-primary">
            Companies
          </Link>
          {isAuthenticated && user?.role === Role.RECRUITER ? (
            <Link href="/recruiter" className="text-sm font-medium transition-colors hover:text-primary">
              Recruiter
            </Link>
          ) : null}
          <Link
            href={isAuthenticated ? "/applications" : "/login?next=%2Fapplications"}
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            Applications
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full"
          >
            <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <NotificationsBell />
              <div className="relative group">
                <button className="flex items-center space-x-2 p-1.5 rounded-full hover:bg-muted transition-colors border border-border/40">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-orange-500 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {user?.fullName?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium pr-1">{user?.fullName?.split(" ")[0]}</span>
                </button>
                
                <div className="absolute right-0 mt-2 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right translate-y-2 group-hover:translate-y-0 z-50">
                  <div className="bg-background border rounded-xl shadow-2xl overflow-hidden backdrop-blur-sm bg-background/95">
                    <div className="px-4 py-3 border-b border-border/50 bg-muted/30">
                      <p className="text-sm font-semibold truncate">{user?.fullName}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      <span className="mt-1.5 inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 rounded-full">
                        {user?.role}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <Link href="/profile" className="flex items-center space-x-2 px-2.5 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                        <UserIcon className="h-4 w-4 text-muted-foreground" />
                        <span>View Profile</span>
                      </Link>
                      <Link href="/dashboard" className="flex items-center space-x-2 px-2.5 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                        <LayoutDashboardIcon className="h-4 w-4 text-muted-foreground" />
                        <span>Dashboard</span>
                      </Link>
                      {user?.role === Role.RECRUITER ? (
                        <Link href="/recruiter" className="flex items-center space-x-2 px-2.5 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                          <LayoutDashboardIcon className="h-4 w-4 text-muted-foreground" />
                          <span>Recruiter Console</span>
                        </Link>
                      ) : null}
                      <Link href="/settings" className="flex items-center space-x-2 px-2.5 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                        <SettingsIcon className="h-4 w-4 text-muted-foreground" />
                        <span>Settings</span>
                      </Link>
                    </div>
                    <div className="p-1.5 border-t border-border/50 bg-muted/5">
                      <button 
                        onClick={logout}
                        className="w-full flex items-center space-x-2 px-2.5 py-2 text-sm rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                      >
                        <LogOutIcon className="h-4 w-4" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/login">
                <Button variant="ghost" className="rounded-full">Login</Button>
              </Link>
              <Link href="/register">
                <Button className="rounded-full bg-gradient-to-r from-orange-500 to-emerald-600 hover:opacity-90 transition-opacity">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
