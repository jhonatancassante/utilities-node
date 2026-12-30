"use client";

import Catalog from "@/components/Catalog";
import { getVisibleEntertainmentApps } from "@/configs/entertainment.ts";
import useUser from "@/hooks/use-user.ts";

function EntertainmentPage() {
  const { expectedUser } = useUser();

  return (
    <Catalog
      title="Entretenimento"
      intro="Nem toda ferramenta precisa resolver um problema do trabalho. Algumas existem para despertar ideias, contar histórias e simplesmente tornar o dia mais divertido."
      listTitle="Escolha sua próxima aventura"
      searchLabel="Buscar entretenimento"
      searchPlaceholder="Ex.: Pokémon, personagem, Magic"
      noun={["aplicação", "aplicações"]}
      items={getVisibleEntertainmentApps(expectedUser)}
    />
  );
}

export default EntertainmentPage;
