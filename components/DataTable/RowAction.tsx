import Link from "next/link";
import { Eye, Pencil } from "lucide-react";
import styles from "./index.module.css";

export default function RowAction({
  href,
  editable = false,
}: {
  href: string;
  editable?: boolean;
}) {
  return (
    <Link className={styles.actionLink} href={href}>
      {editable ? <Pencil /> : <Eye />} {editable ? "Editar" : "Visualizar"}
    </Link>
  );
}
