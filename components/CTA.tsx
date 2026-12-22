/**
 * CTA (Call to Action) Component
 * Dark promotional card encouraging users to create a new learning companion
 */

import Link from "next/link"
import { Plus } from "lucide-react"
import { subjects } from "@/constants"
import { cn } from "@/lib/utils"
import SubjectIcon from "@/components/SubjectIcon"

/**
 * CTA component that promotes companion creation
 * @param className - Optional extra classes for the section
 * @returns A promotional card with text, subject icons, and action button
 */
const CTA = ({ className }: { className?: string }) => {
  return (
    <section className={cn("card-dark flex flex-col items-start gap-5 p-8 max-sm:p-6", className)}>
      {/* Subject icons */}
      <div className="flex -space-x-2">
        {subjects.slice(0, 5).map((subject) => (
          <SubjectIcon key={subject} subject={subject} size={40} className="ring-4 ring-ink" />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="!text-white text-[28px]">Build a new companion.</h2>
        <p className="text-[17px] text-white/70">
          Pick a subject, a voice and a teaching style, then start learning through a natural conversation.
        </p>
      </div>
      {/* Action button */}
      <Link href="/companions/new" className="btn-pill bg-white !text-ink hover:!bg-white/90">
        <Plus className="size-4" strokeWidth={2.25} />
        New companion
      </Link>
    </section>
  )
}

export default CTA
