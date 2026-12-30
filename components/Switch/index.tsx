// Interruptor (checkbox com `role="switch"`) sem rótulo próprio: o rótulo vem
// do `<label>` que envolve o componente. As demais propriedades vão para o
// `<input>`. Para um interruptor com texto ao lado, use `CheckboxField`.
import type { ComponentProps } from "react";

import styles from "./index.module.css";

function Switch(inputProps: ComponentProps<"input">) {
  return (
    <span className={styles.switchControl}>
      <input type="checkbox" role="switch" {...inputProps} />
      <span aria-hidden="true"></span>
    </span>
  );
}

export default Switch;
