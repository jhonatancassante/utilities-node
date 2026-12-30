"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import Hint from "@/components/Hint";
import {
  Breadcrumb as BreadcrumbNav,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildBreadcrumb } from "@/lib/client/breadcrumb.ts";

function Breadcrumb() {
  const [home, ...rest] = buildBreadcrumb(usePathname());
  const current = rest.at(-1);

  if (!home || !current) {
    return null;
  }

  // Ficam à vista o início, a página atual e a anterior; o resto vai para o menu.
  const parent = rest.at(-2);
  const hiddenItems = rest.slice(0, -2);

  return (
    <BreadcrumbNav className="mt-4.5 -mb-3.5 w-[min(calc(100%-48px),1280px)] max-sm:mt-3.5 max-sm:-mb-2.5 max-sm:w-[calc(100%-32px)] print:hidden">
      <BreadcrumbList>
        {[home, parent].map(
          (item) =>
            item && (
              <Fragment key={item.href}>
                {item === parent && hiddenItems.length > 0 && (
                  <>
                    <BreadcrumbItem>
                      <DropdownMenu>
                        <Hint label="Mostrar páginas intermediárias">
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" />}
                            aria-label="Mostrar páginas intermediárias"
                          >
                            <BreadcrumbEllipsis />
                          </DropdownMenuTrigger>
                        </Hint>
                        <DropdownMenuContent className="w-auto">
                          {hiddenItems.map(({ href, label }) => (
                            <DropdownMenuItem
                              key={href}
                              render={<Link href={href} />}
                            >
                              {label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                  </>
                )}
                <BreadcrumbItem>
                  {/* O respiro dá 44 px de toque sem aumentar a linha. */}
                  <BreadcrumbLink
                    className="-my-3.5 py-3.5 wrap-anywhere"
                    render={<Link href={item.href} />}
                  >
                    {item.label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ),
        )}
        <BreadcrumbItem>
          <BreadcrumbPage className="font-medium wrap-anywhere">
            {current.label}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </BreadcrumbNav>
  );
}

export default Breadcrumb;
