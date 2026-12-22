/**
 * Loading skeleton shown while a page's data is being fetched
 */

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading">
      <div className="flex flex-col gap-3">
        <div className="skeleton h-4 w-24 !rounded-full" />
        <div className="skeleton h-11 w-72 max-w-full !rounded-xl" />
      </div>
      <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <div className="skeleton h-56" />
        <div className="skeleton h-56" />
        <div className="skeleton h-56" />
      </div>
      <div className="skeleton h-64" />
    </main>
  );
}
