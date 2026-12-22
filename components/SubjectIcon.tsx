/**
 * Subject Icon Component
 * Rounded, tinted tile with the subject's icon (like an app icon)
 */

import Image from "next/image";
import { cn, getSubjectColor } from "@/lib/utils";

interface SubjectIconProps {
  subject: string;
  size?: number;        // Tile size in px
  className?: string;
}

const SubjectIcon = ({ subject, size = 48, className }: SubjectIconProps) => {
  const iconSize = Math.round(size * 0.46);
  return (
    <div
      className={cn("tile-icon", className)}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.29),
        backgroundColor: getSubjectColor(subject),
      }}
    >
      <Image src={`/icons/${subject.toLowerCase()}.svg`} alt="" width={iconSize} height={iconSize} />
    </div>
  );
};

export default SubjectIcon;
