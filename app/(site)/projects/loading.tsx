export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-32">
      <div className="skeleton h-3 w-24 rounded" />
      <div className="mt-3 skeleton h-12 w-3/4 rounded" />
      <div className="mt-3 skeleton h-12 w-1/2 rounded" />
      <div className="mt-16 grid gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="skeleton aspect-[4/3] w-full rounded-2xl"
          />
        ))}
      </div>
    </div>
  );
}
