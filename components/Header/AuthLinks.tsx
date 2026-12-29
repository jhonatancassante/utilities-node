// Links "Criar conta" e "Entrar" exibidos quando não há usuário logado.
import Link from "next/link";

import styles from "./index.module.css";

// Com `asListItems`, cada link vem dentro de um `<li>` (menu mobile).
function AuthLinks({
  onNavigate,
  asListItems = false,
}: {
  onNavigate: () => void;
  asListItems?: boolean;
}) {
  const links = [
    <Link
      key="signup"
      href="/signup"
      className={styles.signupLink}
      onClick={onNavigate}
    >
      <i className="fas fa-user-plus" aria-hidden="true"></i>
      Criar conta
    </Link>,
    <Link
      key="login"
      href="/login"
      className={styles.loginLink}
      onClick={onNavigate}
    >
      <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
      Entrar
    </Link>,
  ];

  if (!asListItems) {
    return links;
  }

  return links.map((link) => (
    <li key={link.key} className={styles.mobileSignup}>
      {link}
    </li>
  ));
}

export default AuthLinks;
