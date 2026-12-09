import styles from "./index.module.css";

// Aviso fixo no fim da página: deixa claro que a ferramenta é não oficial,
// de quem são as marcas e quais são as regras de uso da ficha.
function AboutNotice() {
  return (
    <section className={styles.notice} aria-label="Sobre esta ferramenta">
      <details>
        <summary>Sobre esta ferramenta e regras de uso</summary>
        <div className={styles.content}>
          <p>
            Ferramenta gratuita e <strong>não oficial</strong> de apoio a quem
            joga Tormenta20. Ela não é afiliada, aprovada nem endossada pela
            Jambô Editora. Tormenta20 e Jambô Editora são marcas da Jambô
            Editora Ltda. As regras seguem o livro Tormenta20 — Edição Jogo do
            Ano, versão 1.3, e o site não substitui o livro: as descrições são
            resumos para consulta durante a criação.
          </p>
          <ul>
            <li>
              Qualquer pessoa pode criar a ficha, baixar o PDF e exportar ou
              importar o arquivo JSON, sem conta.
            </li>
            <li>
              Sem conta, a ficha pronta fica guardada só neste navegador, como
              rascunho, e some se os dados do navegador forem apagados.
            </li>
            <li>
              Com conta, é possível salvar até 10 personagens, de até 1 MB cada.
              Só você vê os personagens da sua conta, e você pode excluí-los
              quando quiser.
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
        </div>
      </details>
    </section>
  );
}

export default AboutNotice;
