import type { ComponentProps } from "react";

import TextField from "@/components/TextField";

// Campo numérico: TextField com `type="number"`.
function NumberField(props: ComponentProps<typeof TextField>) {
  return <TextField {...props} type="number" />;
}

export default NumberField;
