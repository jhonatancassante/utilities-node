import SocialIcon from "@/components/SocialIcon";

const SOCIAL_LINKS = [
  {
    network: "github",
    href: "https://github.com/jhonatancassante",
    label: "GitHub de Jhonatan Cassante",
  },
  {
    network: "instagram",
    href: "https://www.instagram.com/jhonatancassante/",
    label: "Instagram de Jhonatan Cassante",
  },
] as const;

function Footer() {
  return (
    <footer className="mt-auto flex w-full flex-col items-center gap-3 bg-footer-bg px-5 py-7.5 text-center transition-colors duration-300 print:hidden">
      <div className="flex justify-center gap-0.5">
        {SOCIAL_LINKS.map(({ network, href, label }) => (
          <a
            key={network}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-2 inline-flex size-11 items-center justify-center transition hover:-translate-y-0.5 hover:text-primary"
            aria-label={label}
          >
            <SocialIcon network={network} />
          </a>
        ))}
      </div>
      <div className="text-sm font-medium text-muted-foreground">
        © {new Date().getFullYear()} Jhonatan Cassante. Todos os direitos
        reservados.
      </div>
      <a
        href="https://www.flaticon.com/br/icones-gratis/servicos-de-utilidade-publica"
        title="serviços de utilidade pública ícones"
        className="-my-3.5 py-3.5 text-xs text-muted-foreground transition hover:text-primary hover:underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        Ícones por Maan Icons - Flaticon
      </a>
    </footer>
  );
}

export default Footer;
