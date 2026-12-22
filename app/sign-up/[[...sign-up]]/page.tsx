/**
 * Sign-up page component
 * Uses Clerk's SignUp component for user registration
 * Provides custom styling and navigation options
 */

import { SignUp } from '@clerk/nextjs';

/**
 * Sign-up page that renders Clerk's registration component
 * Handles redirects after successful sign-up
 * @returns The sign-up page with registration form
 */
export default function Page() {
    return (
        <main className='items-center gap-8 pt-14'>
            <h1 className='text-center fade-up'>Start learning out loud.</h1>
            <div className='fade-up fade-up-delay-1'>
                <SignUp
                    // Link to sign-in page for existing users
                    signInUrl="/sign-in"
                />
            </div>
        </main>
    );
} 