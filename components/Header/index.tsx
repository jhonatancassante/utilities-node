"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Wrench } from "lucide-react";
import { cn } from "cn";

import ThemeToggle from "@/components/ThemeToggle";
import { buttonVariants } from "@/components/ui/button";
import {
  getVisibleEntertainmentApps,
  ENTERTAINMENT_BASE_PATH,
} from "@/configs/entertainment.ts";
import site from "@/configs/site.ts";
import { tools, TOOLS_BASE_PATH } from "@/configs/tools.ts";
import useUser from "@/hooks/use-user.ts";
import { showError } from "@/lib/client/feedback.ts";
import { REMEMBERED_USER_KEY } from "@/lib/client/remembered-user.ts";
import session from "@/lib/client/session.ts";
import AccountMenu from "./AccountMenu.tsx";
import MainMenu, { type MenuLink, type MenuProps } from "./MainMenu.tsx";
import MobileMenu from "./MobileMenu.tsx";

const AUTH_LINKS: MenuLink[] = [
  { href: "/login", label: "Entrar" },
  { href: "/signup", label: "Criar conta" },
];

function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, expectedUser, isLoading, clearUser, refreshUser } = useUser();
  const isVisitor = !isLoading && user === null;

  // Entrar ou sair em outra aba muda o usuário lembrado, e o navegador avisa as
  // demais: elas perguntam ao servidor quem está conectado agora.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      // Sem `key`, o navegador apagou todos os dados do site.
      if (event.key === REMEMBERED_USER_KEY || event.key === null) {
        refreshUser();
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [refreshUser]);

  const menu: MenuProps = {
    pathname,
    links: [
      { href: "/", label: "Início" },
      ...(pathname === "/status" ? [{ href: "/status", label: "Status" }] : []),
    ],
    groups: [
      {
        href: TOOLS_BASE_PATH,
        label: "Ferramentas",
        allLabel: "Ver todas as ferramentas",
        items: tools.filter(
          (tool) =>
            !tool.requiredFeature ||
            expectedUser?.features.includes(tool.requiredFeature),
        ),
      },
      {
        href: ENTERTAINMENT_BASE_PATH,
        label: "Entretenimento",
        allLabel: "Ver todo o entretenimento",
        items: getVisibleEntertainmentApps(expectedUser),
      },
    ],
  };

  async function handleLogout() {
    try {
      await session.logout();
      await clearUser();
      router.push("/login");
    } catch (error) {
      showError(error);
    }
  }

  return (
    // Fundo escuro nos dois temas: o contorno do foco precisa ser claro aqui.
    <header className="sticky top-0 z-40 flex h-[clamp(64px,9vw,76px)] w-full items-center bg-linear-120 from-header-grad-start to-header-grad-end px-[clamp(16px,2.5vw,28px)] shadow-sm [--ring:var(--ring-on-dark)] print:hidden">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-6 text-header-text max-lg:gap-3">
        <MobileMenu {...menu} authLinks={isVisitor ? AUTH_LINKS : []} />

        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-3 rounded-md font-heading text-[clamp(1.1rem,2vw+0.6rem,1.4rem)] font-semibold tracking-[0.02em] max-lg:mr-auto"
        >
          <Wrench className="size-6" />
          <span>{site.name}</span>
        </Link>

        <MainMenu {...menu} />

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {isVisitor && (
            <>
              {AUTH_LINKS.map(({ href, label }, index) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    buttonVariants({ variant: index ? "secondary" : "ghost" }),
                    "px-4 max-lg:hidden",
                    !index &&
                      "hover:bg-white/15 hover:text-header-text dark:hover:bg-white/15",
                  )}
                >
                  {label}
                </Link>
              ))}
              <ThemeToggle />
            </>
          )}
          {user && <AccountMenu user={user} onLogout={handleLogout} />}
        </div>
      </div>
    </header>
  );
}

export default Header;
