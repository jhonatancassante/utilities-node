import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import AboutNotice from "@/features/character-sheet/components/AboutNotice";
import CharacterCreator from "@/features/character-sheet/components/CharacterCreator";
import useUsageTracking from "@/hooks/use-usage-tracking.js";

function Tormenta20CharacterCreatorPage() {
  useUsageTracking("entertainment", "character-sheet");

  return (
    <>
      <AppHead
        title="Criador de Personagens"
        description="Crie e evolua personagens de Tormenta20 com validação de escolhas, progressão de níveis e cálculos automáticos."
      />

      <Layout>
        <CharacterCreator />
        <AboutNotice />
      </Layout>
    </>
  );
}

export default Tormenta20CharacterCreatorPage;
