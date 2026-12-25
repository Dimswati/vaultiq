
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccount, useDisconnect } from "wagmi";
import {
  LayoutDashboard,
  ArrowLeftRight,
  History,
  ShieldCheck,
  Settings,
  CircleHelp,
  LogOut,
  Bell,
  ArrowUpRight,
  Coins,
  Menu,
  X,
} from "lucide-react";

import type { ReactNode } from "react";

const BSC_CHAIN_ID = 56;

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Borrow funds", href: "/dashboard/borrow", icon: ArrowUpRight },
  { label: "Loan details", href: "/dashboard/loans", icon: Coins },
  { label: "Repayments", href: "/dashboard/repayments", icon: ArrowLeftRight },
  { label: "Activity", href: "/dashboard/activity", icon: History },
];

const accountNavigation = [
  { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Help & support", href: "/dashboard/help", icon: CircleHelp },
];

function shortenAddress(address?: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    address,
    chainId,
    status,
    isConnecting,
    isReconnecting,
  } = useAccount();

  const { disconnect } = useDisconnect();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isCorrectNetwork = chainId === BSC_CHAIN_ID;
  const isAuthorized = status === "connected" && isCorrectNetwork;

  const isCheckingWallet =
    status === "connecting" ||
    isConnecting ||
    isReconnecting;

  // Protect every dashboard route.
  useEffect(() => {
    if (isCheckingWallet || isLoggingOut) return;

    if (status === "disconnected") {
      router.replace("/connect");
      return;
    }

    if (status === "connected" && !isCorrectNetwork) {
      router.replace("/connect");
    }
  }, [
    status,
    isCorrectNetwork,
    isCheckingWallet,
    isLoggingOut,
    router,
  ]);

  // Close mobile navigation when changing pages.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile navigation with Escape.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Disconnect wallet and redirect.
  const handleLogout = () => {
    setIsLoggingOut(true);

    if (address) {
      localStorage.removeItem(
        `vaultiq-loan-session:${address.toLowerCase()}`
      );
    }

    disconnect();
    router.replace("/connect");
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const currentPage = [...navigation, ...accountNavigation].find((item) =>
    isActive(item.href)
  );

  const renderNavigation = (mobile = false) => (
    <>
      <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[1.8px] text-slate-600">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => mobile && setMobileMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                active
                  ? "bg-cyan-400/[0.08] text-cyan-300"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Icon size={17} />
              {item.label}

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <p className="mb-4 mt-10 px-3 text-[10px] font-semibold uppercase tracking-[1.8px] text-slate-600">
        Account
      </p>

      <nav className="space-y-1">
        {accountNavigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => mobile && setMobileMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                active
                  ? "bg-cyan-400/[0.08] text-cyan-300"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Icon size={17} />
              {item.label}

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400" />
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );

  const sidebarContent = (mobile = false) => (
    <>
      <div className="mb-11 flex items-center justify-between px-2">
        <Link
          href="/"
          onClick={() => mobile && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-lg font-black text-[#07100d]">
            V
          </div>

          <span className="text-xl font-bold tracking-tight">
            Vault<span className="text-cyan-400">iq</span>
          </span>
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {renderNavigation(mobile)}

      <div className="mt-auto rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck size={16} className="text-cyan-400" />
          <span className="text-xs font-semibold">Wallet protection</span>
        </div>

        <p className="text-[11px] leading-5 text-slate-400">
          Vaultiq uses read-only wallet access to display your public BEP-20
          USDT balance on BNB Smart Chain.
        </p>

        <div className="mt-3 flex items-center gap-2 text-[10px] text-cyan-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          Read-only connection
        </div>
      </div>
    </>
  );

  // Do not render protected content until the wallet is verified.
  if (!isAuthorized || isLoggingOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070809] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />

          <p className="text-sm text-slate-400">
            {isLoggingOut
              ? "Disconnecting wallet..."
              : "Verifying wallet connection..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070809] text-white">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-white/[0.06] bg-[#101113] px-5 py-6 lg:flex">
          {sidebarContent()}
        </aside>

        {/* Mobile overlay */}
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
            mobileMenuOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        />

        {/* Mobile slide-in sidebar */}
        <aside
          id="mobile-dashboard-menu"
          aria-label="Mobile dashboard navigation"
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/[0.06] bg-[#101113] px-5 py-6 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent(true)}
        </aside>

        {/* Main area */}
        <div className="min-w-0 flex-1">
          {/* Shared header */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#070809]/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-controls="mobile-dashboard-menu"
                aria-expanded={mobileMenuOpen}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-slate-300 transition hover:border-cyan-400/30 hover:bg-white/[0.04] hover:text-cyan-300 lg:hidden"
              >
                <Menu size={19} />
              </button>

              {/* Mobile brand */}
              <Link href="/" className="lg:hidden">
                <span className="text-lg font-bold tracking-tight">
                  Vault<span className="text-cyan-400">iq</span>
                </span>
              </Link>

              {/* Desktop breadcrumb */}
              <div className="hidden lg:block">
                <p className="text-[11px] text-slate-400">
                  Workspace / {currentPage?.label ?? "Dashboard"}
                </p>

                <h1 className="mt-0.5 text-sm font-semibold">
                  {currentPage?.label ?? "Dashboard"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              {/* Network status */}
              <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

                <span className="text-[10px] font-medium text-slate-300">
                  BNB Smart Chain
                </span>
              </div>

              {/* Notifications */}
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] text-slate-400 transition hover:text-white"
              >
                <Bell size={17} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />
              </button>

              {/* Wallet and logout */}
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Disconnect wallet and log out"
                className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[11px] text-slate-300 transition hover:border-cyan-400/40"
              >
                <span className="h-2 w-2 rounded-full bg-cyan-400" />

                <span className="hidden sm:inline">
                  {shortenAddress(address)}
                </span>

                <LogOut size={14} className="text-slate-400" />
              </button>
            </div>
          </header>

          {/* Individual dashboard page */}
          {children}
        </div>
      </div>
    </div>
  );
}
