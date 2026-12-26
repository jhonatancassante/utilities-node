// Guarda se a certidão foi emitida pelos dados atualizados ou pelos anuais. As
// certidões antigas ficam nulas: não há como saber de qual base saíram.
export const up = (pgm) => {
  pgm.addColumns("certificates", { is_updated: { type: "boolean" } });
};

export const down = false;
