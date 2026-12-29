import PositionEditor from "@/components/PositionEditor";

export const metadata = {
  title: "Dados do cargo",
  description: "Gerencie os cargos do sistema.",
};

export default async function Page({
  params,
}: PageProps<"/admin/positions/[id]">) {
  const { id } = await params;

  return <PositionEditor recordId={id} />;
}
