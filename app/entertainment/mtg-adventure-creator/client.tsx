"use client";

import Layout from "@/components/Layout";
import MtgAdventureCreator from "@/features/mtg-adventure-creator/components/MtgAdventureCreator";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";

function MtgAdventureCreatorPage() {
  useUsageTracking("entertainment", "mtg-adventure-creator");

  return (
    <Layout>
      <MtgAdventureCreator />
    </Layout>
  );
}

export default MtgAdventureCreatorPage;
