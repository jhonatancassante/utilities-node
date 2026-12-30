import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Aviso fixo no fim da página: deixa claro que a ferramenta é não oficial,
// de quem são as marcas e quais são as regras de uso da ficha.
function AboutNotice() {
  return (
    <section
      className="mx-auto mb-6 w-[calc(100%-2rem)] max-w-215"
      aria-labelledby="about-notice-title"
    >
      <h2 id="about-notice-title" className="sr-only">
        Sobre esta ferramenta
      </h2>
      <Accordion className="rounded-xl bg-card px-5 shadow-xs ring-1 ring-foreground/10">
        <AccordionItem value="about">
          <AccordionTrigger>
            Sobre esta ferramenta e regras de uso
          </AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground [&_a]:text-primary">
            <p>
              Ferramenta gratuita e <strong>não oficial</strong> de apoio a quem
              joga Tormenta20. Ela não é afiliada, aprovada nem endossada pela
              Jambô Editora. Tormenta20 e Jambô Editora são marcas da Jambô
              Editora Ltda. As regras seguem o livro Tormenta20 — Edição Jogo do
              Ano, versão 1.3, e o site não substitui o livro: as descrições são
              resumos para consulta durante a criação.
            </p>
            <ul className="mb-4 list-disc space-y-1 pl-5">
              <li>
                Qualquer pessoa pode criar a ficha, baixar o PDF e exportar ou
                importar o arquivo JSON, sem conta.
              </li>
              <li>
                Sem conta, a ficha pronta fica guardada só neste navegador, como
                rascunho, e some se os dados do navegador forem apagados.
              </li>
              <li>
                Com conta, é possível salvar até 10 personagens, de até 1 MB
                cada. Só você vê os personagens da sua conta, e você pode
                excluí-los quando quiser.
              </li>
              <li>
                Só é possível importar arquivos JSON exportados por esta
                ferramenta.
              </li>
            </ul>
            <p>
              Termos da editora:{" "}
              <a
                href="https://jamboeditora.com.br/licenca-aberta/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Licença Aberta da Jambô (abre em nova aba)
              </a>
              .
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}

export default AboutNotice;
