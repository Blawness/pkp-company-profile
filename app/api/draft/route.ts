import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@blawness/admin-kit/auth-helpers";

/**
 * Pratinjau artikel yang belum terbit, untuk pengguna CMS yang sudah masuk.
 *
 *   /api/draft?slug=<slug>   menyalakan pratinjau lalu membuka artikelnya
 *   /api/draft               mematikan pratinjau
 */
export async function GET(request: Request) {
  await requireUser();
  const slug = new URL(request.url).searchParams.get("slug");
  const draft = await draftMode();

  if (slug && /^[a-z0-9-]+$/.test(slug)) {
    draft.enable();
    redirect(`/artikel/${slug}`);
  }
  draft.disable();
  redirect("/artikel");
}
