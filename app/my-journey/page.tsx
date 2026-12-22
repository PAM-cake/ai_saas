/**
 * My Journey page component
 * Displays user profile, learning statistics, and learning history
 * Shows recent sessions and created companions
 */

import CompanionList from "@/components/CompanionList"
import { getUserCompanions, getUserSessionCount, getUserSessions } from "@/lib/actions/companion.actions"
import { currentUser } from "@clerk/nextjs/server"
import Image from "next/image"
import { CircleCheck, GraduationCap } from "lucide-react"
import { redirect } from "next/navigation"

/**
 * Profile page that displays user's learning journey
 * Shows user profile, statistics, and learning history
 * Requires authentication
 * @returns The profile page with user information and learning data
 */
const ProfilePage = async () => {
  // Get current authenticated user
  const user = await currentUser()
  if(!user) redirect('/sign-in')

  // Fetch user's companions and session history
  const [companions, sessionsHistory, sessionCount] = await Promise.all([
    getUserCompanions(user.id),
    getUserSessions(user.id),
    getUserSessionCount(user.id),
  ])

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "Learner"
  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress

  return (
    <main>
      {/* Profile header */}
      <section className="flex items-center gap-5 fade-up max-sm:flex-col max-sm:items-start">
        <Image
          src={user.imageUrl}
          alt={fullName}
          width={88}
          height={88}
          className="rounded-full"
        />
        <div className="flex flex-col gap-1">
          <p className="eyebrow">My Journey</p>
          <h1>{fullName}</h1>
          {email && (
            <p className="text-[15px] text-ink-secondary">
              {email}
            </p>
          )}
        </div>
      </section>

      {/* Learning statistics */}
      <section className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 fade-up fade-up-delay-1">
        {[
          { icon: CircleCheck, value: sessionCount, label: "Lessons completed" },
          { icon: GraduationCap, value: companions.length, label: "Companions created" },
        ].map(({ icon: Icon, value, label }) => (
          <div key={label} className="card flex flex-col gap-3 p-7">
            <Icon className="size-6 text-brand" strokeWidth={1.75} />
            <p className="text-[56px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{value}</p>
            <p className="text-[15px] text-ink-secondary">{label}</p>
          </div>
        ))}
      </section>

      {/* Learning history */}
      <div className="fade-up fade-up-delay-2">
        <CompanionList
          title="Recent sessions"
          companions={sessionsHistory}
          emptyText="Finish a voice session and it will show up here."
        />
      </div>
      <div className="fade-up fade-up-delay-3">
        <CompanionList
          title={`My companions (${companions.length})`}
          companions={companions}
          emptyText="You haven't built any companions yet."
        />
      </div>
    </main>
  )
}

export default ProfilePage
