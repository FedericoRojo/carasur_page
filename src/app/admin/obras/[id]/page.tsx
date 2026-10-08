import { GalleryItemEditPage } from "@/components/admin/GalleryItemEditPage";

export default async function EditarObraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GalleryItemEditPage kind="obra" id={id} />;
}
