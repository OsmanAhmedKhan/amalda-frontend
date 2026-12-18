"use client";

import { useState, useEffect } from "react";
import { Scale, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const isMenuOpen = openPath === pathname;
  const setIsMenuOpen = (open: boolean) => setOpenPath(open ? pathname : null);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  const getLinkStyle = (path: string) =>
    pathname === path
      ? "text-[#000000] border-b border-[#000000] pb-0.5"
      : "text-[#666666] hover:text-[#000000] transition-colors";

  const getMobileLinkStyle = (path: string) => {
    const isActive = pathname === path;
    return `px-6 sm:px-8 py-5 text-[11px] font-bold uppercase tracking-widest block transition-colors ${
      isActive
        ? "text-[#000000] border-b-2 border-[#000000] bg-[#EBEBEF]/60"
        : "text-[#666666] border-b border-[#D1D1D6]/50 hover:bg-[#EBEBEF] hover:text-[#000000]"
    }`;
  };

  return (
    <>
      <header className="bg-[#F4F4F6]/95 backdrop-blur-md border-b border-[#D1D1D6] sticky top-0 z-40 transition-colors">
        <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 py-3 sm:py-4 max-w-7xl mx-auto">
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-80 transition-opacity shrink-0"
          >
            <div className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 bg-[#000000] flex items-center justify-center shrink-0">
              <Scale className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-[#F4F4F6]" strokeWidth={2} />
            </div>
            <span className="font-bold text-sm sm:text-base md:text-lg tracking-tight text-[#000000] whitespace-nowrap">
              AMALDA LEGAL
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-[10px] font-bold uppercase tracking-widest">
            <Link href="/how-it-works" prefetch={false} className={getLinkStyle("/how-it-works")}>
              How it Works
            </Link>
            <Link href="/capabilities" prefetch={false} className={getLinkStyle("/capabilities")}>
              Capabilities
            </Link>
            <Link href="/security" prefetch={false} className={getLinkStyle("/security")}>
              Security
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-5 lg:gap-6">
            <Link
              href="/login"
              prefetch={false}
              className="text-[10px] font-bold uppercase tracking-widest text-[#666666] hover:text-[#000000] transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              prefetch={false}
              className="bg-[#000000] text-[#F4F4F6] px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#333333] transition-colors shadow-sm block"
            >
              Start for Free
            </Link>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            className="md:hidden text-[#000000] p-2 -mr-2 hover:bg-[#EBEBEF] transition-colors"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] bg-[#F4F4F6] flex flex-col h-[100dvh]">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-[#D1D1D6] bg-[#F4F4F6] shrink-0">
            <Link
              href="/"
              prefetch={false}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="h-6 w-6 sm:h-7 sm:w-7 bg-[#000000] flex items-center justify-center shrink-0">
                <Scale className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#F4F4F6]" strokeWidth={2} />
              </div>
              <span className="font-bold text-sm sm:text-base tracking-tight text-[#000000]">
                AMALDA LEGAL
              </span>
            </Link>

            <button
              type="button"
              aria-label="Close menu"
              className="text-[#000000] p-2 -mr-2 hover:bg-[#EBEBEF] transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-between overflow-y-auto bg-[#F4F4F6]">
            <nav className="flex flex-col pt-2">
              <Link
                href="/how-it-works"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={getMobileLinkStyle("/how-it-works")}
              >
                How it Works
              </Link>
              <Link
                href="/capabilities"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={getMobileLinkStyle("/capabilities")}
              >
                Capabilities
              </Link>
              <Link
                href="/security"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={getMobileLinkStyle("/security")}
              >
                Security
              </Link>
            </nav>

            <div className="flex flex-col px-6 sm:px-8 pt-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] gap-3 mt-auto bg-[#F4F4F6]">
              <Link
                href="/login"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className="w-full border border-[#D1D1D6] text-[#000000] bg-[#FFFFFF] px-6 py-3.5 text-[10px] font-bold uppercase tracking-widest text-center hover:border-[#000000] transition-colors shadow-sm block"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className="w-full bg-[#000000] text-[#F4F4F6] px-6 py-3.5 text-[10px] font-bold uppercase tracking-widest text-center hover:bg-[#333333] transition-colors shadow-sm block"
              >
                Start for Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
