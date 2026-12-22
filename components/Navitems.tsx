/**
 * Nav Items Component
 * Navigation menu items with active state highlighting
 * Displays links to main sections of the application
 */

"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

/**
 * Navigation items configuration
 * Defines the main navigation links and their destinations
 */
const navItems = [
    {label: 'Home', href:"/"},
    {label: "Companions", href:"/companions"},
    {label: "My Journey", href:"/my-journey"},
    {label: "Pricing", href:"/subscription"},
]

/**
 * Nav Items component that renders the main navigation menu
 * Highlights the active link based on current path
 * @param className - Optional extra classes for the nav element
 * @returns A navigation menu with links to main sections
 */
const Navitems = ({ className }: { className?: string }) => {
    const pathname = usePathname()

  return (
    <nav className={cn("flex items-center gap-7 max-sm:gap-6", className)}>
        {/* Map through navigation items to create links */}
        {navItems.map(({label, href}) => {
            const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
                <Link
                    href={href}
                    key={label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn("nav-link", isActive && "nav-link-active")}>
                    {label}
                </Link>
            )
        })}
    </nav>
  )
}

export default Navitems
