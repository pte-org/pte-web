"use client";

import type { ReactElement, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@pte/ui";
import { AUTH_ROUTES } from "@/features/auth/constants";
import { PublicHeader } from "./PublicHeader";
import { HomeFooter } from "./HomeFooter";
import styles from "./HomeDesign.module.css";
import { useHomeCopy } from "../useHomeCopy";

interface PublicShellProps {
  children: ReactNode;
  home?: boolean;
  /** Pin the site header while scrolling (default); a page with its own sticky bar sets this to false. */
  stickyHeader?: boolean;
}

export const PublicShell = ({ children, home = false, stickyHeader = true }: PublicShellProps): ReactElement => {
  const { HOME_TEXT } = useHomeCopy();
  const { t } = useLocale();
  return (
    <div
      // A column, so a short page (the application received) still keeps the footer at the bottom of the screen.
      className={home ? `${styles.page} flex min-h-screen flex-col` : "flex min-h-screen flex-col bg-[#f2f6fa] text-slate-900"}
    >
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-50 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-action shadow-lg focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-action"
      >
        {HOME_TEXT.skipContent}
      </a>
      <PublicHeader home={home} stickyHeader={stickyHeader} />
      <main id="main-content" className="flex-1">{children}</main>
      {home ? (
        <HomeFooter />
      ) : (
        <footer className="bg-[#081f36] text-white">
          <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-14">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1.2fr] lg:gap-12">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#081f36]"
                  aria-label={t("tenant.public.homeLabel", "PTE Prep home")}
                >
                  <Image
                    src="/logo-ppte.png"
                    alt={t("tenant.public.logoAlt", "PTE Prep logo")}
                    width={36}
                    height={36}
                    className="h-8 w-8 rounded-lg bg-white object-contain p-0.5"
                  />
                  <span className="text-base font-bold tracking-[-0.025em]">PTE Prep</span>
                </Link>
                <p className="mt-4 max-w-xs text-sm leading-7 text-slate-300">
                  A clearer operating layer for organizations preparing and running PTE exams.
                </p>
              </div>

              <nav aria-label={t("tenant.public.exploreNav", "Explore PTE Prep")}>
                <p className="text-xs font-semibold text-[#98d6ff]">Explore</p>
                <div className="mt-4 flex flex-col items-start gap-3 text-sm text-slate-300">
                  <Link href="/#value" className="hover:text-white hover:underline">
                    Why PTE Prep
                  </Link>
                  <Link href="/#workflow" className="hover:text-white hover:underline">
                    How it works
                  </Link>
                  <Link href="/#plans" className="hover:text-white hover:underline">
                    Access plans
                  </Link>
                </div>
              </nav>

              <nav aria-label={t("tenant.public.accountNav", "Account links")}>
                <p className="text-xs font-semibold text-[#98d6ff]">Account</p>
                <div className="mt-4 flex flex-col items-start gap-3 text-sm text-slate-300">
                  <Link href={AUTH_ROUTES.login} className="hover:text-white hover:underline">
                    Sign in
                  </Link>
                  <Link href={AUTH_ROUTES.register} className="hover:text-white hover:underline">
                    Register organization
                  </Link>
                  <Link
                    href={AUTH_ROUTES.hostDashboard}
                    className="hover:text-white hover:underline"
                  >
                    Dashboard
                  </Link>
                </div>
              </nav>

              <div>
                <p className="text-xs font-semibold text-[#98d6ff]">A good first step</p>
                <p className="mt-4 max-w-xs text-sm leading-7 text-slate-300">
                  Apply, get approved, then choose a plan that matches your next exam cycle.
                </p>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <span>&copy; 2026 PTE Prep</span>
              <span>Practice today. Higher tomorrow.</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
