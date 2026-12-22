/**
 * Subscription page component
 * Displays pricing plans and subscription options
 * Uses Clerk's PricingTable component for subscription management
 */

import { PricingTable } from "@clerk/nextjs"
import { Info } from "lucide-react"

/**
 * Subscription page that renders Clerk's pricing table
 * Allows users to view and select subscription plans
 * @returns The subscription page with pricing options
 */
const Subscription = () => {
  return (
    <main className="gap-10">
      <section className="flex flex-col items-center gap-3 text-center fade-up">
        <p className="eyebrow">Pricing</p>
        <h1 className="display !text-[clamp(2.5rem,6vw,4rem)]">Choose your plan.</h1>
        <p className="lead max-w-[560px]">
          Start for free and upgrade any time to create more companions and unlock premium features.
        </p>
        <p className="mt-2 flex max-w-[560px] items-start gap-2 rounded-2xl bg-surface px-4 py-3 text-left text-[14px] text-ink-secondary shadow-[0_0_0_1px_var(--hairline)]">
          <Info className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2} />
          <span>
            Demo billing: payments run in test mode and no real money is charged.
            Try it with the test card 4242 4242 4242 4242, any future date and any CVC.
          </span>
        </p>
      </section>
      <div className="fade-up fade-up-delay-1">
        <PricingTable/>
      </div>
    </main>
  )
}

export default Subscription