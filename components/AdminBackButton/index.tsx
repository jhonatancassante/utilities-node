"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./index.module.css";

// Sem `onClick`, é um link para `href` (por padrão, o painel administrativo).
// Com `onClick`, vira um botão, para voltar por histórico.
function AdminBackButton({
  href = "/admin",
  label = "Voltar ao painel administrativo",
  onClick,
}: {
  href?: string;
  label?: string;
  onClick?: () => void;
}) {
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    function updatePosition() {
      const button = document.querySelector("[data-admin-back-button]");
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

  const className = `${styles.button} ${isStuck ? styles.stuck : ""}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={className}
        aria-label={label}
        title={label}
        data-admin-back-button
      >
        <i className="fas fa-arrow-left" aria-hidden="true"></i>
      </button>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      aria-label={label}
      title={label}
      data-admin-back-button
    >
      <i className="fas fa-arrow-left" aria-hidden="true"></i>
    </Link>
  );
}

export default AdminBackButton;
