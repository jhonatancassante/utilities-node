import RealEstatePropertyEditor from "@/components/RealEstatePropertyEditor";

export const metadata = {
  title: "Dados do imóvel",
  description: "Gerencie os dados cadastrais dos imóveis.",
};

export default async function Page({ params }) {
  const { id } = await params;

  return <RealEstatePropertyEditor recordId={id} />;
}
