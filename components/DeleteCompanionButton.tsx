/**
 * Delete Companion Button Component
 * Asks for confirmation, deletes the companion and refreshes or redirects
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCompanion } from "@/lib/actions/companion.actions";
import { cn } from "@/lib/utils";

interface DeleteCompanionButtonProps {
  id: string;
  name: string;
  redirectTo?: string;   // Where to go after deleting (defaults to refreshing the current page)
  className?: string;
}

const DeleteCompanionButton = ({ id, name, redirectTo, className }: DeleteCompanionButtonProps) => {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;

    setIsDeleting(true);
    try {
      await deleteCompanion(id);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    } catch (error) {
      console.error("Error deleting companion:", error);
      window.alert("Could not delete this companion. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      aria-label={`Delete ${name}`}
      title="Delete"
      className={cn("icon-btn hover:!bg-red-50 hover:!text-[#e30000] disabled:opacity-40", className)}
    >
      <Trash2 className="size-[18px]" strokeWidth={1.75} />
    </button>
  );
};

export default DeleteCompanionButton;
