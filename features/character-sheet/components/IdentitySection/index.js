import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";

import SheetSection, {
  SheetFieldGrid,
} from "@/features/character-sheet/components/SheetSection";

function IdentitySection({ character }) {
  const { draft, actions, getFieldErrors } = character;

  return (
    <SheetSection
      step="01"
      title="Identidade"
      description="O primeiro passo de toda grande história."
    >
      <SheetFieldGrid>
        <TextField
          label="Nome do personagem"
          errorId="character-name-error"
          error={getFieldErrors("nome do personagem")[0]}
          value={draft.name}
          onChange={(event) => actions.set("name", event.target.value)}
          placeholder="Como será conhecido em Arton?"
          maxLength={80}
          aria-invalid={getFieldErrors("nome do personagem").length > 0}
        />
        <SelectField
          label="Gênero (para restrições de devoção)"
          value={draft.gender}
          onChange={(event) => actions.set("gender", event.target.value)}
        >
          <option value="">Não informado</option>
          <option value="male">Masculino</option>
          <option value="female">Feminino</option>
          <option value="other">Outro / não binário</option>
        </SelectField>
      </SheetFieldGrid>
    </SheetSection>
  );
}

export default IdentitySection;
