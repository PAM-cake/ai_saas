/**
 * Home page component
 * Displays user's companions and recent sessions
 * Shows a landing section for signed-out visitors
 */

import React from 'react'
import { ChevronRight, Mic, Plus, Sparkles, LineChart } from 'lucide-react'
import CompanionCard from '@/components/CompanionCard'
import CompanionList from '@/components/CompanionList'
import CTA from '@/components/CTA'
import SubjectIcon from '@/components/SubjectIcon'
import { getUserCompanions, getRecentSessions } from '@/lib/actions/companion.actions'
import { getSubjectColor } from '@/lib/utils'
import { subjects } from '@/constants'
import { currentUser } from '@clerk/nextjs/server'
import Link from 'next/link'

/**
 * Static preview of a voice session, used as the landing page "product shot"
 */
const SessionPreview = () => (
  <div className="card w-full max-w-[880px] overflow-hidden p-0 text-left">
    <div className="grid grid-cols-[1.1fr_1fr] max-md:grid-cols-1">
      {/* Companion side */}
      <div className="flex flex-col items-center justify-center gap-5 bg-[#fbfbfd] px-8 py-12">
        <div className="flex size-36 items-center justify-center rounded-full" style={{ backgroundColor: getSubjectColor("science") }}>
          <div className="flex h-12 items-center gap-1.5" aria-hidden>
            {[0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-ink"
                style={{ height: `${h * 100}%`, animation: `wave 1.2s ease-in-out ${i * 0.12}s infinite` }}
              />
            ))}
          </div>
        </div>
        <div className="text-center">
          <p className="text-[19px] font-semibold">Aero the Flight Tutor</p>
          <p className="text-[14px] text-ink-secondary">Science · Airfoils and lift</p>
        </div>
        <div className="control-bar">
          <span className="mic-btn"><Mic className="size-5" strokeWidth={1.75} /></span>
          <span className="btn-pill btn-pill-sm !bg-[#e30000] pointer-events-none">End session</span>
        </div>
      </div>
      {/* Transcript side */}
      <div className="flex flex-col justify-end gap-2.5 px-6 py-8">
        <p className="bubble-assistant">Let&apos;s start with lift. Why do you think a wing&apos;s top surface is curved?</p>
        <p className="bubble-user">So the air on top moves faster?</p>
        <p className="bubble-assistant">Exactly. Faster air means lower pressure above the wing, so it gets pushed up. Want to see how angle of attack changes that?</p>
        <p className="bubble-user">Yes, let&apos;s do that.</p>
      </div>
    </div>
  </div>
)

/**
 * Landing section shown to visitors who are not signed in
 */
const Landing = () => (
  <main className="items-center gap-24 text-center max-sm:gap-16">
    {/* Hero */}
    <section className="flex flex-col items-center gap-6 pt-8 max-sm:pt-2">
      <p className="eyebrow fade-up">Real-time AI teaching</p>
      <h1 className="display max-w-[820px] fade-up fade-up-delay-1">
        Learn anything.<br />Out loud.
      </h1>
      <p className="lead max-w-[600px] fade-up fade-up-delay-2">
        Build your own AI tutor for any topic, choose its voice and teaching style,
        and learn through a conversation that feels natural.
      </p>
      <div className="flex items-center gap-6 pt-2 fade-up fade-up-delay-3 max-sm:flex-col max-sm:gap-4">
        <Link href="/sign-up" className="btn-pill">
          Get started free
        </Link>
        <Link href="/sign-in" className="link-chevron text-[17px]">
          Sign in <ChevronRight className="size-4" />
        </Link>
      </div>
    </section>

    <div className="w-full flex justify-center fade-up fade-up-delay-3">
      <SessionPreview />
    </div>

    {/* Subjects */}
    <section className="flex flex-col items-center gap-10">
      <div className="flex flex-col gap-3">
        <h2 className="text-[clamp(2rem,4vw,3rem)] tracking-[-0.03em]">Every subject. One conversation.</h2>
        <p className="lead">From derivatives to world history, your companion adapts to you.</p>
      </div>
      <div className="grid w-full grid-cols-6 gap-4 max-md:grid-cols-3 max-sm:grid-cols-2">
        {subjects.map((subject) => (
          <div key={subject} className="card flex flex-col items-center gap-3 px-4 py-6">
            <SubjectIcon subject={subject} size={56} />
            <span className="text-[15px] font-medium capitalize">{subject}</span>
          </div>
        ))}
      </div>
    </section>

    {/* How it works */}
    <section className="flex w-full flex-col items-center gap-10">
      <h2 className="text-[clamp(2rem,4vw,3rem)] tracking-[-0.03em]">How it works.</h2>
      <div className="grid w-full grid-cols-3 gap-4 text-left max-md:grid-cols-1">
        {[
          { icon: Sparkles, title: "Build a companion", text: "Choose a subject, a topic, a voice and a formal or casual style." },
          { icon: Mic, title: "Start talking", text: "Your companion teaches step by step and checks that you are following along." },
          { icon: LineChart, title: "Track your journey", text: "See every lesson you complete and jump back in any time." },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title} className="card flex flex-col gap-3 p-7">
            <span className="flex size-11 items-center justify-center rounded-full bg-canvas">
              <Icon className="size-5 text-brand" strokeWidth={1.75} />
            </span>
            <h3 className="text-[21px] tracking-[-0.02em]">{title}</h3>
            <p className="text-[15px] text-ink-secondary">{text}</p>
          </article>
        ))}
      </div>
    </section>

    {/* Closing call to action */}
    <section className="card-dark flex w-full flex-col items-center gap-5 px-8 py-16">
      <h2 className="!text-white text-[clamp(2rem,4vw,3rem)] tracking-[-0.03em]">Your first lesson is a minute away.</h2>
      <p className="text-[19px] text-white/70">Free to start. No card needed.</p>
      <Link href="/sign-up" className="btn-pill">Get started free</Link>
    </section>
  </main>
)

/**
 * Home page component that displays user's learning companions and recent sessions
 * Shows different content based on whether user has companions or sessions
 * @returns The home page layout with companions and sessions
 */
const Page = async () => {
  // Get current authenticated user
  const user = await currentUser();
  if (!user) return <Landing />;

  // Fetch user's companions and recent sessions
  const [companions, recentSessionsCompanions] = await Promise.all([
    getUserCompanions(user.id).catch((error) => {
      console.error("Failed to load companions", error);
      return [];
    }),
    getRecentSessions(10).catch((error) => {
      console.error("Failed to load recent sessions", error);
      return [];
    }),
  ]);

  // Check if user has any companions or recent sessions
  const hasCompanions = companions.length > 0;
  const hasRecentSessions = recentSessionsCompanions.length > 0;

  return (
    <main>
      {/* Greeting */}
      <section className="flex items-end justify-between gap-6 max-sm:flex-col max-sm:items-start fade-up">
        <div className="flex flex-col gap-2">
          <p className="eyebrow">Home</p>
          <h1>Welcome back{user.firstName ? `, ${user.firstName}` : ""}.</h1>
          <p className="lead">
            {hasRecentSessions ? "Pick up where you left off." : "Ready when you are."}
          </p>
        </div>
        <Link href="/companions/new" className="btn-pill">
          <Plus className="size-4" strokeWidth={2.25} />
          New companion
        </Link>
      </section>

      {/* Show welcome message and CTA for new users */}
      {!hasCompanions && !hasRecentSessions ? (
        <CTA className="w-full max-w-[560px] fade-up fade-up-delay-1" />
      ) : (
        <>
          {/* Display user's companions (up to 3) */}
          {hasCompanions && (
            <section className="flex flex-col gap-4 fade-up fade-up-delay-1">
              <div className="section-title">
                <h2 className="text-[24px]">Your companions</h2>
                <Link href="/companions" className="link-chevron text-[15px]">
                  See all <ChevronRight className="size-4" />
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
                {companions.slice(0, 3).map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    {...companion}
                    color={getSubjectColor(companion.subject)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Recent sessions next to the call to action */}
          <section className="grid grid-cols-[1.6fr_1fr] items-start gap-4 max-lg:grid-cols-1 fade-up fade-up-delay-2">
            <CompanionList
              title="Recent sessions"
              companions={recentSessionsCompanions}
              emptyText="Your completed sessions will show up here."
            />
            <CTA className="lg:mt-[52px]" />
          </section>
        </>
      )}
    </main>
  )
}

export default Page
