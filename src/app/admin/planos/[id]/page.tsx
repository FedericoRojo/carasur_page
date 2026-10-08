import { GalleryItemEditPage } from "@/components/admin/GalleryItemEditPage";

export default async function EditarPlanoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GalleryItemEditPage kind="plano" id={id} />;
}
