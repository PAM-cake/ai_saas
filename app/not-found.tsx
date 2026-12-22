/**
 * 404 page
 */

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="items-center gap-5 pt-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display !text-[clamp(2.5rem,6vw,4rem)]">This page took a wrong turn.</h1>
      <p className="lead">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className="link-chevron text-[17px]">
        Go home <ChevronRight className="size-4" />
      </Link>
    </main>
  );
}
