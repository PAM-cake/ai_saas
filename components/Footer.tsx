/**
 * Footer Component
 * Quiet, small-print footer with secondary navigation
 */

import Link from "next/link";

const links = [
  { label: "Companions", href: "/companions" },
  { label: "My Journey", href: "/my-journey" },
  { label: "Pricing", href: "/subscription" },
];

const Footer = () => {
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-4 px-6 py-6 text-[12px] text-ink-secondary max-sm:flex-col max-sm:items-start max-sm:px-4">
        <p>© {new Date().getFullYear()} PAM. Learn anything, out loud.</p>
        <nav className="flex gap-5">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className="hover:text-ink transition-colors">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
