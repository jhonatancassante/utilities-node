import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import CharacterCreator from "@/features/tormenta20-character-creator/components/CharacterCreator";
import useUsageTracking from "@/hooks/use-usage-tracking.js";

function Tormenta20CharacterCreatorPage() {
  useUsageTracking("entertainment", "tormenta20-character-creator");

  return (
    <>
      <AppHead
        title="Criador de Personagens de Tormenta20"
        description="Crie e evolua personagens de Tormenta20 com validação de escolhas, progressão de níveis e cálculos automáticos."
      />

      <Layout>
        <CharacterCreator />
      </Layout>
    </>
  );
}

export default Tormenta20CharacterCreatorPage;
