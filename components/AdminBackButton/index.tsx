"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowLeft } from "lucide-react";

import Hint from "@/components/Hint";
import { buttonVariants } from "@/components/ui/button";

type AdminBackButtonProps = {
  href?: string;
  label?: string;
  onClick?: () => void;
  isSticky?: boolean;
};

// Sem `onClick`, é um link para `href` (por padrão, o painel administrativo).
// Com `onClick`, vira um botão, para voltar por histórico. `isSticky`: segue a rolagem.
function AdminBackButton({
  href = "/admin",
  label = "Voltar ao painel administrativo",
  onClick,
  isSticky = true,
}: AdminBackButtonProps) {
  const buttonRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    function updatePosition() {
      const button = buttonRef.current;
      if (!button) {
        return;
      }

      const stickyTop = Number.parseFloat(window.getComputedStyle(button).top);
      setIsStuck(button.getBoundingClientRect().top <= stickyTop + 1);
    }

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  const props = {
    ref: buttonRef,
    // Preso no topo durante a rolagem, vai para fora do cartão.
    className: cn(
      buttonVariants({ variant: "outline", size: "icon-lg" }),
      "relative z-20 -mb-10 flex rounded-full bg-card text-primary shadow-md dark:bg-card print:hidden",
      isSticky && "sticky top-[calc(clamp(64px,9vw,76px)+12px)]",
      isSticky && isStuck && "-translate-x-12 max-md:-translate-x-6",
    ),
    "aria-label": label,
  };

  return (
    <Hint label={label}>
      {onClick ? (
        <button type="button" onClick={onClick} {...props}>
          <ArrowLeft />
        </button>
      ) : (
        <Link href={href} {...props}>
          <ArrowLeft />
        </Link>
      )}
    </Hint>
  );
}

export default AdminBackButton;
