// Português é o texto do próprio HTML. Aqui fica o par em inglês de cada trecho.
// Mudou uma frase no HTML? Mude a chave correspondente aqui.
const EN={
'Pular para os trabalhos':'Skip to work',
'Principal':'Main',
'Trabalhos':'Work',
'Experiência':'Experience',
'Contato':'Contact',
'areia':'sand',
'Sou UX/UI designer há mais de 6 anos. Escuto quem usa, organizo regras complexas e transformo tudo em produtos simples de usar.':'I’m a UX/UI designer with 6+ years of experience. I listen to users, untangle complex rules and turn them into products that are simple to use.',
'Ver trabalhos':'See my work',
'Cuido do processo inteiro, da pesquisa com usuários ao protótipo no Figma.':'I handle the whole process, from user research to Figma prototypes.',
'Duas telas do aplicativo Multiplik sobre a areia: home com saldo e prêmios, e carteira com extrato':'Two screens of the Multiplik app resting on sand: home with balance and rewards, and wallet with statement',
'Tela do verificador SICONFIX sobre a areia, com o diagnóstico de 18 verificações':'The SICONFIX checker resting on sand, showing the diagnosis of 18 checks',
'Duas telas do aplicativo de investimentos Veres sobre a areia':'Two screens of the Veres investment app resting on sand',
'Carteira digital e incentivo de vendas para vendedores do varejo, redesenhada a partir do que eles contaram.':'A digital wallet and sales incentive app for retail salespeople, redesigned from what they told me.',
'Papel':'Role','Plataforma':'Platform','Setor':'Sector','Produto':'Product','Público':'Audience','Empresa':'Company',
'App mobile':'Mobile app','Varejo':'Retail','Investimentos':'Investments',
'Ver case':'View case study',
'Verificador que confere os dados do município com as regras do Tesouro Nacional antes do envio ao Siconfi.':'A checker that validates a city’s data against National Treasury rules before it’s submitted to Siconfi.',
'validações do Tesouro conferidas automaticamente':'Treasury validations checked automatically',
'R$ 2,13 mi':'R$ 2.13M',
'economia estimada por ano em Betim, em simulação da GFI Tech':'estimated yearly savings in the city of Betim, in a simulation by GFI Tech',
'App de carteira de investimentos. Atuei como UX/UI designer, usando IA no processo.':'An investment portfolio app. I worked as the UX/UI designer, using AI in the process.',
'Case em construção':'Case study in progress',
'Marco Lima de óculos escuros em frente ao Coliseu':'Marco Lima wearing sunglasses in front of the Colosseum',
'Trabalho com produto digital, da pesquisa à entrega, e mentoro quem está começando em UX.':'I work on digital products, from research to delivery, and I mentor people starting out in UX.',
'Cofundador':'Co-founder',
'2019 a 2021':'2019 to 2021','2021 a 2022':'2021 to 2022','2022 até hoje':'2022 to present',
'Projetos para clientes do laboratório.':'Projects for the lab’s clients.',
'PX Bank, VLI e NOZ. Também fui tutor no Camp ioasys.':'PX Bank, VLI and NOZ. I was also a tutor at Camp ioasys.',
'Interface e design system.':'UI and design system.',
'Da pesquisa aos fluxos, interface e protótipos para clientes.':'From user research to flows, UI and prototypes for clients.',
'Formação e recomendação':'Education and recommendation',
'“Sempre foi um profissional focado em proporcionar a melhor experiência, seja ela para as pessoas usuárias ou para seu próprio time.”':'“He has always been a professional focused on delivering the best experience, whether for users or for his own team.”',
'Ernesto Cangussu, Senior Product Designer. Liderou o Marco diretamente.':'Ernesto Cangussu, Senior Product Designer. Managed Marco directly.',
'Formação':'Education',
'MBA em UX Research, Operations e Design Leadership':'MBA in UX Research, Operations and Design Leadership',
'UNIFATEC, com a Toronto School of Management. 2023 a 2024':'UNIFATEC, with Toronto School of Management. 2023 to 2024',
'Formação em UX, UI e Product Design':'UX, UI and Product Design program',
'Camp ioasys, trilha de UX/UI':'Camp ioasys, UX/UI track',
'Português nativo e inglês avançado':'Native Portuguese and advanced English',
// Cases
'Case Multiplik':'Multiplik case study','Case SICONFIX':'SICONFIX case study',
'Voltar aos trabalhos':'Back to all work',
'Como trabalhei':'How I worked','Decisões de design':'Design decisions','O problema':'The problem','Resultados':'Results',
'Próximo case: SICONFIX':'Next case study: SICONFIX','Próximo case: Multiplik':'Next case study: Multiplik',
'O vendedor lê o selo dos produtos que vende, acumula prêmios e resgata o saldo. Redesenhei a experiência a partir de dados do app, análises e entrevistas.':'Salespeople scan the seal on the products they sell, earn rewards and cash out their balance. I redesigned the experience based on app data, analysis and interviews.',
'Carteira digital e incentivo de vendas':'Digital wallet and sales incentives',
'Vendedores de lojas de varejo':'Retail store salespeople',
'Dados do app':'App data','Levantei como o aplicativo era usado.':'I gathered how the app was being used.',
'Pontos de dor':'Pain points','Mapeei onde os vendedores travavam ao usar o app.':'I mapped where salespeople got stuck using the app.',
'Análise heurística':'Heuristic review','Avaliei as telas com as heurísticas de usabilidade.':'I evaluated the screens against usability heuristics.',
'Concorrentes':'Competitors','Analisei produtos parecidos e o que ajudava as pessoas a concluir as tarefas.':'I analyzed similar products and what helped people complete their tasks.',
'Entrevistas':'Interviews','Conversei com vendedores para entender a maior dor de cada um.':'I talked to salespeople to understand their biggest pain.',
'Síntese e decisões':'Synthesis and decisions','Condensei os dados e decidi as melhorias na experiência dos vendedores.':'I condensed the data and decided on improvements to the salespeople’s experience.',
'Quadro da pesquisa: objetivo inicial, comparação com concorrentes e roteiro da entrevista com vendedores.':'Research board: initial goal, competitor benchmark and the interview script for salespeople.',
'Home, antes e depois.':'Home, before and after.',
'Antes, a tela de ranking. Depois, a carteira com saldo e extrato.':'Before, the ranking screen. After, the wallet with balance and statement.',
'Saldo em primeiro lugar':'Balance first','O saldo, que ficava pequeno ao lado do nome, virou o primeiro bloco da home, com atalho para a carteira.':'The balance, once small next to the name, became the first block on the home screen, with a shortcut to the wallet.',
'Campanhas viram prêmios':'Campaigns become rewards','No lugar do card de campanhas, a home lista os prêmios ativos com valor, prazo restante e um botão para conferir cada um.':'Instead of the campaigns card, the home lists active rewards with value, time left and a button to check each one.',
'Leitura de selo no centro':'Seal scanning at the center','A leitura de selo virou o botão principal da barra inferior, em destaque. A barra ficou com Home, Meus selos, Ler selo, Carteira e Suporte.':'Scanning a seal became the main, highlighted button in the bottom bar. The bar now has Home, My seals, Scan seal, Wallet and Support.',
'Carteira com extrato':'Wallet with statement','A carteira mostra o saldo, atalhos para resgatar, chave Pix e pendências, e um extrato por dia com busca e filtro. Entradas, resgates e valores expirados têm cores diferentes.':'The wallet shows the balance, shortcuts to cash out, Pix key and pending items, and a daily statement with search and filter. Income, cash-outs and expired amounts use different colors.',
'Resultado final: home, desafio da nota fiscal, dados do vendedor, login, carteira e leitura de selos pela câmera.':'Final result: home, invoice challenge, salesperson stats, login, wallet and seal scanning with the camera.',
'Verifica os dados contábeis e fiscais do município com as regras do Tesouro Nacional antes do envio ao Siconfi. Assim, protege a CAPAG, a nota de crédito da cidade.':'Checks a city’s accounting and fiscal data against National Treasury rules before it’s submitted to Siconfi. This protects CAPAG, the city’s credit rating.',
'Servidores e contadores municipais':'City public servants and accountants',
'Hoje os servidores públicos fazem toda essa verificação à mão. São mais de 190 validações do Tesouro Nacional, 4 arquivos que compõem a nota e mais de 10 mil linhas para conferir. Nessa escala, erros humanos são inevitáveis e, quando passam despercebidos, afetam diretamente a arrecadação do município.':'Today, public servants do all of this checking by hand. There are more than 190 National Treasury validations, 4 files that make up the score and over 10,000 lines to review. At that scale, human errors are unavoidable, and when they go unnoticed they directly hurt the city’s revenue.',
'O que está em jogo é a CAPAG. Com a nota bem avaliada, o município acessa crédito subsidiado, perto de 10% ao ano. Sem ela, sobra o crédito comercial, perto de 16,5% ao ano. Dados enviados com erro também atrasam o Siconfi e o SIOPE, deixam o CAUC pendente e travam repasses.':'What’s at stake is the CAPAG rating. With a good rating, the city gets subsidized credit at around 10% a year. Without it, only commercial credit is left, at around 16.5% a year. Data submitted with errors also delays Siconfi and SIOPE, leaves the CAUC registry pending and blocks federal transfers.',
'Experiência e interface':'Experience and UI','Desenhei a experiência e as telas do verificador como UX/UI designer.':'I designed the checker’s experience and screens as the UX/UI designer.',
'Front-end com IA':'AI-built front end','Usei IA para construir o front-end do produto.':'I used AI to build the product’s front end.',
'Configurei o design system para acelerar a produção das funcionalidades junto com os devs.':'I set up the design system to speed up building features with the developers.',
'Design system no Storybook, com fundações e componentes. O botão tem 384 variantes, controladas por tipo, estilo, tamanho e ícones.':'Design system in Storybook, with foundations and components. The button has 384 variants, controlled by type, style, size and icons.',
'Diagnóstico em números':'Diagnosis in numbers','A tela abre com o total de verificações e quantas estão OK, divergentes ou em alerta, antes de qualquer detalhe.':'The screen opens with the total number of checks and how many are OK, divergent or flagged, before any detail.',
'Filtros que acompanham o trabalho':'Filters that follow the work','Filtros por demonstrativo (D1 a D4 e EX), abas por status e busca por código deixam o servidor ir direto ao que precisa corrigir.':'Filters by report (D1 to D4 and EX), status tabs and search by code let public servants go straight to what they need to fix.',
'Cada divergência explicada':'Every divergence explained','Cada item mostra o código, o status e o que está errado em linguagem simples, com link para a regra que gerou a divergência.':'Each item shows the code, the status and what’s wrong in plain language, with a link to the rule behind it.',
'Envio guiado de arquivos':'Guided file upload','Um painel lateral pede o período de referência e os arquivos (MSC, MSC do mês anterior, RREO) e mostra qual verificação cada arquivo habilita.':'A side panel asks for the reference period and the files (MSC, previous month’s MSC, RREO) and shows which check each file enables.',
'Relatório pronto para circular':'A report ready to share','O diagnóstico pode ser compartilhado ou baixado em PDF para a equipe da Fazenda e o contador.':'The diagnosis can be shared or downloaded as a PDF for the finance team and the accountant.',
'Tela inicial com o uso em três passos, painel que recebe o período e os arquivos, e diagnóstico com cada verificação explicada.':'Start screen with three steps for using the checker, side panel that takes the period and the files, and diagnosis with each check explained.',
'validações do Tesouro Nacional conferidas automaticamente, em 4 arquivos e mais de 10 mil linhas':'National Treasury validations checked automatically, across 4 files and over 10,000 lines',
'de economia estimada por ano em Betim, num empréstimo de R$ 250 milhões contratado com a CAPAG em dia':'in estimated yearly savings in Betim, on a R$ 250 million loan taken with the CAPAG rating in good standing',
'~9 vezes':'~9 times',
'é quanto essa economia cobre o custo anual estimado do SICONFIX para um município do porte de Betim (R$ 240 mil)':'is how much those savings cover SICONFIX’s estimated yearly cost for a city of Betim’s size (R$ 240k)',
'Números do pitch da GFI Tech. A economia é uma simulação a partir da taxa contratada (110,63% do CDI, cerca de 15,65% ao ano) comparada ao crédito comercial (cerca de 16,5% ao ano).':'Figures from GFI Tech’s pitch. The savings are a simulation based on the contracted rate (110.63% of CDI, about 15.65% a year) compared with commercial credit (about 16.5% a year).',
// Contato
'Tem um produto complicado?':'Got a complicated product?',
'Vamos simplificar. Conte em poucas linhas o que o seu time está construindo. Respondo em até dois dias úteis.':'Let’s simplify it. Tell me in a few lines what your team is building. I reply within two business days.',
'Copiar e-mail':'Copy e-mail','Copiado':'Copied','Voltar ao topo':'Back to top',
// Mensagens do pagina.js
'Pausar':'Pause','Animar':'Animate',
'E-mail copiado':'E-mail copied',
'Não deu para copiar. O endereço ficou selecionado.':'Couldn’t copy. The address is now selected.'
};
let lingua='pt';
export const t=s=>lingua==='en'?EN[s]??s:s;

// Guarda o original de cada trecho uma vez; trocar de idioma é só reescrever.
const trechos=[],mudam=new Set(); // mudam: os elementos cujo texto é diferente nos dois idiomas
const passeio=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(passeio.nextNode()){const n=passeio.currentNode,s=n.data.trim();if(EN[s]){trechos.push([v=>n.data=n.data.replace(n.data.trim(),()=>v),s]);if(EN[s]!==s)mudam.add(n.parentElement);}}
for(const e of document.querySelectorAll('[alt],[aria-label]'))for(const a of ['alt','aria-label']){const s=e.getAttribute(a);if(EN[s])trechos.push([v=>e.setAttribute(a,v),s]);}

const botoes=[...document.querySelectorAll('.idioma')];for(const b of botoes)mudam.add(b);
const soltos=[...mudam].filter(e=>{for(let p=e.parentElement;p;p=p.parentElement)if(mudam.has(p))return false;return true;});
function aplicar(l){
  lingua=l;document.documentElement.lang=l==='en'?'en':'pt-BR';
  for(const [por,s] of trechos)por(t(s));
  // o botão oferece o outro idioma, escrito nesse idioma
  for(const b of botoes){b.textContent=l==='en'?'PT':'EN';b.lang=l==='en'?'pt-BR':'en';b.setAttribute('aria-label',l==='en'?'PT, ver em português':'EN, view in English');}
}
// Escolha salva; sem ela, navegador em português abre em português e os demais em inglês
// virar(elementos,trocar) anima a troca; sem ela, o texto muda direto
export function iniciarIdioma(aoTrocar,virar){
  let l=null;try{l=localStorage.getItem('portfolio-lang');}catch{}
  aplicar(l==='pt'||l==='en'?l:/^pt/i.test(navigator.language||'pt')?'pt':'en');
  for(const b of botoes)b.addEventListener('click',()=>{
    const n=lingua==='en'?'pt':'en',trocar=()=>{aplicar(n);try{localStorage.setItem('portfolio-lang',n);}catch{}aoTrocar();};
    virar?virar(soltos,trocar):trocar();
  });
}
