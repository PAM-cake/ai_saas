/**
 * Companion List Component
 * Displays learning companions as a grouped, inset list
 * Shows subject icons, names, topics, and durations
 */

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Companion } from "@/types";
import SubjectIcon from "@/components/SubjectIcon";

/**
 * Props interface for the Companion List component
 * @property title - Title of the companion list
 * @property companions - Array of companion objects to display
 * @property classNames - Optional additional CSS classes
 * @property emptyText - Message shown when the list is empty
 */
interface CompanionListProps {
  title: string;
  companions?: Companion[];
  classNames?: string;
  emptyText?: string;
}

/**
 * Companion List component that displays companions as list rows
 * @param props - CompanionListProps containing title, companions, and optional classes
 * @returns A grouped list displaying companion information
 */
const CompanionList = ({ title, companions, classNames, emptyText = "Nothing here yet." }: CompanionListProps) => {
  const items = companions?.filter(Boolean) ?? [];

  return (
    <section className={cn("flex flex-col gap-4", classNames)}>
      {/* List title */}
      <h2 className="text-[24px]">{title}</h2>

      {items.length === 0 ? (
        <div className="card px-6 py-10 text-center text-ink-secondary">{emptyText}</div>
      ) : (
        <div className="grouped-list">
          {items.map(({ id, subject, name, topic, duration }) => (
            <Link key={id} href={`/companions/${id}`} className="grouped-row">
              <SubjectIcon subject={subject} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-medium">{name}</p>
                <p className="truncate text-[14px] text-ink-secondary">{topic}</p>
              </div>
              <span className="chip max-md:hidden">{subject}</span>
              <span className="whitespace-nowrap text-[14px] text-ink-secondary">{duration} min</span>
              <ChevronRight className="size-4 shrink-0 text-ink-tertiary" />
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default CompanionList
