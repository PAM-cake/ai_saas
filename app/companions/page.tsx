/**
 * Companions Library Page Component
 * Displays a grid of user's learning companions with search and filter functionality
 * Handles companion filtering based on subject and topic search
 */

import CompanionCard from "@/components/CompanionCard";
import Searchinput from "@/components/Searchinput";
import SubjectFilter from "@/components/SubjectFilter";
import { getUserCompanions } from "@/lib/actions/companion.actions";
import { getSubjectColor } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { Plus, SearchX } from "lucide-react";
import { redirect } from "next/navigation";
import { SearchParams } from "@/types";

/**
 * Companions Library component that displays and filters user's companions
 * @param searchParams - URL search parameters for filtering companions
 * @returns The companions library page with search and filter functionality
 */
const CompanionsLibrary = async ({searchParams}: SearchParams) => {
  // Get current authenticated user
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  try {
    // Extract filter parameters from URL
    const filters = await searchParams;
    const subject = String(filters.subject ?? "").trim();
    const topic = String(filters.topic ?? "").trim();
    
    // Fetch user's companions from the database
    const companions = await getUserCompanions(user.id);
    
    // Filter companions based on search parameters
    const filteredCompanions = companions.filter(companion => {
      const matchesSubject = !subject || companion.subject.toLowerCase().includes(subject.toLowerCase());
      const matchesTopic = !topic || 
        companion.topic.toLowerCase().includes(topic.toLowerCase()) || 
        companion.name.toLowerCase().includes(topic.toLowerCase());
      return matchesSubject && matchesTopic;
    });

    return (
      <main>
        {/* Header section with title and search filters */}
        <section className="flex items-end justify-between gap-6 max-md:flex-col max-md:items-start fade-up">
            <div className="flex flex-col gap-2">
              <p className="eyebrow">Library</p>
              <h1>My companions</h1>
              <p className="lead">
                {companions.length} {companions.length === 1 ? "companion" : "companions"}
              </p>
            </div>
            <div className="flex items-center gap-3 max-sm:w-full max-sm:flex-col max-sm:items-stretch">
              <Searchinput/>      {/* Search input for topic/name */}
              <SubjectFilter/>    {/* Filter dropdown for subjects */}
              <Link href="/companions/new" className="btn-pill btn-pill-sm !py-[9px] !text-[15px]">
                <Plus className="size-4" strokeWidth={2.25} />
                New
              </Link>
            </div>
        </section>

        {/* Grid of companion cards */}
        {filteredCompanions && filteredCompanions.length > 0 ? (
          <section className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1 fade-up fade-up-delay-1">
            {/* Map through filtered companions and render cards */}
            {filteredCompanions.map((companion) => (
              <CompanionCard 
                key={companion.id} 
                {...companion}
                color={getSubjectColor(companion.subject)}  // Get subject-specific color
              />
            ))}
          </section>
        ) : (
          // Show empty state with create button
          <section className="card flex flex-col items-center gap-4 px-6 py-16 text-center fade-up fade-up-delay-1">
            <span className="flex size-14 items-center justify-center rounded-full bg-canvas">
              <SearchX className="size-6 text-ink-tertiary" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-[24px]">
                {companions.length > 0 ? "No matches" : "No companions yet"}
              </h2>
              <p className="text-ink-secondary">
                {companions.length > 0 ? "Try a different search or subject." : "Build your first companion to start learning."}
              </p>
            </div>
            <Link href="/companions/new" className="btn-pill btn-pill-sm">
              Build a companion
            </Link>
          </section>
        )}
      </main>
    );
  } catch (error) {
    // Error handling with user-friendly message
    console.error("Error in CompanionsLibrary:", error);
    return (
      <main>
        <div className="card px-6 py-16 text-center">
          <h1 className="text-[28px] mb-2">Couldn&apos;t load your companions</h1>
          <p className="text-ink-secondary">Please try again in a moment.</p>
        </div>
      </main>
    );
  }
}

export default CompanionsLibrary;