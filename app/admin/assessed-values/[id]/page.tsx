import AssessedValueEditor from "@/components/AssessedValueEditor";

export const metadata = {
  title: "Dados dos valores venais",
  description: "Gerencie os valores venais anuais.",
};

export default async function Page({
  params,
}: PageProps<"/admin/assessed-values/[id]">) {
  const { id } = await params;

  return <AssessedValueEditor recordId={id} />;
}
