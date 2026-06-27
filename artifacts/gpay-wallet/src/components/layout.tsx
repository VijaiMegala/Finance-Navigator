import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Home,
  Wallet,
  SendHorizontal,
  ReceiptText,
  ActivitySquare,
  Users,
  Menu,
  BotMessageSquare,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { FloatingAgent } from "@/components/floating-agent";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home, tool: "nav-dashboard" },
  { href: "/accounts", label: "Accounts", icon: Wallet, tool: "nav-accounts" },
  { href: "/transfer", label: "Transfer", icon: SendHorizontal, tool: "nav-transfer" },
  { href: "/bills", label: "Bills", icon: ReceiptText, tool: "nav-bills" },
  { href: "/activity", label: "Activity", icon: ActivitySquare, tool: "nav-activity" },
  { href: "/contacts", label: "Contacts", icon: Users, tool: "nav-contacts" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [agentOpen, setAgentOpen] = useState(false);

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <div className="flex flex-col gap-2">
      {navItems.map((item) => {
        const isActive =
          location === item.href ||
          (item.href !== "/" && location.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href}>
            <div
              onClick={onClick}
              data-tool={item.tool}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full flex bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card h-screen sticky top-0">
        <div className="h-16 flex items-center px-6 border-b">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                P
              </div>
              <span className="text-xl font-bold tracking-tight">PayFlow</span>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-4 overflow-y-auto">
          <NavLinks />
        </nav>
        {/* Assistant toggle in sidebar footer */}
        <div className="p-4 border-t">
          <button
            onClick={() => setAgentOpen((o) => !o)}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <BotMessageSquare className="h-5 w-5" />
            <span>AI Assistant</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b bg-card flex items-center justify-between px-4 sticky top-0 z-10">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                P
              </div>
              <span className="text-xl font-bold tracking-tight">PayFlow</span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAgentOpen((o) => !o)}
              aria-label="Toggle AI Assistant"
            >
              <BotMessageSquare className="h-5 w-5" />
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] sm:w-[320px]">
                <div className="py-6">
                  <h2 className="text-lg font-semibold mb-4 px-3">Menu</h2>
                  <NavLinks />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Content Area — full width now, agent floats on top */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </div>
      </main>

      {/* Floating agent window — renders above everything, doesn't affect layout */}
      <FloatingAgent open={agentOpen} onClose={() => setAgentOpen(false)} />
    </div>
  );
}
