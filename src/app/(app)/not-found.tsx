import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="mb-4 text-slate-600">We could not find that lead.</p>
      <Link href="/" className="font-semibold text-blue-700 underline">
        Go back to Due today
      </Link>
    </div>
  );
}
