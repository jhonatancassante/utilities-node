"use client";

import Layout from "@/components/Layout";
import AboutNotice from "@/features/character-sheet/components/AboutNotice";
import CharacterCreator from "@/features/character-sheet/components/CharacterCreator";
import useUsageTracking from "@/hooks/use-usage-tracking.js";

function Tormenta20CharacterCreatorPage() {
  useUsageTracking("entertainment", "character-sheet");

  return (
    <Layout>
      <CharacterCreator />
      <AboutNotice />
    </Layout>
  );
}

export default Tormenta20CharacterCreatorPage;
