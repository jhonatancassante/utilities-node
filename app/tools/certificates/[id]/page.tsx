import CertificateEditor from "@/components/CertificateEditor";

export const metadata = {
  title: "Dados da certidão",
  description: "Emita e mantenha Certidões de Valor Venal.",
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const { id } = await params;
  const { mode } = await searchParams;

  return <CertificateEditor recordId={id} viewOnly={mode === "view"} />;
}
