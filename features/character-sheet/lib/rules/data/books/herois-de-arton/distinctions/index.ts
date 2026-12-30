import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { amazon } from "./amazon.ts";
import { blackHat } from "./black-hat.ts";
import { cardSharp } from "./card-sharp.ts";
import { dojoChampion } from "./dojo-champion.ts";
import { dragonHunter } from "./dragon-hunter.ts";
import { drugger } from "./drugger.ts";
import { drunkenMaster } from "./drunken-master.ts";
import { feyKnight } from "./fey-knight.ts";
import { furiousGiant } from "./furious-giant.ts";
import { goblinAeronaut } from "./goblin-aeronaut.ts";
import { goblinTinkerer } from "./goblin-tinkerer.ts";
import { headhunter } from "./headhunter.ts";
import { wynllaInfiltrator } from "./infiltrator-of-wynlla.ts";
import { lenoriennArcher } from "./lenorienn-archer.ts";
import { magnificentEscapist } from "./magnificent-escapist.ts";
import { mahouJutsuMaster } from "./mahou-jutsu-master.ts";
import { masterChef } from "./master-chef.ts";
import { masterTrapper } from "./master-trapper.ts";
import { monsterDoctorsSubject } from "./monster-doctors-subject.ts";
import { mutagenist } from "./mutagenist.ts";
import { namalkahRider } from "./namalkah-rider.ts";
import { pirateCaptain } from "./pirate-captain.ts";
import { ravenKnight } from "./raven-knight.ts";
import { rishantorMusketeer } from "./rishantor-musketeer.ts";
import { royalDragonmancer } from "./royal-dragonmancer.ts";
import { salistickPhysician } from "./salistick-physician.ts";
import { senator } from "./senator.ts";
import { smokestoneGunslinger } from "./smokestone-gunslinger.ts";
import { spellProfessor } from "./spell-professor.ts";
import { spellsword } from "./spellsword.ts";
import { swindler } from "./swindler.ts";
import { tormentaWarlock } from "./tormenta-warlock.ts";
import { tormentor } from "./tormentor.ts";
import { voidOrderMage } from "./void-order-mage.ts";
import { wishMaster } from "./wish-master.ts";
import { wynllaBattleMage } from "./wynlla-battle-mage.ts";

// Distinções de Heróis de Arton (cap. 2, pp. 106–213). Mesma estrutura das
// distinções de Deuses de Arton, com os mesmos requisitos de nível e de poderes.
export const heroesDistinctions: readonly DistinctionSource[] = Object.freeze(
  [
    amazon,
    blackHat,
    cardSharp,
    dojoChampion,
    dragonHunter,
    drugger,
    drunkenMaster,
    feyKnight,
    furiousGiant,
    goblinAeronaut,
    goblinTinkerer,
    headhunter,
    wynllaInfiltrator,
    lenoriennArcher,
    magnificentEscapist,
    mahouJutsuMaster,
    masterChef,
    masterTrapper,
    monsterDoctorsSubject,
    mutagenist,
    namalkahRider,
    pirateCaptain,
    ravenKnight,
    rishantorMusketeer,
    royalDragonmancer,
    salistickPhysician,
    senator,
    smokestoneGunslinger,
    spellProfessor,
    spellsword,
    swindler,
    tormentaWarlock,
    tormentor,
    voidOrderMage,
    wishMaster,
    wynllaBattleMage,
  ]
    .map((distinction) => ({ ...distinction, source: SOURCE_HEROES_OF_ARTON }))
    .sort((a, b) => a.sourcePage - b.sourcePage),
);
