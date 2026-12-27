import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { amazon } from "./amazon.js";
import { blackHat } from "./black-hat.js";
import { cardSharp } from "./card-sharp.js";
import { dojoChampion } from "./dojo-champion.js";
import { dragonHunter } from "./dragon-hunter.js";
import { drugger } from "./drugger.js";
import { drunkenMaster } from "./drunken-master.js";
import { feyKnight } from "./fey-knight.js";
import { furiousGiant } from "./furious-giant.js";
import { goblinAeronaut } from "./goblin-aeronaut.js";
import { goblinTinkerer } from "./goblin-tinkerer.js";
import { headhunter } from "./headhunter.js";
import { wynllaInfiltrator } from "./infiltrator-of-wynlla.js";
import { lenoriennArcher } from "./lenorienn-archer.js";
import { magnificentEscapist } from "./magnificent-escapist.js";
import { mahouJutsuMaster } from "./mahou-jutsu-master.js";
import { masterChef } from "./master-chef.js";
import { masterTrapper } from "./master-trapper.js";
import { monsterDoctorsSubject } from "./monster-doctors-subject.js";
import { mutagenist } from "./mutagenist.js";
import { namalkahRider } from "./namalkah-rider.js";
import { pirateCaptain } from "./pirate-captain.js";
import { ravenKnight } from "./raven-knight.js";
import { rishantorMusketeer } from "./rishantor-musketeer.js";
import { royalDragonmancer } from "./royal-dragonmancer.js";
import { salistickPhysician } from "./salistick-physician.js";
import { senator } from "./senator.js";
import { smokestoneGunslinger } from "./smokestone-gunslinger.js";
import { spellProfessor } from "./spell-professor.js";
import { spellsword } from "./spellsword.js";
import { swindler } from "./swindler.js";
import { tormentaWarlock } from "./tormenta-warlock.js";
import { tormentor } from "./tormentor.js";
import { voidOrderMage } from "./void-order-mage.js";
import { wishMaster } from "./wish-master.js";
import { wynllaBattleMage } from "./wynlla-battle-mage.js";

// Distinções de Heróis de Arton (cap. 2, pp. 106–213). Mesma estrutura das
// distinções de Deuses de Arton, com os mesmos requisitos de nível e de poderes.
export const heroesDistinctions = Object.freeze(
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
