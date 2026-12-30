"use client";

import Link from "next/link";

import { CardGrid } from "@/components/Catalog";
import Container from "@/components/Container";
import Layout from "@/components/Layout";
import { buttonVariants } from "@/components/ui/button";
import UsagePanel from "@/components/UsagePanel";
import { getVisibleEntertainmentApps } from "@/configs/entertainment.ts";
import { tools } from "@/configs/tools.ts";
import useUser from "@/hooks/use-user.ts";

function Home() {
  const { expectedUser } = useUser();
  const visibleTools = tools.filter(
    (tool) =>
      tool.isAvailable &&
      (!tool.requiredFeature ||
        expectedUser?.features.includes(tool.requiredFeature)),
  );

  return (
    <Layout>
      <Container wide>
        <div className="grid w-full max-w-275 gap-12 self-start py-4">
          <section className="text-center">
            <h1 className="mb-3.5 text-[clamp(1.9rem,3vw+1rem,2.8rem)] leading-tight">
              Ferramentas simples para o dia a dia
            </h1>
            <p className="mx-auto mb-6 max-w-140 text-lg leading-relaxed text-muted-foreground">
              Ferramentas de apoio ao trabalho e aplicações para se divertir,
              todos em um só lugar e direto no navegador.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/tools"
                className={buttonVariants({ size: "lg", className: "px-5" })}
              >
                Ver ferramentas
              </Link>
              <Link
                href="/entertainment"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "px-5",
                })}
              >
                Ver entretenimento
              </Link>
            </div>
          </section>

          <UsagePanel />

          <section aria-labelledby="tools-title">
            <SectionHeading
              id="tools-title"
              title="Ferramentas"
              href="/tools"
              linkLabel="Ver todas"
            />
            <CardGrid items={visibleTools} />
          </section>

          <section aria-labelledby="apps-title">
            <SectionHeading
              id="apps-title"
              title="Entretenimento"
              href="/entertainment"
              linkLabel="Ver todos"
            />
            <CardGrid items={getVisibleEntertainmentApps(expectedUser)} />
          </section>
        </div>
      </Container>
    </Layout>
  );
}

function SectionHeading({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="-mb-2 flex items-center justify-between gap-5">
      <h2 id={id} className="text-2xl max-sm:text-xl">
        {title}
      </h2>
      <Link href={href} className={buttonVariants({ variant: "link" })}>
        {linkLabel}
      </Link>
    </div>
  );
}

export default Home;
// export { default } from "@/components/UnderConstruction";
