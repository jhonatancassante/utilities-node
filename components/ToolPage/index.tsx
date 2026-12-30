"use client";

// Estrutura comum de toda página de ferramenta: Layout, título e
// descrição vindos do registro em configs/tools.ts.
import type { ReactNode } from "react";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader from "@/components/PageHeader";
import { getToolBySlug } from "@/configs/tools.ts";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";

function ToolPage({
  slug,
  children,
  wide = false,
}: {
  slug: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const tool = getToolBySlug(slug)!;
  useUsageTracking("tool", slug);

  return (
    <Layout>
      <Container>
        <PageCard className={wide ? "max-w-200" : undefined}>
          <PageHeader
            icon={tool.icon}
            title={tool.title}
            intro={tool.description}
          />
          {children}
        </PageCard>
      </Container>
    </Layout>
  );
}

export default ToolPage;
