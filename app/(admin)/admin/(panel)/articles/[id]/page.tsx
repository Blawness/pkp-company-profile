import ArticlesForm from "@blawness/admin-kit/screens/articles/form";

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ id?: string; error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  // ArticlesForm reads `?id=` from searchParams to decide edit vs new. Its own
  // links go to /admin/articles/edit?id=5, so the query wins over the segment.
  return (
    <ArticlesForm searchParams={Promise.resolve({ ...sp, id: sp.id ?? id })} />
  );
}
