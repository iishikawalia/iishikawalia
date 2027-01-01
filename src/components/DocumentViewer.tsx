"use client";

import { useRef, useState } from "react";

/** Opens a certificate, letter or paper over the page. Images and PDFs. */
export function DocumentViewer({ title, src }: { title: string; src: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState(false);
  const isPdf = /\.pdf$/i.test(src);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          dialog.current?.showModal();
        }}
        className="link py-1 text-left font-semibold"
      >
        View {title.toLowerCase()}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto h-[92dvh] w-[min(68rem,94vw)] max-w-none bg-paper text-ink"
      >
        <div className="flex h-full flex-col">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-ink px-5 py-3">
            <p className="mr-auto font-display text-h3">{title}</p>
            <a href={src} target="_blank" rel="noreferrer" className="link py-2 text-meta font-semibold">Open in a new tab</a>
            <button type="button" onClick={() => dialog.current?.close()} className="link py-2 text-meta font-semibold">Close</button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            {loaded &&
              (isPdf ? (
                <iframe src={src} title={title} className="size-full" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- size is unknown and the file is shown as supplied
                <img src={src} alt={title} className="mx-auto max-h-full max-w-full object-contain p-5" />
              ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
