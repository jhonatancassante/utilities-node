import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import PocketCollection from "@/features/pokemon-pocket/components/PocketCollection";
import useUsageTracking from "@/hooks/use-usage-tracking.js";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.js";

const TITLE = "Coleção do Pokémon TCG Pocket";

function PokemonPocketPage() {
  const access = useAccessGate({
    checks: [featureCheck("read:pocket_collection", "/entertainment")],
  });

  useUsageTracking("entertainment", "pokemon-pocket", {
    enabled: access.state === "allowed",
  });

  if (access.state !== "allowed") {
    return <AccessFallback title={TITLE} access={access} />;
  }

  return (
    <>
      <AppHead
        title={TITLE}
        description="Acompanhe as cartas que você já tem e as que faltam em cada coleção do Pokémon TCG Pocket."
      />

      <Layout>
        <PocketCollection
          canUpdate={access.user.features.includes("update:pocket_collection")}
        />
      </Layout>
    </>
  );
}

export default PokemonPocketPage;
