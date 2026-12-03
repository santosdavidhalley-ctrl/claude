/* ==========================================================================
   CONFIGURAÇÃO DA LOJA: Fonte das Relíquias
   --------------------------------------------------------------------------
   É o arquivo que você edita para atualizar o site: WhatsApp, Instagram,
   produtos, preços e textos do rodapé. O resto do site lê daqui.

   Regra da casa: nada aqui foi inventado como fato. O que veio do Instagram
   da loja está marcado como REAL. O que precisa de confirmação está marcado
   como CONFIRMAR.
   ========================================================================== */
window.SITE_CONFIG = {

  loja: {
    nome: "Fonte das Relíquias",                 // REAL (Instagram)
    cidade: "São Luís, MA",                      // REAL (bio)
    instagram: "fontedasreliquiass",             // REAL (perfil)
    descricao: "Especialistas em camisas de time, atuais e retrôs." // REAL (bio)
  },

  whatsapp: {
    // REAL: link da bio do Instagram. Abre a conversa com a loja.
    link: "https://wa.me/message/WOGRCMU2C3PYA1",

    // CONFIRMAR: número com país + DDD, só dígitos (ex.: "5598999999999").
    // Com o número preenchido, cada botão abre o WhatsApp JÁ com a mensagem
    // escrita (camisa + tamanho). Sem ele, o site usa o link acima e copia a
    // mensagem para o visitante colar na conversa.
    telefone: ""
  },

  // Crédito do rodapé. Deixe vazio para não mostrar.
  desenvolvedor: "",

  // Aviso das imagens ilustrativas (vitrine e provador foram geradas por IA,
  // com camisas sem escudos). Quando trocar por fotos reais, deixe "".
  avisoImagens: "As imagens da vitrine e do provador são ilustrações.",

  /* ---- Produto em destaque (topo do site) ------------------------------ */
  destaque: {
    nome: "Flamengo 1981",                       // CONFIRMAR se está no estoque
    linha2: "Retrô Listrada",
    descricao: "Listras largas e gola em V branca. A camisa que todo rubro-negro reconhece de longe.",
    preco: null,                                 // ex.: 189.9  (null mostra "Consulte")
    tamanhos: ["P", "M", "G", "GG", "XGG"]
  },

  /* ---- Provador (as 5 camisas do arco) ---------------------------------
     modelo: arquivo em assets/provador/modelo-N.webp
     camisa: arquivo em assets/provador/camisa-N.webp
     cores: as cores do uniforme (bolinhas do card de compra)               */
  provador: [
    { nome: "Flamengo 1981",   tipo: "Retrô",   preco: null, modelo: 1, camisa: 1,
      cores: [["Vermelho", "#d3202a"], ["Preto", "#17171a"], ["Branco", "#f2f2ee"]] },
    { nome: "Vasco 2000",      tipo: "Retrô",   preco: null, modelo: 2, camisa: 2,
      cores: [["Preto", "#151517"], ["Branco", "#f3f3f0"], ["Vermelho", "#c8242c"]] },
    { nome: "Lazio 99/00",     tipo: "Retrô",   preco: null, modelo: 3, camisa: 3,
      cores: [["Celeste", "#79b8e8"], ["Preto", "#151517"], ["Branco", "#f3f3f0"]] },
    { nome: "Barcelona 05/06", tipo: "Retrô",   preco: null, modelo: 4, camisa: 4,
      cores: [["Grená", "#8e1c3a"], ["Azul", "#23439a"], ["Marinho", "#1b2440"]] },
    { nome: "Brasil 2026",     tipo: "Seleção", preco: null, modelo: 5, camisa: 5,
      cores: [["Amarelo", "#f2d21b"], ["Verde", "#1f8f3a"]] }
  ],

  /* ---- Disponíveis (catálogo) ------------------------------------------
     Fotos recortadas dos posts do Instagram da loja (assets/acervo/).
     CONFIRMAR nomes, temporadas e se ainda estão em estoque.
     categorias: "retro", "atual", "selecao"                               */
  catalogo: [
    { id: "vasco-2000",     nome: "Vasco 2000",          detalhe: "Retrô, faixa diagonal",   categorias: ["retro"],            preco: null },
    { id: "lazio-1999",     nome: "Lazio 1999/00",       detalhe: "Retrô, celeste",          categorias: ["retro"],            preco: null },
    { id: "franca-2006",    nome: "França 2006",         detalhe: "Retrô, camisa 10",        categorias: ["retro", "selecao"], preco: null },
    { id: "barcelona-2005", nome: "Barcelona 2005/06",   detalhe: "Retrô, camisa 10",        categorias: ["retro"],            preco: null },
    { id: "brasil-2026",    nome: "Brasil 2026",         detalhe: "Atual, amarela",          categorias: ["atual", "selecao"], preco: null },
    { id: "flamengo-2025",  nome: "Flamengo 2025/26",    detalhe: "Atual, vermelha",         categorias: ["atual"],            preco: null },
    { id: "chelsea-2025",   nome: "Chelsea 2025/26",     detalhe: "Atual, edição preta",     categorias: ["atual"],            preco: null },
    { id: "vasco-2025",     nome: "Vasco 2025/26",       detalhe: "Atual, amarela",          categorias: ["atual"],            preco: null }
  ]
};
