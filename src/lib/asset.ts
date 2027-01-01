/** Files in /public need the site's subfolder added by hand. Links between pages get it automatically. */
export const asset = (src: string) => (src.startsWith("/") ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}` : src);
