import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { getAdminLines } from "@/lib/admin/services";

export default async function LineaDetailPage({ params }: PageProps<"/admin/lineas/[id]">) {
  const { id } = await params;
  const line = getAdminLines().find((item) => item.id === id);
  if (!line) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader title={line.name} description="Edición preparada para conectar con persistencia." />
      <Card className="p-6 text-sm text-on-surface-variant">
        <p>Esta línea administra precio, imagen, descripción y estado. La edición persistente se incorporará con la base de datos.</p>
      </Card>
    </div>
  );
}
