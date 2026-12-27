"use client";

import AccessFallback from "@/components/AccessFallback";
import Layout from "@/components/Layout";
import PocketCollection from "@/features/pokemon-pocket/components/PocketCollection";
import useUsageTracking from "@/hooks/use-usage-tracking.js";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.js";

function PokemonPocketPage() {
  const access = useAccessGate({
    checks: [featureCheck("read:pocket_collection", "/entertainment")],
  });

  useUsageTracking("entertainment", "pokemon-pocket", {
    enabled: access.state === "allowed",
  });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <Layout>
      <PocketCollection
        canUpdate={access.user.features.includes("update:pocket_collection")}
      />
    </Layout>
  );
}

export default PokemonPocketPage;
