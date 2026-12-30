import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader, { type PageHeaderProps } from "@/components/PageHeader";
import { buttonVariants } from "@/components/ui/button";

// Moldura estreita das telas de conta e da página não encontrada.
function AuthCard({
  children,
  showBreadcrumb,
  ...header
}: PageHeaderProps & {
  children?: ReactNode;
  showBreadcrumb?: boolean;
}) {
  return (
    <Layout showBreadcrumb={showBreadcrumb}>
      <Container>
        <PageCard className="max-w-125 text-center">
          <PageHeader {...header} />
          {children}
        </PageCard>
      </Container>
    </Layout>
  );
}

// Texto do resultado de uma ação, lido em voz alta quando muda.
export function AuthMessage({ children }: { children: ReactNode }) {
  return (
    <div
      className="grid gap-3.5 text-md leading-relaxed wrap-anywhere"
      aria-live="polite"
    >
      {children}
    </div>
  );
}

export function AuthHint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

// Um ou mais `AuthLink`, no fim do cartão.
export function AuthActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2.5 max-xs:flex-col">
      {children}
    </div>
  );
}

export function AuthLink(props: ComponentProps<typeof Link>) {
  return <Link className={buttonVariants({ variant: "outline" })} {...props} />;
}

export default AuthCard;
