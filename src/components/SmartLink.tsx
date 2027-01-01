import Link from "next/link";
import type { ReactNode } from "react";
import { asset } from "@/lib/asset";

/** Internal links stay in the app; external links open in a new tab and say so. */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (/^https?:/.test(href))
    return (
      <a href={href} className={className} target="_blank" rel="noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  if (/^(mailto:|\/assets\/)/.test(href)) return <a href={asset(href)} className={className}>{children}</a>;
  return <Link href={href} className={className}>{children}</Link>;
}
