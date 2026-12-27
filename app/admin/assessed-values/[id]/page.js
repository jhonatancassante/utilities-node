import AssessedValueEditor from "@/components/AssessedValueEditor";

export const metadata = {
  title: "Dados dos valores venais",
  description: "Gerencie os valores venais anuais.",
};

export default async function Page({ params }) {
  const { id } = await params;

  return <AssessedValueEditor recordId={id} />;
}
