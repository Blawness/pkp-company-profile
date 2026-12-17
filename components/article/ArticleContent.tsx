/**
 * Renders Tiptap-produced HTML for a published article, after running
 * it through admin-kit's `sanitizeHtml` (see `prepareArticle`) to strip
 * dangerous tags (script, iframe, on-handlers, etc.).
 *
 * Tiptap outputs well-formed semantic HTML, but the raw HTML still comes
 * from a database row that any admin editor can put anything in. Sanitise
 * before injecting into the DOM via `dangerouslySetInnerHTML`.
 *
 * Base styling lives in `app/globals.css` under `.article-body`, since the
 * markup is injected as a string and cannot carry utility classes of its own.
 * What that file lacks (tables, hanging list markers) is added here.
 */
import { ScrollRegionFocus } from "@/components/ui/ScrollRegionFocus";
import { prepareArticle } from "./article-html";
import { cn } from "@/lib/cn";

const lists =
  "[&_ul]:pl-0! [&_ul>li]:relative [&_ul>li]:pl-7 [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:top-[0.9em] [&_ol>li]:pl-2 [&_ol>li]:marker:font-mono [&_ol>li]:marker:text-sm [&_ol>li]:marker:text-brass-ink";

const tables =
  "[&_.article-table]:my-10 [&_.article-table]:overflow-x-auto [&_.article-table]:border-y [&_.article-table]:border-ink/60 [&_.article-table]:focus-visible:outline-2 [&_.article-table]:focus-visible:outline-forest-700 [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_table]:text-sm [&_table]:leading-6 sm:[&_table]:text-[0.9375rem] [&_table:has(th:nth-child(4))]:min-w-[36rem] [&_th]:py-3 [&_th]:pr-3 sm:[&_th]:pr-6 [&_th]:align-bottom [&_th]:text-sm [&_th]:font-semibold [&_th]:text-brass-ink [&_td]:border-t [&_td]:border-hairline [&_td]:py-3.5 [&_td]:pr-3 sm:[&_td]:pr-6 [&_td]:align-top [&_td:first-child]:font-medium";

export function ArticleContent({
  html,
  className,
}: {
  html: string | null;
  className?: string;
}) {
  if (!html) return null;
  return (
    <>
      <div
        className={cn("article-body", lists, tables, className)}
        // Sanitised via admin-kit (strips <script>, event handlers, etc.)
        dangerouslySetInnerHTML={{ __html: prepareArticle(html).html }}
      />
      <ScrollRegionFocus />
    </>
  );
}
