/**
 * Companion Card Component
 * Displays a single learning companion with its details and actions
 * Handles companion deletion and navigation to learning session
 */

import Link from "next/link";
import { Clock } from "lucide-react";
import DeleteCompanionButton from "@/components/DeleteCompanionButton";
import SubjectIcon from "@/components/SubjectIcon";

/**
 * Props interface for the Companion Card component
 * @property id - Unique identifier for the companion
 * @property name - Name of the companion
 * @property topic - Learning topic
 * @property subject - Subject area
 * @property duration - Session duration in minutes
 * @property color - Background color based on subject
 */
interface CompanionCardProps {
    id: string;
    name: string;
    topic: string;
    subject: string;
    duration: number;
    color: string;
}

/**
 * Companion Card component that displays companion information and actions
 * @param props - CompanionCardProps containing companion details
 * @returns A card component displaying companion information with actions
 */
const CompanionCard = ({id, name, topic, subject, duration}: CompanionCardProps) => {
  return (
    <article className="card-interactive flex h-full flex-col gap-5 p-6">
        {/* Header with subject icon and actions */}
        <div className="flex items-start justify-between">
            <SubjectIcon subject={subject} size={52} />
            <DeleteCompanionButton id={id} name={name} />
        </div>

        {/* Companion details */}
        <div className="flex flex-1 flex-col gap-1.5">
            <span className="chip w-fit">{subject}</span>
            <h3 className="mt-1 text-[21px] leading-tight tracking-[-0.02em] break-words">{name}</h3>
            <p className="text-[15px] text-ink-secondary line-clamp-2">{topic}</p>
        </div>

        {/* Footer with duration and start button */}
        <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[14px] text-ink-secondary">
                <Clock className="size-4" strokeWidth={1.75} />
                {duration} min
            </span>
            <Link href={`/companions/${id}`} className="btn-pill btn-pill-sm">
                Start session
            </Link>
        </div>
    </article>
  )
}

export default CompanionCard
