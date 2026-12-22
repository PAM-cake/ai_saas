/**
 * Sign-in page component
 * Uses Clerk's SignIn component for authentication
 * Provides custom styling and navigation options
 */

import { SignIn } from '@clerk/nextjs';

/**
 * Sign-in page that renders Clerk's authentication component
 * Handles redirects after successful sign-in
 * @returns The sign-in page with authentication form
 */
export default function Page() {
    return (
        <main className='items-center gap-8 pt-14'>
            <h1 className='text-center fade-up'>Welcome back.</h1>
            <div className='fade-up fade-up-delay-1'>
                <SignIn
                    // Link to sign-up page for new users
                    signUpUrl="/sign-up"
                />
            </div>
        </main>
    );
}