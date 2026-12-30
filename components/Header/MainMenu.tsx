"use client";

// O menu das telas largas.
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export type MenuLink = { href: string; label: string };

export type MenuGroup = MenuLink & {
  allLabel: string;
  items: readonly {
    slug: string;
    href: string;
    icon: LucideIcon;
    title: string;
    description: string;
    isAvailable?: boolean;
  }[];
};

export type MenuProps = {
  links: MenuLink[];
  groups: MenuGroup[];
  pathname: string;
};

// O cabeçalho é escuro nos dois temas.
const TOP_ITEM_CLASS =
  "hover:bg-white/15 focus:bg-white/15 data-popup-open:bg-white/15 data-popup-open:hover:bg-white/15 data-[active=true]:bg-white/15 data-[active=true]:hover:bg-white/15 data-[active=true]:focus:bg-white/15";

function MainMenu({ links, groups, pathname }: MenuProps) {
  const [home, ...rest] = links;

  return (
    <NavigationMenu aria-label="Principal" className="max-lg:hidden">
      <NavigationMenuList className="gap-1">
        {home && <TopLink {...home} pathname={pathname} />}
        {groups.map(({ href, label, allLabel, items }) => (
          <NavigationMenuItem key={href}>
            <NavigationMenuTrigger
              className={TOP_ITEM_CLASS}
              data-active={pathname.startsWith(href)}
            >
              {label}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid max-h-[calc(100dvh-7rem)] w-190 max-w-[calc(100vw-2rem)] grid-cols-2 gap-1 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.slug}>
                    {item.isAvailable === false ? (
                      <div
                        className="flex items-start gap-3 rounded-sm p-2 text-sm"
                        aria-disabled="true"
                      >
                        <ItemContent {...item} />
                      </div>
                    ) : (
                      <NavigationMenuLink
                        render={<Link href={item.href} />}
                        closeOnClick
                        active={pathname === item.href}
                        data-active={pathname === item.href}
                        className="h-full items-start gap-3"
                      >
                        <ItemContent {...item} />
                      </NavigationMenuLink>
                    )}
                  </li>
                ))}
                <li className="col-span-2 border-t pt-1">
                  <NavigationMenuLink
                    render={<Link href={href} />}
                    closeOnClick
                    active={pathname === href}
                    data-active={pathname === href}
                    className="justify-center font-medium text-primary"
                  >
                    {allLabel}
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        {rest.map((link) => (
          <TopLink key={link.href} {...link} pathname={pathname} />
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function TopLink({ href, label, pathname }: MenuLink & { pathname: string }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink
        render={<Link href={href} />}
        active={pathname === href}
        data-active={pathname === href}
        className={cn(navigationMenuTriggerStyle(), TOP_ITEM_CLASS)}
      >
        {label}
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
}

function ItemContent({
  icon: Icon,
  title,
  description,
  isAvailable,
}: MenuGroup["items"][number]) {
  return (
    <>
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <span className="grid gap-0.5">
        <span className="flex items-center gap-2 font-medium">
          {title}
          {isAvailable === false && <Badge variant="secondary">Em breve</Badge>}
        </span>
        <span className="line-clamp-2 text-xs leading-normal text-muted-foreground">
          {description}
        </span>
      </span>
    </>
  );
}

export default MainMenu;
