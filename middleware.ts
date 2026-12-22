/**
 * Next.js middleware configuration
 * Handles authentication and route protection using Clerk
 * Defines public and protected routes
 */

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Define routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  "/",                    // Home page (shows a landing page when signed out)
  "/sign-in(.*)",        // Sign-in page and related routes
  "/sign-up(.*)",        // Sign-up page and related routes
  "/subscription",       // Pricing page
  "/api/webhook(.*)",    // Webhook endpoints
]);

// Every route that is not public requires a signed-in user
export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

// Configure middleware matcher patterns
export const config = {
  matcher: [
    // Skip Next.js internals and static files
    // Excludes common file extensions and Next.js system files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run middleware for API routes
    "/(api|trpc)(.*)",
  ],
};
