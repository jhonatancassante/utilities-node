"use client";

// Tela "Em construção" que já foi a home. Fica guardada aqui para uso futuro:
// para exibi-la de novo, basta fazer `export { default } from
// "@/components/UnderConstruction";` em app/page.tsx.
import { Hammer } from "lucide-react";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader from "@/components/PageHeader";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import site from "@/configs/site.ts";

const PROGRESS = 92;

function UnderConstruction() {
  return (
    <Layout>
      <Container>
        <PageCard className="text-center">
          <PageHeader
            icon={Hammer}
            tag="EM CONSTRUÇÃO"
            title={
              <>
                Estamos preparando
                <br />
                algo novo.
              </>
            }
          />

          <p className="mx-auto mb-3.5 max-w-125 text-lg leading-relaxed max-sm:text-md">
            O <strong>{site.name}</strong> está sendo construído do zero, com
            tecnologias modernas e muito código.
          </p>

          <p className="mx-auto max-w-125 text-md leading-relaxed text-muted-foreground">
            Por enquanto, a obra está em andamento. Volte em breve! 🚧
          </p>

          <Progress value={PROGRESS} locale="pt-BR" className="mt-8">
            <ProgressLabel>Progresso do desenvolvimento</ProgressLabel>
            <ProgressValue />
          </Progress>
        </PageCard>
      </Container>
    </Layout>
  );
}

export default UnderConstruction;
