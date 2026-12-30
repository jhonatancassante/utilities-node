"use client";

// O menu das telas estreitas, em um painel que abre pela esquerda.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { MenuProps } from "./MainMenu.tsx";

const ROW_CLASS =
  "h-auto min-h-11 w-full justify-start gap-3 px-3 py-2 text-left whitespace-normal";

function MobileMenu({
  links,
  groups,
  authLinks,
  pathname,
}: MenuProps & { authLinks: MenuProps["links"] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [home, ...rest] = links;

  // O painel não existe nas telas largas (`lg`, em styles/globals.css).
  useEffect(() => {
    const wideScreen = window.matchMedia("(min-width: 901px)");
    const close = () => setIsOpen(false);
    wideScreen.addEventListener("change", close);
    return () => wideScreen.removeEventListener("change", close);
  }, []);

  function renderLink(href: string, children: ReactNode) {
    const isCurrent = pathname === href;

    return (
      <li key={href}>
        <Link
          href={href}
          onClick={() => setIsOpen(false)}
          aria-current={isCurrent ? "page" : undefined}
          className={cn(
            buttonVariants({ variant: isCurrent ? "secondary" : "ghost" }),
            ROW_CLASS,
          )}
        >
          {children}
        </Link>
      </li>
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="hover:bg-white/15 hover:text-header-text aria-expanded:bg-white/15 aria-expanded:text-header-text lg:hidden dark:hover:bg-white/15"
            aria-label="Abrir menu"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Principal" className="overflow-y-auto px-3 pb-5">
          <ul className="grid gap-1">
            {home && renderLink(home.href, home.label)}
            {groups.map(({ href, label, allLabel, items }) => (
              <Collapsible
                key={href}
                render={<li />}
                defaultOpen={pathname.startsWith(href)}
              >
                <CollapsibleTrigger
                  render={
                    <Button
                      variant="ghost"
                      className={cn(ROW_CLASS, "justify-between")}
                    />
                  }
                >
                  {label}
                  <ChevronDown className="transition-transform group-aria-expanded/button:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent
                  render={<ul />}
                  className="mt-1 ml-3 grid gap-1 border-l pl-2"
                >
                  {items.map(
                    ({
                      slug,
                      href: itemHref,
                      icon: Icon,
                      title,
                      isAvailable,
                    }) =>
                      isAvailable === false ? (
                        <li
                          key={slug}
                          className="flex min-h-11 items-center gap-3 px-3 text-sm text-muted-foreground"
                        >
                          <Icon className="size-4 shrink-0" />
                          {title}
                          <Badge variant="secondary">Em breve</Badge>
                        </li>
                      ) : (
                        renderLink(
                          itemHref,
                          <>
                            <Icon className="text-primary" />
                            {title}
                          </>,
                        )
                      ),
                  )}
                  {renderLink(href, allLabel)}
                </CollapsibleContent>
              </Collapsible>
            ))}
            {[...rest, ...authLinks].map((link) =>
              renderLink(link.href, link.label),
            )}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export default MobileMenu;
