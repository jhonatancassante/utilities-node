import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

type LinkCardProps = {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  isAvailable?: boolean;
};

// Cartão que leva a outra tela, como as ferramentas.
function LinkCard({
  href,
  icon: Icon,
  title,
  description,
  isAvailable = true,
}: LinkCardProps) {
  return (
    <Item
      variant="outline"
      className={
        isAvailable
          ? "h-full flex-nowrap bg-card text-left hover:border-primary"
          : "h-full flex-nowrap bg-card text-left"
      }
      aria-disabled={isAvailable ? undefined : true}
      render={isAvailable ? <Link href={href} /> : undefined}
    >
      <ItemMedia
        variant="icon"
        className="size-10 rounded-md bg-accent text-accent-foreground"
      >
        <Icon className="size-5" />
      </ItemMedia>
      <ItemContent className="self-start">
        <ItemTitle className="line-clamp-none">{title}</ItemTitle>
        <ItemDescription className="line-clamp-none">
          {description}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {isAvailable ? (
          <ChevronRight className="size-4 text-muted-foreground" />
        ) : (
          <Badge variant="secondary">Em breve</Badge>
        )}
      </ItemActions>
    </Item>
  );
}

export default LinkCard;
