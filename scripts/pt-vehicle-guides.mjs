// Brasil: fichas editoriais, separadas dos parâmetros de exemplo da calculadora.
export const ptGuides={
 'byd-dolphin-mini':{
  title:'BYD Dolphin Mini GL ou GS? Autonomia, bateria e recarga',
  description:'Compare Dolphin Mini GL e GS no Brasil: 224 vs. 280 km pelo Inmetro, bateria de 30,08 vs. 38,88 kWh e recarga rápida de 30 vs. 40 kW.',
  intro:'O GS entrega 56 km a mais de autonomia no Inmetro. A diferença vem da bateria maior. As duas versões aceitam a mesma potência máxima no wallbox; no eletroposto, o GS tem um pico maior.',
  variants:[
   ['GL',30.08,224,'6,6 kW','30 kW'],
   ['GS',38.88,280,'6,6 kW','40 kW'],
  ],
  example:'Em casa, o GS consome mais energia para repor os mesmos 60% da bateria, porque a bateria é maior. Para comparar custo por quilômetro, use a mesma distância nos dois carros, não a mesma porcentagem.',
  details:[
   ['O que muda no dia a dia?', 'As duas versões têm motor de 75 cv. O ajuste do banco do motorista é manual em quatro posições no GL e elétrico em seis posições no GS. O carregamento de celular por indução é do GS.'],
   ['Qual recupera mais autonomia por parada?', 'O GS tem pico DC mais alto, mas 40 kW não é uma potência mantida do início ao fim. A faixa de bateria, a curva de recarga e o carregador também determinam o tempo.'],
  ],
  sources:[['BYD Brasil: ficha técnica GL e GS (PDF)','https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinMini_V2.pdf'],['BYD Brasil: dados de autonomia e recarga','https://www.byd.com/br/guia/primeiro-carro-automatico']]
 },
 'geely-ex5':{
  title:'Geely EX5 elétrico Pro ou Max? Autonomia, bateria e recarga',
  description:'Compare o Geely EX5 100% elétrico Pro e Max: 413 vs. 349 km pelo Inmetro, bateria de 60,22 kWh e detalhes de recarga e equipamentos.',
  intro:'No EX5 100% elétrico, o Pro tem 64 km a mais de autonomia declarada que o Max, apesar da mesma capacidade nominal de bateria. O Max acrescenta equipamentos. Estes dados não são do EX5 EM-i, que é híbrido plug-in.',
  variants:[
   ['Pro',60.22,413,'11 kW','100 kW'],
   ['Max',60.22,349,'11 kW','100 kW'],
  ],
  example:'A capacidade nominal igual dá a mesma estimativa de energia comprada para repor 60% da bateria. Isso não significa que os dois percorram a mesma distância com uma carga.',
  details:[
   ['Qual é a diferença de equipamento?', 'O Max acrescenta recursos como massagem nos bancos dianteiros e ajuste elétrico do banco do passageiro. Se a prioridade for autonomia homologada, compare os 413 km do Pro com os 349 km do Max.'],
   ['11 kW no wallbox ou 100 kW no eletroposto?', '11 kW é o limite em corrente alternada, com instalação compatível. O pico de 100 kW é da recarga rápida em corrente contínua. A Geely anuncia cerca de 20 minutos de 30% a 80% em condições adequadas.'],
  ],
  sources:[['Geely Brasil: EX5 elétrico','https://www.geelybrasil.com.br/ex5'],['Geely Brasil: diferenças entre Pro e Max','https://www.geelybrasil.com.br/geely-ex5-tecnologia-design-e-inteligencia'],['Geely Brasil: potência e tempo de recarga','https://www.geelybrasil.com.br/geely-apresenta-novidades-no-festival-interlagos-2026']]
 },
 'geely-ex2':{
  title:'Geely EX2 Pro ou Max? Autonomia e equipamentos',
  description:'EX2 Pro e Max têm 289 km pelo Inmetro, bateria de 39,4 kWh e 116 cv. Compare a recarga e veja quais equipamentos a versão Max adiciona.',
  intro:'O EX2 Max não ganha autonomia sobre o Pro: a Geely informa 289 km pelo Inmetro para ambos. As diferenças estão principalmente nos equipamentos.',
  variants:[
   ['Pro',39.4,289,'6,6 kW','70 kW'],
   ['Max',39.4,289,'6,6 kW','70 kW'],
  ],
  example:'Com a mesma bateria e a mesma tarifa, o exemplo de recarga custa igual nas duas versões. A diferença de acabamento não aumenta a quantidade de energia que cabe na bateria.',
  details:[
   ['O que o Max acrescenta?', 'Piloto automático adaptativo (ACC), frenagem autônoma de emergência (AEB), câmera panorâmica, ajuste elétrico do banco do motorista, carregamento de celular por indução e comandos pelo aplicativo.'],
   ['Como comparar com o EX5?', 'O EX2 tem 289 km de autonomia homologada nas duas versões. No EX5 elétrico, a autonomia muda entre Pro e Max. Compare a versão específica, não só o nome do modelo.'],
  ],
  sources:[['Geely Brasil: EX2 e equipamentos por versão','https://www.geelybrasil.com.br/imprensa/geely-ex2-chega-ao-brasil'],['Geely Brasil: ficha do EX2','https://www.geelybrasil.com.br/ex2']]
 },
 'jaecoo-7-phev':{
  title:'Jaecoo 7 PHEV Elite, Luxury ou Prestige: autonomia elétrica e equipamentos',
  description:'Compare Elite, Luxury e Prestige do Jaecoo 7 híbrido plug-in no Brasil: bateria de 18,3 kWh, autonomia elétrica de 79 km e diferenças de equipamento.',
  intro:'As versões brasileiras abaixo têm autonomia elétrica anunciada de 79 km. Esse número se refere ao trecho em modo elétrico, não ao alcance total combinando bateria e gasolina.',
  variants:[
   ['Elite',18.3,79],
   ['Luxury',18.3,79],
   ['Prestige',18.3,79],
  ],
  example:'Esta conta estima apenas a energia para recarregar a bateria. Para comparar o custo de uma viagem com o Jaecoo 7, some também a gasolina efetivamente usada. Não interprete os 79 km como uma promessa de rodar essa distância sem acionar o motor a combustão em qualquer condição.',
  details:[
   ['Qual é a diferença de equipamentos?', 'A Elite 2027 tem central de 13,2 polegadas e não traz a câmera 540°. A ficha de Luxury e Prestige lista tela de 14,8 polegadas e câmera 540° nas duas. A Prestige acrescenta itens como projeção de informações no para-brisa e som Sony. Confirme a lista para o ano-modelo da unidade.'],
   ['Vale comparar 79 km com a autonomia de um elétrico puro?', 'Use esse dado se a pergunta for quanto do uso diário pode ser elétrico. Para comparar alcance total de viagem, um híbrido plug-in pode seguir usando gasolina; o elétrico puro depende do estado da bateria e da próxima recarga.'],
  ],
  sources:[['Jaecoo Brasil: autonomia elétrica de Luxury e Prestige','https://www.omodajaecoo.com.br/noticias/jaecoo-7-vence-categoria-de-hibridos-plug-in-em-campeonato-na-espanha'],['Jaecoo Brasil: ficha de equipamentos de Luxury e Prestige','https://cms.omodajaecoo.com.br/manual/pdf/Spec-Sheet-Jaecoo-7.pdf'],['Concessionária Auto Elite: ficha da Elite 2027','https://www.autoeliteomodajaecoo.com.br/jaecoo-7-elite-2027-o-suv-hibrido-plug-in-que-chegou-para-baixar-o-preco-de-entrada-do-segmento']]
 }
}
