/*
  ROTEIRO DO CLIPE. Os textos que aparecem na tela estão todos aqui.
  A música tem 100 batidas por minuto: c(3) é o compasso 3, c(3, 2) é a batida 2 dele.
  O drop principal (3:22) é o compasso 84. Para trocar uma frase, mude só o texto entre aspas.
*/
(() => {
  const c = (compasso, batida = 0) => 1.14 + compasso * 2.4 + batida * .6;
  const ROSA = "#ff8fd8", GELO = "#d9f3fb", SANGUE = "#ff5a64", OURO = "#ffd79a", VERDE = "#a8ffe0";

  // [quando, texto, jeito de entrar, lugar, quanto dura, cor]
  const textos = [
    [.75, "Spike plantada", "letras", "baixo", 2],
    // abertura, quase em silencio
    [c(1), "Ananda", "flutua", "baixo", 2.2], [c(2), "essa música", "flutua", "baixo", 2.2], [c(3), "é toda sua", "flutua", "baixo", 2.2],
    [c(4), "A cidade dormiu", "flutua", "baixo", 4.4], [c(6), "a noite acordou", "letras", "baixo", 4.4],
    [c(8), "e ela já sabe", "flutua", "baixo", 2.3], [c(9), "quem chegou", "gira", "baixo", 2.3],
    [c(10), "apaga a luz", "flutua", "meio", 2.3], [c(11), "e olha", "eco", "meio", 2.2],
    // Jett
    [c(12), "Jett", "corta", "topo", 2.3, GELO], [c(13), "corta o vento", "corta", "topo", 2.3, GELO],
    [c(14), "cinco lâminas", "corta", "baixo", 2.3, GELO], [c(15), "cinco acertos", "corta", "baixo", 2.2, GELO],
    // Clove
    [c(16), "Clove", "gira", "topo", 2.3, ROSA], [c(17), "nem a morte segura", "flutua", "topo", 2.3, ROSA],
    [c(18), "cai", "cai", "baixo", 1.1, ROSA], [c(18, 2), "levanta", "gira", "baixo", 1.1, ROSA], [c(19), "e volta pior", "eco", "baixo", 2.2, ROSA],
    // Hush
    [c(20), "Hush", "letras", "meio", 2.3], [c(21), "tirou o chão", "cai", "meio", 2.3],
    [c(22), "calou o mapa", "gira", "baixo", 2.3], [c(23), "inteiro", "eco", "baixo", 2.3],
    [c(24), "Elas são boas", "letras", "baixo", 2.3, VERDE], [c(25), "muito boas", "gira", "baixo", 2.3, VERDE],
    [c(26), "Só que", "bate", "baixo", 1.1], [c(26, 2), "nenhuma", "bate", "baixo", 1.15],
    [c(27), "chega perto", "flutua", "meio", 2.2],
    // primeiro refrao
    [c(28), "de você", "glitch", "baixo", 2.3, SANGUE], [c(29), "sem chance", "bate", "baixo", 2.2],
    [c(30), "bonita", "corta", "baixo", 2.3], [c(31), "e perigosa", "glitch", "baixo", 2.2, SANGUE],
    [c(32), "sente o grave", "eco", "topo", 2.3, ROSA], [c(33), "aumenta", "bate", "topo", 1.1, ROSA], [c(33, 2), "mais", "bate", "topo", 1.1, ROSA],
    [c(34), "sem freio", "corta", "meio", 2.3], [c(35), "sem", "bate", "meio", 1.1], [c(35, 2), "volta", "bate", "meio", 1.1],
    [c(36), "flor", "gira", "baixo", 2.3, SANGUE], [c(37), "com espinho", "cai", "baixo", 2.2, SANGUE],
    [c(38), "um olhar", "flutua", "baixo", 2.3], [c(39), "e acabou", "glitch", "baixo", 2.2],
    [c(43), "agora", "flutua", "meio", 2.2],
    // primeiro drop
    [c(45), "Ananda", "esteira", "cheio", 2.2], [c(46), "acelera", "eco", "meio", 2.3], [c(47), "acelera", "glitch", "meio", 2.2, SANGUE],
    [c(48), "chuva", "cai", "baixo", 1.1, GELO], [c(48, 2), "de lâmina", "corta", "baixo", 1.1, GELO], [c(49), "e nem suou", "bate", "baixo", 2.2],
    [c(50), "de novo", "eco", "topo", 2.2, ROSA], [c(51), "pisca e perde", "flutua", "meio", 2.2],
    // o refrao cresce
    [c(52), "catedral", "letras", "baixo", 2.3, OURO], [c(53), "nenhuma é tão alta", "gira", "baixo", 2.2, OURO],
    [c(54), "coroa", "bate", "baixo", 2.3, OURO], [c(55), "sem pedir", "corta", "baixo", 2.2, OURO],
    [c(56), "feita de noite", "glitch", "baixo", 2.2], [c(57), "e de neon", "glitch", "baixo", 2.2, ROSA],
    [c(58), "estilo", "esteira", "cheio", 2.3], [c(59), "e mira", "bate", "meio", 2.2, SANGUE],
    // parte calma
    [c(60), "shh", "flutua", "meio", 2.3], [c(61), "tem gente que entra", "flutua", "meio", 4.4],
    [c(63), "e tem gente", "flutua", "baixo", 2.3], [c(64), "que muda o ar", "flutua", "baixo", 4.4],
    [c(66), "você é dessas", "gira", "baixo", 4.4, SANGUE],
    // um contra cinco
    [c(68), "Último round", "letras", "baixo", 2.3], [c(69), "uma contra cinco", "bate", "baixo", 2.3, SANGUE],
    [c(70), "um", "bate", "baixo", 2.2], [c(71), "dois", "bate", "baixo", 2.2], [c(72), "três", "bate", "baixo", 2.2],
    [c(73), "quatro", "bate", "baixo", 2.2], [c(74), "cinco", "glitch", "baixo", 2.2, SANGUE],
    [c(76), "Faltou a Spike", "letras", "baixo", 2.3], [c(77), "ela não espera", "glitch", "baixo", 2.2, SANGUE],
    [c(82), "Segura", "cai", "baixo", 2.2],
    [c(83, 0), "3", "bate", "baixo", .5], [c(83, 1), "2", "bate", "baixo", .5], [c(83, 2), "1", "bate", "baixo", .5],
    // BOOM
    [c(85), "Ananda", "glitch", "baixo", 2.2],
    [c(86, 0), "a mais", "bate", "baixo", 1.1], [c(86, 2), "estilosa", "bate", "baixo", 1.1, ROSA],
    [c(87, 0), "do servidor", "bate", "baixo", 1.1], [c(87, 2), "inteiro", "bate", "baixo", 1.1, ROSA],
    [c(89), "rainha", "corta", "baixo", 1.1, OURO], [c(89, 2), "da noite", "corta", "baixo", 1.1, OURO],
    [c(90), "aura", "eco", "baixo", 2.2, OURO], [c(91), "infinita", "glitch", "baixo", 2.2, ROSA],
    [c(92), "Vitória", "bate", "baixo", 3.4], [c(93, 2), "A noite é sua, Ananda", "flutua", "baixo", 999]
  ];

  // [quando, forma das partículas, duração da transformação]
  const formas = [
    [0, "spike", .01], [c(4), "lua", 1.6], [c(6), "morcego", 1.2], [c(8), "olho", 1.2], [c(10), "galaxia", 1.2],
    [c(12), "vento", .8], [c(14), "leque", .7], [c(16), "borboleta", .8], [c(18), "trevo", .7],
    [c(20), "armas", .8], [c(22), "orbe", .8], [c(24), "cristal", .8], [c(27), "poeira", 1.3],
    [c(28), "caveira", .5], [c(30), "adaga", .6], [c(32), "grave", .6], [c(34), "tunel", .5], [c(36), "rosa", .7], [c(38), "olho", .6]
  ];
  // montagens: uma forma por batida
  const palavras1 = ["estilo", "atitude", "mistério", "mira", "perigo", "presença", "classe", "veneno", "calma", "caos", "sombra", "brilho"];
  const pool1 = ["vento", "borboleta", "armas", "caveira", "adaga", "trevo", "coroa", "olho", "lua", "tunel", "morcego", "cristal"];
  palavras1.forEach((p, i) => { textos.push([c(40, i), p, "bate", "meio", .57]); formas.push([c(40, i), pool1[i], .28]); });
  formas.push([c(43), "poeira", .9], [c(44), "nome", .4], [c(45), "vento", .5], [c(46), "tunel", .5], [c(48), "leque", .5], [c(50), "grave", .5], [c(51), "poeira", .8],
    [c(52), "rosacea", .5], [c(54), "coroa", .5], [c(56), "morcego", .4], [c(57), "borboleta", .4], [c(58), "vento", .4], [c(59), "caveira", .4],
    [c(60), "galaxia", 2.2], [c(63), "lua", 2], [c(66), "rosa", 2], [c(68), "armas", .8], [c(70), "caveira", .6], [c(75), "coroa", .4], [c(76), "bomba", .6]);
  const palavras2 = ["fria", "rápida", "gótica", "letal", "elegante", "sombria", "única", "rara", "intensa", "afiada", "noturna", "lendária"];
  const pool2 = ["rosa", "vento", "lua", "caveira", "coroa", "morcego", "cristal", "trevo", "tunel", "leque", "olho", "rosacea"];
  palavras2.forEach((p, i) => { textos.push([c(78, i), p, "bate", "meio", .57]); formas.push([c(78, i), pool2[i], .28]); });
  ["bomba", "caveira", "adaga", "borboleta", "armas", "coroa", "orbe", "tunel"].forEach((f, i) => formas.push([c(81, i / 2), f, .2])); // dobra a velocidade
  textos.push([c(81), "não pisca", "esteira", "cheio", 2.2]);
  formas.push([c(82), "bomba", .4], [c(84) + .75, "retrato", 1.25], [c(88), "nome", .5], [c(89), "rosacea", .5], [c(90), "coroa", .5], [c(91), "retrato", .6]);
  textos.sort((a, b) => a[0] - b[0]);

  window.ROTEIRO = {
    convite: "Ananda, a Spike está pronta.", botao: "Plantar a Spike", dica: "Aumenta o som", deNovo: "Ver de novo",
    textos, formas,
    // cobre a tela um instante antes da mudanca
    viradas: [
      [c(4), "fumaca"], [c(8), "portas"], [c(12), "talho"], [c(14), "persiana"], [c(16), "fumaca"], [c(18), "grade"], [c(20), "portas"], [c(22), "mira"], [c(24), "vidro"],
      [c(28), "talho"], [c(30), "persiana"], [c(32), "grade"], [c(34), "mira"], [c(36), "fumaca"], [c(38), "portas"], [c(40), "vidro"],
      [c(44), "vidro"], [c(46), "mira"], [c(48), "talho"], [c(50), "persiana"], [c(52), "portas"], [c(54), "grade"], [c(56), "vidro"], [c(58), "talho"],
      [c(60), "fumaca"], [c(68), "portas"], [c(70), "mira"], [c(76), "persiana"], [c(78), "vidro"], [c(82), "mira"],
      [c(88), "talho"], [c(89), "portas"], [c(90), "grade"], [c(91), "vidro"]
    ],
    // placar de abates no canto: [quando, quem caiu]
    abates: [[c(28, 1), "tédio"], [c(28, 3), "sono"], [c(29, 1), "mau humor"], [c(29, 3), "segunda-feira"],
      [c(70), "medo"], [c(71), "dúvida"], [c(72), "inveja"], [c(73), "drama"], [c(74), "rotina"]],
    // faixa vermelha que atravessa a tela
    faixas: [[c(75), "Ace"], [c(88), "Perfeito"]],
    DROP1: c(44), BOOM: c(84), FIM: c(92), BOTAO_FINAL: c(94, 2), c
  };
})();
