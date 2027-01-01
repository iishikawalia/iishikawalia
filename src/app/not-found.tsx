import Link from "next/link";

export default function NotFound() {
  return (
    <div className="gutter flex-1 py-24">
      <h1 className="max-w-[14ch] font-cut-70 text-h1">This page has not come into focus.</h1>
      <p className="mt-6 text-lead">There is nothing at this address. <Link href="/" className="link font-semibold">Go to the homepage</Link></p>
    </div>
  );
}
