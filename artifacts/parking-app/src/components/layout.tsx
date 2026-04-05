import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Map, List, LogOut } from "lucide-react";
import { getUser, logout } from "../lib/auth";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const user = getUser();

  // Redirect to login if not logged in
  useEffect(() => {
    if (!user && location !== "/login") {
      setLocation("/login");
    }
  }, [user, location, setLocation]);

  if (!user && location !== "/login") {
    return null;
  }

  const isAuthPage = location === "/login";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {!isAuthPage && (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-4">
            <Link href="/map" className="flex items-center gap-2">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Map className="size-4" />
              </div>
              <span className="font-bold tracking-tight text-lg">ParkEase</span>
            </Link>
            
            <nav className="flex items-center gap-4">
              <Link href="/my-bookings" className={`text-sm font-medium transition-colors hover:text-primary ${location === "/my-bookings" ? "text-primary" : "text-muted-foreground"}`}>
                Bookings
              </Link>
              <button 
                onClick={() => {
                  logout();
                  setLocation("/login");
                }}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </nav>
          </div>
        </header>
      )}
      
      <main className="flex-1 flex flex-col relative w-full overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex-1 flex flex-col w-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
