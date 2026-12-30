import { Download } from "lucide-react";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Diário Oficial · Edição 001/2026",
  description: "Consulte a edição 001/2026 do Diário Oficial.",
  robots: { index: false, follow: false },
};

const PDF_URL =
  "/official-gazette/edition-0012026/diario-oficial-edicao-0012026.pdf";

function OfficialGazettePage() {
  return (
    <Layout>
      <Container wide>
        <PageCard className="max-w-none self-start print:border-0 print:shadow-none print:[--card-spacing:0px]">
          <section aria-labelledby="page-title">
            <div className="mb-6 flex items-center justify-between gap-6 max-md:flex-col max-md:items-stretch print:hidden">
              <div>
                <p className="mb-1.5 font-mono text-xs font-semibold tracking-[1.2px] text-primary">
                  PUBLICAÇÕES OFICIAIS
                </p>
                <h1 id="page-title" className="text-4xl leading-tight">
                  Diário Oficial
                </h1>
                <p className="mt-1.5 text-md text-muted-foreground">
                  Edição nº 001/2026
                </p>
              </div>

              <a
                className={buttonVariants({ size: "lg", className: "px-5" })}
                href={PDF_URL}
                download="diario-oficial-edicao-0012026.pdf"
              >
                <Download />
                Baixar PDF
              </a>
            </div>

            <iframe
              src={`${PDF_URL}#toolbar=1&navpanes=1&scrollbar=1`}
              title="Leitor do Diário Oficial — Edição 001/2026"
              className="h-[min(82vh,1100px)] min-h-170 w-full rounded-lg border bg-code-bg max-md:h-[72vh] max-md:min-h-130 print:h-screen print:min-h-0 print:border-0"
            />

            <p className="mt-3.5 text-center text-sm text-muted-foreground print:hidden">
              Utilize os controles do leitor para navegar pelas páginas, ajustar
              o zoom ou imprimir o documento.
            </p>
          </section>
        </PageCard>
      </Container>
    </Layout>
  );
}

export default OfficialGazettePage;
