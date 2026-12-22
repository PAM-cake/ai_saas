/**
 * Navbar Component
 * Translucent, sticky navigation bar with authentication controls
 * Displays logo, navigation items, and sign-in/user button
 */

import Link from "next/link";
import { SignInButton, SignUpButton, UserButton, SignedIn, SignedOut } from "@clerk/nextjs";
import Navitems from "./Navitems";

/**
 * Navbar component that provides main navigation and authentication controls
 * @returns A navigation bar with logo, nav items, and auth controls
 */
const Navbar = () => {
  return (
    <header className="nav-glass">
      <div className="mx-auto flex h-12 w-full max-w-[1080px] items-center justify-between gap-6 px-6 max-sm:px-4">
        {/* Logo/Home link */}
        <Link href="/" className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.02em] text-ink">
          <span className="flex size-6 items-center justify-center rounded-[7px] bg-ink">
            <span className="flex items-end gap-[2px]">
              <span className="h-[6px] w-[2px] rounded-full bg-white" />
              <span className="h-[11px] w-[2px] rounded-full bg-white" />
              <span className="h-[8px] w-[2px] rounded-full bg-white" />
            </span>
          </span>
          PAM
        </Link>

        {/* Navigation menu items (desktop) */}
        <Navitems className="max-sm:hidden" />

        {/* Auth controls */}
        <div className="flex items-center gap-3">
          <SignedIn>
            <UserButton appearance={{ elements: { avatarBox: { width: 28, height: 28 } } }} />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="nav-link cursor-pointer">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="btn-pill btn-pill-sm !py-[5px] !text-[13px]">
                Get started
              </button>
            </SignUpButton>
          </SignedOut>
        </div>
      </div>

      {/* Navigation menu items (phones), scrollable row */}
      <Navitems className="sm:hidden overflow-x-auto no-scrollbar px-4 pb-2.5" />
    </header>
  );
};

export default Navbar;
