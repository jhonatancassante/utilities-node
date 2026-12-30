"use client";

import { useState, type ReactNode } from "react";
import useSWRMutation from "swr/mutation";
import Image from "next/image";
import { cn } from "cn";
import {
  CircleAlert,
  Dices,
  ImageOff,
  Languages,
  WandSparkles,
} from "lucide-react";

import BusyButton from "@/components/BusyButton";
import Container from "@/components/Container";
import ImageDialog, { type EnlargedImage } from "@/components/ImageDialog";
import PageHeader from "@/components/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ADVENTURE_SLOTS,
  type AdventureCardItem,
} from "@/features/mtg-adventure-creator/lib/scryfall.ts";
import requestAPI from "@/lib/client/api.ts";

const IMAGE_CLASS = "mx-auto aspect-488/680 w-full max-w-60 rounded-xl";

const fetcher = (url: string) =>
  requestAPI<{ cards?: AdventureCardItem[] }>(url)
    .then(({ cards = [] }) => cards)
    .catch(() => {
      throw new Error(
        "Não foi possível buscar as cartas agora. Tente novamente em instantes.",
      );
    });

// Um papel da história: o número, o título e a explicação, com a carta no meio.
function AdventureSlot({
  slot,
  index,
  children,
}: {
  slot: (typeof ADVENTURE_SLOTS)[number];
  index: number;
  children: ReactNode;
}) {
  return (
    <li className="col-span-2 max-lg:col-span-1 lg:nth-4:col-start-2">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2.5 text-xl">
            <span className="grid size-7 place-items-center rounded-full border border-primary font-mono text-xs text-primary">
              {index + 1}
            </span>
            <h3>{slot.title}</h3>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-4">
          {children}
          <p className="mt-auto border-t pt-4 text-sm leading-relaxed text-muted-foreground">
            {slot.description}
          </p>
        </CardContent>
      </Card>
    </li>
  );
}

function AdventureCard({
  card,
  onSelect,
}: {
  card: AdventureCardItem;
  onSelect: (image: EnlargedImage) => void;
}) {
  const [imageStatus, setImageStatus] = useState("loading");

  return (
    <>
      {imageStatus === "error" ? (
        <p
          className={cn(
            IMAGE_CLASS,
            "grid place-content-center justify-items-center gap-3 border text-sm text-muted-foreground",
          )}
          role="status"
        >
          <ImageOff className="size-7" />
          Imagem indisponível
        </p>
      ) : (
        <button
          type="button"
          className={cn(
            IMAGE_CLASS,
            "relative cursor-zoom-in shadow-md transition-transform hover:not-disabled:-translate-y-1 disabled:cursor-wait",
          )}
          onClick={() =>
            onSelect({
              src: card.expandedImage,
              title: card.name,
              description: card.typeLine,
              width: 488,
              height: 680,
            })
          }
          aria-label={`Ampliar a carta ${card.name}`}
          disabled={imageStatus !== "loaded"}
        >
          {imageStatus === "loading" && (
            <Skeleton
              className="absolute inset-0 rounded-xl"
              role="status"
              aria-label="Carregando imagem"
            />
          )}
          <Image
            className={cn(
              "size-full rounded-xl object-cover transition-opacity",
              imageStatus === "loading" && "opacity-0",
            )}
            src={card.thumbnailImage}
            alt=""
            width={146}
            height={204}
            unoptimized
            onLoad={() => setImageStatus("loaded")}
            onError={() => setImageStatus("error")}
          />
        </button>
      )}

      <div className="grid justify-items-center gap-1 text-center">
        <h4 className="font-heading">{card.name}</h4>
        <p className="text-xs text-muted-foreground">{card.typeLine}</p>
        {card.language !== "pt" && (
          <Badge variant="warning" className="mt-1">
            <Languages />
            Edição em inglês
          </Badge>
        )}
      </div>

      {card.flavorText && (
        <blockquote className="border-l-3 border-primary pl-4 font-heading text-sm leading-relaxed whitespace-pre-line text-muted-foreground italic">
          {card.flavorText}
        </blockquote>
      )}
    </>
  );
}

function MtgAdventureCreator() {
  const [enlargedImage, setEnlargedImage] = useState<EnlargedImage | null>(
    null,
  );
  const [cards, setCards] = useState<AdventureCardItem[]>([]);
  const {
    error,
    isMutating,
    trigger: generateAdventure,
  } = useSWRMutation("/api/v1/entertainment/mtg-adventure", fetcher);

  async function handleGenerateAdventure() {
    setCards([]);
    setEnlargedImage(null);

    try {
      setCards(await generateAdventure());
    } catch {
      // O erro é apresentado pelo estado de erro do SWR.
    }
  }

  return (
    <Container wide>
      <div className="w-full max-w-275 self-start py-4">
        <PageHeader
          icon={Dices}
          tag="Gerador de histórias"
          title="Uma aventura em cinco cartas"
          intro="Cinco cartas, cinco papéis e infinitas possibilidades. Deixe o acaso escolher os ingredientes e descubra que história pode nascer deles."
        />
        <div className="mb-10 text-center">
          <BusyButton
            size="lg"
            onClick={handleGenerateAdventure}
            icon={WandSparkles}
            isBusy={isMutating}
            busyLabel="Consultando a biblioteca..."
          >
            {cards.length > 0 ? "Gerar nova aventura" : "Nova aventura"}
          </BusyButton>
        </div>

        {error && !isMutating && (
          <Alert variant="destructive" className="mx-auto mb-8 max-w-190">
            <CircleAlert />
            <AlertTitle>{error.message}</AlertTitle>
            <AlertDescription className="mt-2">
              <Button variant="outline" onClick={handleGenerateAdventure}>
                Tentar novamente
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {(isMutating || cards.length > 0) && (
          <section
            aria-labelledby="adventure-title"
            aria-busy={isMutating}
            aria-live="polite"
          >
            <h2
              id="adventure-title"
              className="mb-6 text-center text-2xl max-sm:text-xl"
            >
              Os cinco elementos da aventura
            </h2>
            <ol className="grid grid-cols-6 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {ADVENTURE_SLOTS.map((slot, index) => {
                const card = cards.find((item) => item.slotId === slot.id);
                if (!card && !isMutating) {
                  return null;
                }

                return (
                  <AdventureSlot key={slot.id} slot={slot} index={index}>
                    {card ? (
                      <AdventureCard card={card} onSelect={setEnlargedImage} />
                    ) : (
                      <>
                        <Skeleton className={IMAGE_CLASS} />
                        <Skeleton className="mx-auto h-5 w-40" />
                        <Skeleton className="mx-auto h-4 w-28" />
                      </>
                    )}
                  </AdventureSlot>
                );
              })}
            </ol>
          </section>
        )}

        <ImageDialog
          image={enlargedImage}
          onClose={() => setEnlargedImage(null)}
        />

        <footer className="mx-auto mt-9 max-w-212 text-center text-xs leading-relaxed text-muted-foreground">
          Cartas e informações fornecidas pela{" "}
          <a
            className="font-semibold text-primary underline underline-offset-3"
            href="https://scryfall.com/"
            target="_blank"
            rel="noreferrer"
          >
            Scryfall
          </a>
          . Cartas em português são priorizadas; uma edição em inglês será usada
          somente quando não houver uma impressão em português disponível para
          aquele tipo de carta.
        </footer>
      </div>
    </Container>
  );
}

export default MtgAdventureCreator;
