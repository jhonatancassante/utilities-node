export const originPowers = Object.freeze(
  Object.fromEntries(
    [["special-friend","Amigo Especial"],["gradual-memories","Lembranças Graduais"],["church-member","Membro da Igreja"],["blue-blood","Sangue Azul"],["fruits-of-labor","Frutos do Trabalho"],["artistic-gift","Dom Artístico"],["that-smell","Esse Cheiro..."],["weatherproof","À Prova de Tudo"],["confession","Confissão"],["social-climber","Alpinista Social"],["magic-trick","Truque de Mágica"],["pickpocket","Punguista"],["field-medic","Médico de Campo"],["inner-search","Busca Interior"],["desire-for-freedom","Desejo de Liberdade"],["educated-guess","Palpite Fundamentado"],["hearty-meal","Água no Feijão"],["exotic-culture","Cultura Exótica"],["bread-and-circuses","Pão e Circo"],["detective","Detetive"],["inheritance","Herança"],["heroic-heart","Coração Heroico"],["passage-by-ship","Passagem de Navio"],["carcass-seller","Vendedor de Carcaças"],["contact-network","Rede de Contatos"],["negotiation","Negociação"],["excavator","Escavador"],["backpacker","Mochileiro"],["jack-of-all-trades","Quebra-Galho"],["stoic","Estoico"],["old-master","Antigo Mestre"],["rustic-life","Vida Rústica"],["military-influence","Influência Militar"],["slop","Gororoba"],["hard-worker","Esforçado"]].map(([id, name]) => [
      id,
      { id, name, category: "origin" },
    ]),
  ),
);
