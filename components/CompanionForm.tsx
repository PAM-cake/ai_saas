/**
 * Companion Form Component
 * A form for creating new learning companions with validation
 * Handles form submission and companion creation
 */

"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { MAX_SESSION_MINUTES, subjects } from "@/constants"
import { createCompanion } from "@/lib/actions/companion.actions"
import SubjectIcon from "@/components/SubjectIcon"

/**
 * Segmented control (iOS style) bound to a form field
 */
const Segmented = ({ options, value, onChange }: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) => (
  <div className="segmented" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={value === option.value}
        data-active={value === option.value}
        onClick={() => onChange(option.value)}
        className="segment"
      >
        {option.label}
      </button>
    ))}
  </div>
)

/**
 * Form validation schema using Zod
 * Defines required fields and validation rules for companion creation
 */
const formSchema = z.object({
  name: z.string().trim().min(2, { message: "Companion name is required" }).max(80, { message: "Keep the name under 80 characters" }),
  subject: z.string().min(2, { message: "Subject is required" }),
  topic: z.string().trim().min(2, { message: "Topic is required" }).max(500, { message: "Keep the topic under 500 characters" }),
  voice: z.string().min(2, { message: "Voice is required" }),
  style: z.string().min(2, { message: "Style is required" }),
  duration: z.coerce
    .number({ invalid_type_error: "Duration is required" })
    .int({ message: "Use whole minutes" })
    .min(1, { message: "Duration must be at least 1 minute" })
    .max(MAX_SESSION_MINUTES, { message: `Sessions can be at most ${MAX_SESSION_MINUTES} minutes` }),
})

/**
 * Companion Form component for creating new learning companions
 * Uses React Hook Form with Zod validation
 * @returns A form component with fields for companion creation
 */
const CompanionForm = () => {
  const router = useRouter()
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Initialize form with validation and default values
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      subject: "",
      topic: "",
      voice: "",
      style: "",
      duration: MAX_SESSION_MINUTES,
    },
  })

  /**
   * Handles form submission
   * Creates a new companion and redirects to companions page on success
   * @param values - Form values validated against the schema
   */
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setSubmitError(null)
    try {
      const result = await createCompanion(values)
      if (result.companion) {
        router.push(`/companions/${result.companion.id}`)
      } else {
        setSubmitError(result.error)
      }
    } catch (error) {
      console.error("Failed to create companion:", error)
      setSubmitError("Something went wrong while creating your companion. Please try again.")
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-4"
      >
        {/* Group 1: who the companion is */}
        <div className="card flex flex-col gap-6 p-7 max-sm:p-5">
          {/* Companion Name Field */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">Name</FormLabel>
                <FormControl>
                  <input className="field" placeholder="e.g. Aero the Flight Tutor" autoComplete="off" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Subject Selection Field */}
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">Subject</FormLabel>
                <FormControl>
                  <div className="grid grid-cols-6 gap-2 max-sm:grid-cols-3" role="radiogroup">
                    {subjects.map((subject) => (
                      <button
                        key={subject}
                        type="button"
                        role="radio"
                        aria-checked={field.value === subject}
                        data-active={field.value === subject}
                        onClick={() => field.onChange(subject)}
                        className="subject-option"
                      >
                        <SubjectIcon subject={subject} size={36} />
                        {subject}
                      </button>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Topic Description Field */}
          <FormField
            control={form.control}
            name="topic"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">What should it help you with?</FormLabel>
                <FormControl>
                  <textarea className="field min-h-[110px] resize-y" placeholder="e.g. How airfoils generate lift" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Group 2: how it sounds */}
        <div className="card flex flex-col gap-6 p-7 max-sm:p-5">
          {/* Voice Selection Field */}
          <FormField
            control={form.control}
            name="voice"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">Voice</FormLabel>
                <FormControl>
                  <Segmented
                    value={field.value}
                    onChange={field.onChange}
                    options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }]}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Style Selection Field */}
          <FormField
            control={form.control}
            name="style"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">Teaching style</FormLabel>
                <FormControl>
                  <Segmented
                    value={field.value}
                    onChange={field.onChange}
                    options={[{ value: "formal", label: "Formal" }, { value: "casual", label: "Casual" }]}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Duration Input Field */}
          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2 space-y-0">
                <FormLabel className="field-label">Session length</FormLabel>
                <FormControl>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={MAX_SESSION_MINUTES}
                      placeholder={String(MAX_SESSION_MINUTES)}
                      className="field w-28"
                      {...field}
                    />
                    <span className="text-[15px] text-ink-secondary">minutes (up to {MAX_SESSION_MINUTES})</span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {submitError && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-[15px] text-[#e30000]" role="alert">
            {submitError}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="btn-pill w-full py-[14px]"
        >
          {form.formState.isSubmitting ? "Building your companion..." : "Build companion"}
        </button>
      </form>
    </Form>
  )
}

export default CompanionForm
