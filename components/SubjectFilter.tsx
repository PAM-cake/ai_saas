/**
 * Subject Filter Component
 * A dropdown filter for filtering companions by subject
 * Updates URL query parameters with selected subject
 */

"use client";
import React from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "./ui/select";
import { subjects } from "@/constants";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Subject Filter component for filtering companions by subject
 * Updates URL query parameters with selected subject
 * @returns A select dropdown for subject filtering
 */
const SubjectFilter = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const subject = searchParams.get("subject") || "";

    /**
     * Updates the `subject` URL parameter when a new subject is picked
     * Removes the parameter when "all" is selected
     */
    const handleChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value === "all") params.delete("subject");
        else params.set("subject", value);

        const query = params.toString();
        router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    return (
        <Select onValueChange={handleChange} value={subject || "all"}>
            {/* Select trigger with placeholder */}
            <SelectTrigger className="h-10 w-full sm:w-[170px] rounded-full border-0 bg-black/[0.05] px-4 text-[15px] capitalize shadow-none focus:ring-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                <SelectValue placeholder="Subject" />
            </SelectTrigger>
            {/* Select content with options */}
            <SelectContent className="rounded-2xl border-hairline bg-white p-1 shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
                <SelectItem value="all" className="rounded-lg py-2 text-[15px]">All subjects</SelectItem>
                {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject} className="rounded-lg py-2 text-[15px] capitalize">
                        {subject}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};

export default SubjectFilter;
