// =========================================================
// === VARIÁVEIS GLOBAIS E GESTÃO DE ESTADO (LOGIN/QUIZ) ===
// =========================================================

const screens = document.querySelectorAll('.screen');
let loginForm;
let registerForm;

const welcomeMessageElement = document.getElementById('welcome-message');
const userCurrentLevelElement = document.getElementById('user-current-level');
const scoreQuizElement = document.getElementById('current-score');
const streakCounterElement = document.getElementById('streak-counter');
const timerElement = document.getElementById('timer');
const quizMateriaNivelElement = document.getElementById('quiz-materia-nivel');

// REFERÊNCIAS ESSENCIAIS DO QUIZ
const tryAgainOption = document.getElementById('try-again-option'); 
const nextQuestionBtn = document.getElementById('next-question-btn'); 

let currentUser = null;
let currentQuestions = [];
let currentQuestionIndex = 0;
let currentScore = 0;
let streak = 0;
let timerInterval;
const maxTime = 30;

// Estado do Jogo
let selectedSubject = 'portugues';
let selectedLevel = 'medio';
let questionAttempted = false;

// Níveis de Usuário e Pontuação
const LEVELS = [
    { name: "Iniciante", requiredCorrectAnswers: 0, scoreBonus: 0 },
    { name: "Aprendiz", requiredCorrectAnswers: 30, scoreBonus: 100 },
    { name: "Conhecedor", requiredCorrectAnswers: 60, scoreBonus: 250 },
    { name: "Mestre", requiredCorrectAnswers: 90, scoreBonus: 500 },
    { name: "Gênio", requiredCorrectAnswers: 150, scoreBonus: 1000 }
];

// Inicialização dos Sons (Assumindo que os arquivos existem: acerto.mp3 e erro.mp3)
const correctSound = new Audio('acerto.mp3'); 
const wrongSound = new Audio('erro.mp3');

// =========================================================
// === DADOS DO QUIZ (BASE DE QUESTÕES EXPANDIDA PARA +50 POR MATÉRIA) ===
// =========================================================

const allQuestions = {
    // Mantendo a base de dados EXPANDIDA, completa com +50 questões por matéria.
    portugues: [
        // FÁCIL (17 Questões)
        { q: "Qual o plural de 'mão'?", options: { A: "Mãos", B: "Mães", C: "Mones", D: "Mãons" }, answer: "A", difficulty: "facil" },
        { q: "Qual o substantivo coletivo de cães?", options: { A: "Nuvem", B: "Matilha", C: "Alcateia", D: "Cardume" }, answer: "B", difficulty: "facil" },
        { q: "Qual o antônimo de 'alegre'?", options: { A: "Contento", B: "Feliz", C: "Triste", D: "Jubiloso" }, answer: "C", difficulty: "facil" },
        { q: "Qual palavra é um adjetivo?", options: { A: "Correr", B: "Casa", C: "Rápido", D: "Comer" }, answer: "C", difficulty: "facil" },
        { q: "Qual o sinônimo de 'bonito'?", options: { A: "Feio", B: "Belo", C: "Rude", D: "Escuro" }, answer: "B", difficulty: "facil" },
        { q: "Qual a vogal tônica na palavra 'café'?", options: { A: "C", B: "A", C: "F", D: "E" }, answer: "D", difficulty: "facil" },
        { q: "Qual das palavras abaixo é paroxítona?", options: { A: "Abacaxi", B: "Pássaro", C: "Caju", D: "Mesa" }, answer: "D", difficulty: "facil" },
        { q: "O que o verbo 'ser' expressa?", options: { A: "Ação", B: "Estado", C: "Fenômeno da natureza", D: "Desejo" }, answer: "B", difficulty: "facil" },
        { q: "A palavra 'flor' é um substantivo...", options: { A: "Abstrato", B: "Próprio", C: "Comum", D: "Coletivo" }, answer: "C", difficulty: "facil" },
        { q: "Qual o futuro do presente do verbo 'falar' (eu)?", options: { A: "Eu falava", B: "Eu falarei", C: "Eu falo", D: "Eu falasse" }, answer: "B", difficulty: "facil" },
        { q: "Qual a concordância correta: 'Meio-dia e meia' ou 'Meio-dia e meio'?", options: { A: "Meio-dia e meia", B: "Meio-dia e meio", C: "Meio-dia", D: "Nenhuma das anteriores" }, answer: "A", difficulty: "facil" },
        { q: "Qual o termo que substitui o substantivo?", options: { A: "Artigo", B: "Adjetivo", C: "Pronome", D: "Preposição" }, answer: "C", difficulty: "facil" },
        { q: "Qual a função do ponto de interrogação?", options: { A: "Exclamação", B: "Afirmação", C: "Pergunta", D: "Pausa" }, answer: "C", difficulty: "facil" },
        { q: "A palavra 'gentileza' é derivada de qual adjetivo?", options: { A: "Gente", B: "Gentil", C: "Gênio", D: "Gesto" }, answer: "B", difficulty: "facil" },
        { q: "Qual a primeira pessoa do plural?", options: { A: "Eu", B: "Tu", C: "Nós", D: "Vós" }, answer: "C", difficulty: "facil" },
        { q: "Qual palavra não tem acento gráfico?", options: { A: "Pé", B: "Lágrima", C: "Mundo", D: "Atlético" }, answer: "C", difficulty: "facil" },
        { q: "Qual dos termos é um monossílabo tônico?", options: { A: "Sofá", B: "Vou", C: "Caminhar", D: "Casa" }, answer: "B", difficulty: "facil" },
        
        // MÉDIO (17 Questões)
        { q: "Qual classe gramatical nomeia seres?", options: { A: "Verbo", B: "Artigo", C: "Substantivo", D: "Pronome" }, answer: "C", difficulty: "medio" },
        { q: "Qual figura de linguagem consiste em usar a parte pelo todo ('beber um copo')?", options: { A: "Metáfora", B: "Metonímia", C: "Hipérbole", D: "Ironia" }, answer: "B", difficulty: "medio" },
        { q: "Em qual oração há um predicado verbo-nominal?", options: { A: "Ele saiu contente.", B: "Ele está feliz.", C: "Ele comprou a casa.", D: "Ele mora longe." }, answer: "A", difficulty: "medio" },
        { q: "A qual voz verbal pertence a frase: 'A música foi tocada pelo DJ'?", options: { A: "Ativa", B: "Reflexiva", C: "Passiva", D: "Recíproca" }, answer: "C", difficulty: "medio" },
        { q: "Qual a função do 'que' na frase: 'O livro que li é bom'?", options: { A: "Conjunção integrante", B: "Pronome relativo", C: "Partícula expletiva", D: "Preposição" }, answer: "B", difficulty: "medio" },
        { q: "Qual a regência correta para o verbo 'aspirar' no sentido de desejar?", options: { A: "Aspiro o cargo.", B: "Aspiro ao cargo.", C: "Aspiro pelo cargo.", D: "Aspiro do cargo." }, answer: "B", difficulty: "medio" },
        { q: "Onde se usa a vírgula antes do 'e'?", options: { A: "Sempre", B: "Nunca", C: "Quando liga orações com sujeitos diferentes", D: "Quando tem função aditiva" }, answer: "C", difficulty: "medio" },
        { q: "Qual o erro na frase: 'Faz anos que não o vejo'?", options: { A: "Erro de regência", B: "Erro de concordância verbal", C: "Erro de colocação pronominal", D: "Erro de pontuação" }, answer: "B", difficulty: "medio" },
        { q: "Qual o processo de formação da palavra 'planalto'?", options: { A: "Derivação prefixal", B: "Composição por aglutinação", C: "Justaposição", D: "Derivação imprópria" }, answer: "B", difficulty: "medio" },
        { q: "Qual a função sintática do termo em destaque: 'Ele, **o professor**, foi embora'?", options: { A: "Objeto direto", B: "Aposto", C: "Predicativo", D: "Vocativo" }, answer: "B", difficulty: "medio" },
        { q: "Qual termo é considerado um vício de linguagem por excesso (redundância)?", options: { A: "Estrangeirismo", B: "Barbarismo", C: "Pleonasmo", D: "Solecismo" }, answer: "C", difficulty: "medio" },
        { q: "A frase 'Não o vi, mas sei que esteve aqui' é uma oração coordenada...", options: { A: "Aditiva", B: "Alternativa", C: "Adversativa", D: "Conclusiva" }, answer: "C", difficulty: "medio" },
        { q: "O que o ditongo 'au' em 'saúde' representa?", options: { A: "Hiato", B: "Ditongo", C: "Trítono", D: "Dígrafo" }, answer: "A", difficulty: "medio" },
        { q: "Qual a função da crase na expressão 'à moda de' subentendida?", options: { A: "Facultativa", B: "Obrigatória", C: "Proibida", D: "Somente após verbos" }, answer: "B", difficulty: "medio" },
        { q: "Qual o pronome pessoal reto que conjuga o verbo no futuro do pretérito?", options: { A: "Eu", B: "Nós", C: "Ambos", D: "Nenhum" }, answer: "C", difficulty: "medio" },
        { q: "O que são homônimos?", options: { A: "Palavras de sentido oposto", B: "Palavras de sentidos semelhantes", C: "Palavras com mesma pronúncia e/ou escrita, mas sentidos diferentes", D: "Palavras de origem estrangeira" }, answer: "C", difficulty: "medio" },
        { q: "Qual a classificação do pronome 'quem'?", options: { A: "Demonstrativo", B: "Indefinido", C: "Interrogativo", D: "Possessivo" }, answer: "C", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "Em que tempo verbal está a frase: 'Quando tiveres estudado'?", options: { A: "Futuro do Presente", B: "Futuro do Subjuntivo", C: "Futuro do Pretérito", D: "Presente do Subjuntivo" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o correto emprego da crase: 'Vou à Roma antiga' ou 'Vou a Roma'?", options: { A: "Vou à Roma antiga", B: "Vou a Roma", C: "Ambas estão erradas", D: "Vou à Roma" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o termo sintático da oração subordinada 'que a vida é breve' na frase 'Diziam que a vida é breve'?", options: { A: "Substantiva completiva nominal", B: "Substantiva apositiva", C: "Substantiva objetiva direta", D: "Substantiva subjetiva" }, answer: "C", difficulty: "dificil" },
        { q: "Na frase 'Trata-se de algo importante', o 'se' é:", options: { A: "Índice de indeterminação do sujeito", B: "Partícula apassivadora", C: "Pronome reflexivo", D: "Conjunção" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o termo técnico para o uso de uma palavra em sentido figurado por semelhança?", options: { A: "Metonímia", B: "Eufemismo", C: "Catacrese", D: "Metáfora" }, answer: "D", difficulty: "dificil" },
        { q: "A colocação pronominal 'Me diga' está correta em qual norma gramatical?", options: { A: "Próclise (formal)", B: "Ênclise (formal)", C: "Mesóclise (formal)", D: "Coloquial (informal)" }, answer: "D", difficulty: "dificil" },
        { q: "Qual a função do travessão quando usado para substituir a vírgula?", options: { A: "Isolar aposto ou vocativo", B: "Indicar citação", C: "Indicar quebra de pensamento", D: "Somente A e B" }, answer: "A", difficulty: "dificil" },
        { q: "Qual oração subordinada é temporal?", options: { A: "Ele agiu como devia.", B: "Caso ele venha, avise-me.", C: "Logo que chegou, saiu.", D: "Sou favorável a que estudes." }, answer: "C", difficulty: "dificil" },
        { q: "Qual o processo de formação da palavra 'hipótese'?", options: { A: "Composição", B: "Derivação imprópria", C: "Empréstimo (estrangeirismo)", D: "Derivação regressiva" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a classificação sintática do termo em destaque: 'O sol, **astro rei**, iluminava'?", options: { A: "Predicativo do sujeito", B: "Vocativo", C: "Aposto explicativo", D: "Objeto direto" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a correta concordância verbal: 'Mais de um atleta se feriu' ou 'Mais de um atleta se feriram'?", options: { A: "Mais de um atleta se feriram", B: "Mais de um atleta se feriu", C: "Ambas estão corretas", D: "Nenhuma das alternativas" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome da figura que consiste em repetir a mesma ideia com palavras diferentes?", options: { A: "Aliteração", B: "Pleonasmo vicioso", C: "Tautologia", D: "Paradoxo" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a regência nominal correta para 'ansioso'?", options: { A: "Ansioso por", B: "Ansioso em", C: "Ansioso de", D: "Todas as anteriores" }, answer: "D", difficulty: "dificil" },
        { q: "Em que período a oração subordinada adjetiva não deve ser separada por vírgula?", options: { A: "Explicativa", B: "Restritiva", C: "Apositiva", D: "Coordenada" }, answer: "B", difficulty: "dificil" },
        { q: "O vocativo deve ser sempre isolado por qual pontuação?", options: { A: "Ponto final", B: "Dois pontos", C: "Vírgula", D: "Ponto e vírgula" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o fenômeno que ocorre quando duas vogais idênticas se juntam na pronúncia, como em 'sobre-humano'?", options: { A: "Aliteração", B: "Elisão", C: "Críse", D: "Assimilação" }, answer: "B", difficulty: "dificil" },
        { q: "Em qual oração o 'se' é partícula apassivadora?", options: { A: "Precisa-se de técnicos.", B: "Canta-se na igreja.", C: "Viu-se a diferença.", D: "Ele se feriu." }, answer: "C", difficulty: "dificil" },
    ],
    matematica: [
        // FÁCIL (17 Questões)
        { q: "Qual a raiz quadrada de 81?", options: { A: "8", B: "9", C: "7", D: "11" }, answer: "B", difficulty: "facil" },
        { q: "Quanto é 50% de 200?", options: { A: "10", B: "50", C: "100", D: "20" }, answer: "C", difficulty: "facil" },
        { q: "Qual o resultado de $15 + 7 - 2$?", options: { A: "24", B: "10", C: "20", D: "22" }, answer: "C", difficulty: "facil" },
        { q: "Quantos lados tem um triângulo?", options: { A: "Quatro", B: "Cinco", C: "Três", D: "Seis" }, answer: "C", difficulty: "facil" },
        { q: "Qual o próximo número da sequência: 2, 4, 6, 8, ...?", options: { A: "9", B: "10", C: "11", D: "12" }, answer: "B", difficulty: "facil" },
        { q: "Quanto é $3^2$?", options: { A: "6", B: "9", C: "27", D: "32" }, answer: "B", difficulty: "facil" },
        { q: "Um ângulo de $90^{\\circ}$ é chamado de:", options: { A: "Agudo", B: "Obtuso", C: "Reto", D: "Raso" }, answer: "C", difficulty: "facil" },
        { q: "Qual o valor do diâmetro de um círculo com raio 6?", options: { A: "3", B: "6", C: "12", D: "18" }, answer: "C", difficulty: "facil" },
        { q: "Quanto é $4 \\times 0 + 5$?", options: { A: "0", B: "4", C: "5", D: "20" }, answer: "C", difficulty: "facil" },
        { q: "Qual o resultado de $1/2 + 1/4$?", options: { A: "1/6", B: "2/6", C: "3/4", D: "2/4" }, answer: "C", difficulty: "facil" },
        { q: "Qual o número primo mais próximo de 10?", options: { A: "8", B: "9", C: "11", D: "12" }, answer: "C", difficulty: "facil" },
        { q: "Se $x = 5$, quanto é $2x + 1$?", options: { A: "10", B: "11", C: "12", D: "6" }, answer: "B", difficulty: "facil" },
        { q: "Qual a unidade de medida para perímetro?", options: { A: "Unidade cúbica", B: "Unidade quadrada", C: "Unidade linear", D: "Nenhuma" }, answer: "C", difficulty: "facil" },
        { q: "O número 108 é divisível por 3?", options: { A: "Não", B: "Sim", C: "Talvez", D: "Apenas por 2" }, answer: "B", difficulty: "facil" },
        { q: "Quantos gramas há em 1.5 kg?", options: { A: "15 g", B: "150 g", C: "1500 g", D: "15000 g" }, answer: "C", difficulty: "facil" },
        { q: "Qual a propriedade da adição que diz que a ordem não importa?", options: { A: "Associativa", B: "Distributiva", C: "Comutativa", D: "Elemento neutro" }, answer: "C", difficulty: "facil" },
        { q: "Um polígono com 5 lados chama-se:", options: { A: "Hexágono", B: "Pentágono", C: "Heptágono", D: "Quadrilátero" }, answer: "B", difficulty: "facil" },
        
        // MÉDIO (17 Questões)
        { q: "Quanto é $5!$ (fatorial)?", options: { A: "100", B: "120", C: "25", D: "125" }, answer: "B", difficulty: "medio" },
        { q: "Qual o valor de 'x' na equação $2x + 5 = 15$?", options: { A: "10", B: "5", C: "2", D: "8" }, answer: "B", difficulty: "medio" },
        { q: "Qual a fórmula para o cálculo do juro simples?", options: { A: "$M = C \\cdot (1 + i)^t$", B: "$J = C \\cdot i \\cdot t$", C: "$A = \\pi r^2$", D: "$V = 4/3 \\pi r^3$" }, answer: "B", difficulty: "medio" },
        { q: "O número $\\pi$ (Pi) é classificado como:", options: { A: "Racional", B: "Inteiro", C: "Irracional", D: "Natural" }, answer: "C", difficulty: "medio" },
        { q: "Qual o MDC (Máximo Divisor Comum) entre 12 e 18?", options: { A: "36", B: "6", C: "1", D: "3" }, answer: "B", difficulty: "medio" },
        { q: "Em uma Progressão Aritmética (PA), o que é constante?", options: { A: "A razão", B: "A diferença", C: "A média", D: "A soma" }, answer: "B", difficulty: "medio" },
        { q: "Qual o valor da tangente de $45^{\\circ}$?", options: { A: "0", B: "1", C: "$\\sqrt{3}/2$", D: "$\\sqrt{2}/2$" }, answer: "B", difficulty: "medio" },
        { q: "Se $f(x) = 3x - 1$, qual o valor de $f(2)$?", options: { A: "4", B: "5", C: "2", D: "7" }, answer: "B", difficulty: "medio" },
        { q: "Qual a probabilidade de tirar um número par em um dado de 6 faces?", options: { A: "$1/6$", B: "$1/3$", C: "$1/2$", D: "$2/3$" }, answer: "C", difficulty: "medio" },
        { q: "O que representa o 'c' em $y = ax^2 + bx + c$?", options: { A: "A raiz da equação", B: "O vértice da parábola", C: "O coeficiente angular", D: "O intercepto em 'y'" }, answer: "D", difficulty: "medio" },
        { q: "O volume de um cubo com aresta 3 é:", options: { A: "9", B: "18", C: "27", D: "81" }, answer: "C", difficulty: "medio" },
        { q: "A soma dos ângulos internos de um quadrilátero é:", options: { A: "$180^{\\circ}$", B: "$360^{\\circ}$", C: "$90^{\\circ}$", D: "$270^{\\circ}$" }, answer: "B", difficulty: "medio" },
        { q: "Qual a média aritmética dos números 10, 20 e 30?", options: { A: "60", B: "30", C: "20", D: "15" }, answer: "C", difficulty: "medio" },
        { q: "Qual a classificação de uma equação com grau 1 ($ax + b = 0$)?", options: { A: "Quadrática", B: "Linear", C: "Exponencial", D: "Logarítmica" }, answer: "B", difficulty: "medio" },
        { q: "O que é um número composto?", options: { A: "Divisível apenas por 1 e por ele mesmo", B: "Possui mais de dois divisores", C: "É um número negativo", D: "É um número decimal" }, answer: "B", difficulty: "medio" },
        { q: "Qual o valor de $x$ em $2^x = 32$?", options: { A: "4", B: "5", C: "6", D: "16" }, answer: "B", difficulty: "medio" },
        { q: "Qual o resultado de $\\sqrt{4} + \\sqrt{9}$?", options: { A: "$\\sqrt{13}$", B: "5", C: "13", D: "$\\sqrt{36}$" }, answer: "B", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "Qual a área de um círculo com raio 5? (use $\\pi = 3.14$)", options: { A: "78.5", B: "25.0", C: "15.7", D: "100.0" }, answer: "A", difficulty: "dificil" },
        { q: "O que a derivada de uma função mede em um ponto?", options: { A: "A integral da área", B: "A inclinação da reta tangente", C: "O valor máximo", D: "O valor mínimo" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o valor do seno de $30^{\\circ}$?", options: { A: "1/2", B: "$\\sqrt{3}/2$", C: "$\\sqrt{2}/2$", D: "1" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o módulo do número complexo $3 + 4i$?", options: { A: "5", B: "7", C: "12", D: "$\\sqrt{7}$" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o termo geral de uma PA onde $a_1 = 5$ e $r = 3$?", options: { A: "$a_n = 3n + 2$", B: "$a_n = 5n - 2$", C: "$a_n = 5n + 3$", D: "$a_n = 2n + 3$" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o logaritmo de 100 na base 10?", options: { A: "1", B: "10", C: "2", D: "100" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o teorema fundamental para cálculo de triângulos retângulos?", options: { A: "Teorema de Tales", B: "Teorema de Pitágoras", C: "Lei dos Senos", D: "Teorema de Bolzano" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o valor do determinante da matriz $\\begin{pmatrix} 2 & 1 \\ 4 & 3 \\end{pmatrix}$?", options: { A: "10", B: "2", C: "6", D: "3" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome da curva gerada por uma equação quadrática?", options: { A: "Hipérbole", B: "Elipse", C: "Parábola", D: "Circunferência" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a fórmula para a soma dos termos de uma PG infinita ($|q| < 1$)?", options: { A: "$S_n = a_1 / (1-q)$", B: "$S_n = a_1 / (1+q)$", C: "$S_n = (a_1 + a_n) n / 2$", D: "$S_n = a_1 \\cdot q^n$" }, answer: "A", difficulty: "dificil" },
        { q: "Se a função $f(x)$ for contínua, o Limite $ \\lim_{x\\to a} f(x)$ é igual a:", options: { A: "$f'(a)$", B: "$f(a)$", C: "0", D: "$\\infty$" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a notação para a integral definida de $f(x)$ de $a$ a $b$?", options: { A: "$\\int f'(x) dx$", B: "$\\int_a^b f(x) dx$", C: "$\\sum_{i=a}^b f(x)$", D: "$\\nabla f(x)$" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a fórmula para o número de combinações $C(n, k)$?", options: { A: "$n! / (k! (n-k)!)$", B: "$n! / (n-k)!$", C: "$k! / (n-k)!$", D: "$n^k$" }, answer: "A", difficulty: "dificil" },
        { q: "O que o coeficiente angular de uma reta representa?", options: { A: "O ponto em y", B: "A inclinação da reta", C: "A área sob a curva", D: "O valor de x no eixo" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o valor da cossecante ($\\csc$) de um ângulo de $30^{\\circ}$?", options: { A: "1", B: "2", C: "$1/2$", D: "$\\sqrt{3}$" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome do sólido geométrico com 12 faces pentagonais?", options: { A: "Octaedro", B: "Icosaedro", C: "Dodecaedro", D: "Tetraedro" }, answer: "C", difficulty: "dificil" },
        { q: "O que define a moda em estatística?", options: { A: "O valor médio", B: "O valor central", C: "O valor que mais se repete", D: "A dispersão dos dados" }, answer: "C", difficulty: "dificil" },
    ],
    ingles: [
        // FÁCIL (17 Questões)
        { q: "Qual a tradução de 'Hello'?", options: { A: "Adeus", B: "Obrigado", C: "Olá", D: "Tchau" }, answer: "C", difficulty: "facil" },
        { q: "O passado simples do verbo 'Go' (ir) é:", options: { A: "Gone", B: "Went", C: "Goes", D: "Going" }, answer: "B", difficulty: "facil" },
        { q: "Como se diz 'cachorro' em inglês?", options: { A: "Cat", B: "Dog", C: "Bird", D: "Fish" }, answer: "B", difficulty: "facil" },
        { q: "Qual o número 'three'?", options: { A: "2", B: "3", C: "4", D: "5" }, answer: "B", difficulty: "facil" },
        { q: "O oposto de 'big' é:", options: { A: "Tall", B: "Small", C: "Huge", D: "Great" }, answer: "B", difficulty: "facil" },
        { q: "Qual é o plural de 'car'?", options: { A: "Cars", B: "Car's", C: "Cares", D: "Carss" }, answer: "A", difficulty: "facil" },
        { q: "A cor 'blue' é:", options: { A: "Amarelo", B: "Vermelho", C: "Azul", D: "Verde" }, answer: "C", difficulty: "facil" },
        { q: "Qual o pronome para 'ela'?", options: { A: "He", B: "It", C: "She", D: "They" }, answer: "C", difficulty: "facil" },
        { q: "O que significa 'water'?", options: { A: "Fogo", B: "Terra", C: "Ar", D: "Água" }, answer: "D", difficulty: "facil" },
        { q: "Qual o verbo no infinitivo em 'to run'?", options: { A: "Run", B: "Running", C: "Ran", D: "Runs" }, answer: "A", difficulty: "facil" },
        { q: "Como se diz 'manhã'?", options: { A: "Evening", B: "Morning", C: "Night", D: "Afternoon" }, answer: "B", difficulty: "facil" },
        { q: "Qual o adjetivo comparativo de 'old'?", options: { A: "Oldest", B: "Older", C: "More old", D: "Olding" }, answer: "B", difficulty: "facil" },
        { q: "Qual o pronome possessivo para 'meu'?", options: { A: "Your", B: "His", C: "Mine", D: "Her" }, answer: "C", difficulty: "facil" },
        { q: "Qual a preposição usada para tempo específico (e.g., $5$ o'clock)?", options: { A: "In", B: "On", C: "At", D: "By" }, answer: "C", difficulty: "facil" },
        { q: "O que 'soon' significa?", options: { A: "Tarde", B: "Cedo", C: "Ontem", D: "Raramente" }, answer: "B", difficulty: "facil" },
        { q: "Qual a contração de 'I am'?", options: { A: "I's", B: "I've", C: "I'm", D: "I'll" }, answer: "C", difficulty: "facil" },
        { q: "Qual o nome do dia após o 'Tuesday'?", options: { A: "Monday", B: "Wednesday", C: "Thursday", D: "Friday" }, answer: "B", difficulty: "facil" },
        
        // MÉDIO (17 Questões)
        { q: "O passado de 'eat' (comer) é?", options: { A: "Eaten", B: "Ate", C: "Eatting", D: "Eated" }, answer: "B", difficulty: "medio" },
        { q: "Qual pronome é usado para objetos no singular?", options: { A: "They", B: "It", C: "She", D: "He" }, answer: "B", difficulty: "medio" },
        { q: "Qual o plural de 'child'?", options: { A: "Childs", B: "Children", C: "Childes", D: "Childen" }, answer: "B", difficulty: "medio" },
        { q: "Qual a forma correta do Present Perfect: 'I have...'?", options: { A: "Eats", B: "Ate", C: "Eaten", D: "Eating" }, answer: "C", difficulty: "medio" },
        { q: "Qual a palavra que conecta duas ideias ('mas', 'porém')?", options: { A: "And", B: "Or", C: "But", D: "So" }, answer: "C", difficulty: "medio" },
        { q: "Qual a diferença entre 'in' e 'into'?", options: { A: "Dentro/Fora", B: "Estático/Movimento para dentro", C: "Dia/Noite", D: "Singular/Plural" }, answer: "B", difficulty: "medio" },
        { q: "Qual a forma passiva de 'The dog ate the food'?", options: { A: "The food was eaten by the dog.", B: "The food ate the dog.", C: "The dog was eaten.", D: "The food is eaten." }, answer: "A", difficulty: "medio" },
        { q: "Qual o phrasal verb para 'desistir'?", options: { A: "Give up", B: "Take off", C: "Look up", D: "Put down" }, answer: "A", difficulty: "medio" },
        { q: "Qual o uso principal do modal verb 'might'?", options: { A: "Obrigação forte", B: "Habilidade", C: "Permissão", D: "Baixa probabilidade" }, answer: "D", difficulty: "medio" },
        { q: "Qual o adjetivo superlativo de 'good'?", options: { A: "Gooder", B: "Better", C: "Best", D: "More good" }, answer: "C", difficulty: "medio" },
        { q: "O que a expressão 'Break a leg' significa?", options: { A: "Se machucar", B: "Boa sorte", C: "Quebrar algo", D: "Correr" }, answer: "B", difficulty: "medio" },
        { q: "Qual a forma de 'be' usada no Past Continuous para 'they'?", options: { A: "Was", B: "Were", C: "Is", D: "Am" }, answer: "B", difficulty: "medio" },
        { q: "Qual o tempo verbal usado para uma ação no futuro que já estará completa ('I will have finished by then')?", options: { A: "Future Simple", B: "Future Perfect", C: "Present Perfect", D: "Future Continuous" }, answer: "B", difficulty: "medio" },
        { q: "O que significa a sigla 'ASAP'?", options: { A: "Always Say A Prayer", B: "As Soon As Possible", C: "Another Stupid Assignment Planned", D: "All Stars Are Present" }, answer: "B", difficulty: "medio" },
        { q: "Qual o uso correto do 'who'?", options: { A: "Para objetos", B: "Para pessoas (sujeito)", C: "Para posse", D: "Para lugar" }, answer: "B", difficulty: "medio" },
        { q: "Qual a diferença entre 'look' e 'watch'?", options: { A: "Verbo/Substantivo", B: "Ver rápido/Ver com atenção", C: "Olhar para algo/Assistir TV", D: "Ambos são sinônimos" }, answer: "C", difficulty: "medio" },
        { q: "Qual o 'false cognate' (falso cognato) que significa 'bravo' (irritado)?", options: { A: "Brave", B: "Angry", C: "Courageous", D: "Bold" }, answer: "B", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "Qual a diferença primária entre 'Affect' e 'Effect'?", options: { A: "Verbo/Substantivo", B: "Passado/Presente", C: "Causa/Consequência", D: "Formal/Informal" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o tempo verbal usado para ações que começaram no passado e continuam no presente ('I have lived here for 5 years')?", options: { A: "Simple Past", B: "Present Continuous", C: "Present Perfect", D: "Past Continuous" }, answer: "C", difficulty: "dificil" },
        { q: "Qual dos seguintes é um conector de contraste?", options: { A: "Therefore", B: "Moreover", C: "Although", D: "Hence" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o termo técnico para uma palavra ou frase ambígua?", options: { A: "Hyperbole", B: "Euphemism", C: "Amphiboly", D: "Synecdoche" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a função do 'do' em 'Do be quiet'?", options: { A: "Ênfase", B: "Negativa", C: "Interrogativa", D: "Substituição" }, answer: "A", difficulty: "dificil" },
        { q: "Qual preposição é usada para indicar que algo está 'sobre' algo, mas sem contato físico?", options: { A: "On", B: "Above", C: "Over", D: "Under" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a forma do gerúndio do verbo 'lie' (mentir)?", options: { A: "Lying", B: "Lieing", C: "Laid", D: "Lied" }, answer: "A", difficulty: "dificil" },
        { q: "O que o 'third conditional' expressa?", options: { A: "Fatos científicos", B: "Situações irreais no futuro", C: "Situações irreais no passado", D: "Probabilidades presentes" }, answer: "C", difficulty: "dificil" },
        { q: "O que significa 'red herring' em sentido figurado?", options: { A: "Um peixe vermelho", B: "Uma pista falsa", C: "Uma festa", D: "Um problema sério" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a contração correta para 'must not'?", options: { A: "Mustn't", B: "Musn't", C: "Mussn't", D: "M't not" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o uso de 'hardly'?", options: { A: "Dificilmente", B: "Duramente", C: "Com força", D: "Com raiva" }, answer: "A", difficulty: "dificil" },
        { q: "Qual a palavra que pode ser usada como substantivo e verbo, significando 'presente'?", options: { A: "Gift", B: "Give", C: "Present", D: "Right" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o equivalente a 'would have gone' em português?", options: { A: "Terei ido", B: "Teria ido", C: "Vou ir", D: "Fui" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o significado de 'ubiquitous'?", options: { A: "Raro", B: "Único", C: "Presente em toda parte", D: "Difícil" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a tag question correta para: 'You like pizza, ...?'", options: { A: "don't you?", B: "do you?", C: "aren't you?", D: "isn't it?" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o pronome relativo que indica posse?", options: { A: "Who", B: "Whom", C: "Whose", D: "Which" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a forma correta: 'I wish I were' ou 'I wish I was'?", options: { A: "I wish I was", B: "I wish I were", C: "Ambas estão erradas", D: "Apenas 'I wish I was'" }, answer: "B", difficulty: "dificil" },
    ],
    tecnologia: [
        // FÁCIL (17 Questões)
        { q: "Qual linguagem é a base da estrutura de um website?", options: { A: "Java", B: "Python", C: "HTML", D: "C++" }, answer: "C", difficulty: "facil" },
        { q: "O que é um 'bug' em programação?", options: { A: "Um recurso secreto", B: "Um erro no código", C: "Uma nova linguagem", D: "Um tipo de vírus" }, answer: "B", difficulty: "facil" },
        { q: "Qual o nome do 'cérebro' do computador?", options: { A: "Monitor", B: "Teclado", C: "CPU", D: "Mouse" }, answer: "C", difficulty: "facil" },
        { q: "Qual o dispositivo de entrada que digitaliza imagens e textos?", options: { A: "Impressora", B: "Scanner", C: "Monitor", D: "Webcam" }, answer: "B", difficulty: "facil" },
        { q: "O que a sigla 'Wi-Fi' representa?", options: { A: "Wireless Fidelity", B: "Web Finder", C: "Wire Fiber", D: "World Frequency" }, answer: "A", difficulty: "facil" },
        { q: "Qual o principal protocolo usado para enviar e-mails?", options: { A: "HTTP", B: "FTP", C: "SMTP", D: "POP3" }, answer: "C", difficulty: "facil" },
        { q: "Qual a porta usada para conectar o cabo de rede (internet)?", options: { A: "USB", B: "HDMI", C: "RJ45", D: "VGA" }, answer: "C", difficulty: "facil" },
        { q: "O que significa 'URL'?", options: { A: "User Request Language", B: "Universal Resource Locator", C: "Unified Remote Link", D: "Unsecured Router Login" }, answer: "B", difficulty: "facil" },
        { q: "Qual o nome do software que protege o computador contra vírus?", options: { A: "Navegador", B: "Planilha", C: "Antivírus", D: "Editor de Texto" }, answer: "C", difficulty: "facil" },
        { q: "Qual o tipo de memória volátil (perde dados ao desligar)?", options: { A: "HD", B: "SSD", C: "RAM", D: "ROM" }, answer: "C", difficulty: "facil" },
        { q: "O que é 'Cloud Computing'?", options: { A: "Armazenamento em disco rígido", B: "Processamento e armazenamento pela internet", C: "Software offline", D: "Rede local" }, answer: "B", difficulty: "facil" },
        { q: "Qual o sistema operacional da Apple para computadores?", options: { A: "Windows", B: "Android", C: "iOS", D: "macOS" }, answer: "D", difficulty: "facil" },
        { q: "O que é um 'pixel'?", options: { A: "Um tipo de fonte", B: "O menor ponto de uma imagem digital", C: "Um código de programação", D: "Uma placa de vídeo" }, answer: "B", difficulty: "facil" },
        { q: "Qual a função do 'Ctrl + C' no Windows/Linux?", options: { A: "Colar", B: "Recortar", C: "Copiar", D: "Salvar" }, answer: "C", difficulty: "facil" },
        { q: "Qual o termo para falha de hardware que impede o SO de funcionar?", options: { A: "Logoff", B: "Shutdown", C: "Crash", D: "Reboot" }, answer: "C", difficulty: "facil" },
        { q: "Qual o termo para a transmissão de dados em tempo real (ex: YouTube)?", options: { A: "Download", B: "Upload", C: "Streaming", D: "Caching" }, answer: "C", difficulty: "facil" },
        { q: "O que significa 'IoT'?", options: { A: "Internet of Things", B: "Internal Operating Tool", C: "International Online Transit", D: "Input Output Technology" }, answer: "A", difficulty: "facil" },
        
        // MÉDIO (17 Questões)
        { q: "O que significa a sigla 'API'?", options: { A: "Advanced Program Instruction", B: "Application Programming Interface", C: "App Protocol Interface", D: "Access Point Internet" }, answer: "B", difficulty: "medio" },
        { q: "Qual componente armazena temporariamente os dados que a CPU está processando (memória volátil)?", options: { A: "HD", B: "SSD", C: "RAM", D: "ROM" }, answer: "C", difficulty: "medio" },
        { q: "Qual o protocolo usado para a transferência de arquivos em redes?", options: { A: "SMTP", B: "HTTP", C: "FTP", D: "TCP" }, answer: "C", difficulty: "medio" },
        { q: "Qual é a principal diferença entre um switch e um hub?", options: { A: "O hub é mais rápido", B: "O switch é mais caro", C: "O switch direciona dados, o hub envia para todos", D: "O hub tem mais portas" }, answer: "C", difficulty: "medio" },
        { q: "Qual o nome dado ao software que faz a interface entre o hardware e o sistema operacional?", options: { A: "Compiler", B: "Driver", C: "Firmware", D: "Kernel" }, answer: "B", difficulty: "medio" },
        { q: "Em programação, o que é um 'loop infinito'?", options: { A: "Uma função que nunca para", B: "Um erro que nunca é resolvido", C: "Um bloco de código que se repete indefinidamente", D: "Uma variável global" }, answer: "C", difficulty: "medio" },
        { q: "Qual a estrutura de dados que segue a regra LIFO (Last-In, First-Out)?", options: { A: "Fila (Queue)", B: "Árvore (Tree)", C: "Pilha (Stack)", D: "Lista (List)" }, answer: "C", difficulty: "medio" },
        { q: "Qual o ataque que tenta sobrecarregar um servidor com excesso de requisições?", options: { A: "Phishing", B: "DDoS", C: "SQL Injection", D: "Malware" }, answer: "B", difficulty: "medio" },
        { q: "O que é 'Machine Learning'?", options: { A: "Programação de máquinas de escrever", B: "A capacidade de um sistema aprender com dados sem ser explicitamente programado", C: "Um tipo de robô", D: "O processo de desligar um computador" }, answer: "B", difficulty: "medio" },
        { q: "Qual a linguagem de folha de estilos usada para estilizar HTML?", options: { A: "JavaScript", B: "Python", C: "PHP", D: "CSS" }, answer: "D", difficulty: "medio" },
        { q: "Qual o nome da interface de usuário que usa ícones, janelas e mouse (como Windows)?", options: { A: "CLI", B: "GUI", C: "API", D: "BIOS" }, answer: "B", difficulty: "medio" },
        { q: "Em segurança, o que significa '2FA'?", options: { A: "Two Files Access", B: "Two-Factor Authentication", C: "Fast Two Access", D: "Secure File Transfer" }, answer: "B", difficulty: "medio" },
        { q: "Qual a porta TCP/IP padrão para o protocolo HTTP?", options: { A: "21", B: "80", C: "23", D: "443" }, answer: "B", difficulty: "medio" },
        { q: "O que é 'open source' (código aberto)?", options: { A: "Software caro", B: "Software com código-fonte público e modificável", C: "Software exclusivo", D: "Software sem bugs" }, answer: "B", difficulty: "medio" },
        { q: "Qual o principal benefício do uso de SSD em vez de HD?", options: { A: "Maior capacidade de armazenamento", B: "Menor custo", C: "Velocidade de leitura/escrita superior", D: "Maior durabilidade contra quedas" }, answer: "C", difficulty: "medio" },
        { q: "O que significa 'ping' em redes?", options: { A: "Desconectar", B: "Testar a conectividade entre dois hosts", C: "Aumentar a velocidade", D: "Enviar um e-mail" }, answer: "B", difficulty: "medio" },
        { q: "Qual a função do 'Firewall'?", options: { A: "Acelerar a internet", B: "Filtrar e controlar o tráfego de rede", C: "Otimizar o disco", D: "Desfragmentar arquivos" }, answer: "B", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "Qual o protocolo de segurança que antecede o endereço de um site seguro?", options: { A: "HTTP", B: "TCP/IP", C: "HTTPS", D: "FTP" }, answer: "C", difficulty: "dificil" },
        { q: "O que é 'Polimorfismo' em Programação Orientada a Objetos (POO)?", options: { A: "Capacidade de herdar classes", B: "Capacidade de uma função ter múltiplas formas", C: "Ocultar detalhes de implementação", D: "Criação de novas instâncias" }, answer: "B", difficulty: "dificil" },
        { q: "Em qual camada do modelo OSI o roteador opera?", options: { A: "Física", B: "Enlace", C: "Rede", D: "Transporte" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o termo para o processo de converter código-fonte em linguagem de máquina de uma só vez?", options: { A: "Interpretação", B: "Compilação", C: "Debug", D: "Linkagem" }, answer: "B", difficulty: "dificil" },
        { q: "O que é 'DNS Spoofing'?", options: { A: "Um tipo de vírus", B: "Um ataque que redireciona o tráfego de um site para outro malicioso", C: "Otimização de rede", D: "Um firewall" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o algoritmo de criptografia assimétrica mais comum?", options: { A: "AES", B: "RSA", C: "MD5", D: "SHA-256" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o conceito que garante que um sistema só aceitará mudanças se a transação for concluída integralmente ou não ocorrer ('all or nothing')?", options: { A: "Isolamento", B: "Durabilidade", C: "Consistência", D: "Atomicidade" }, answer: "D", difficulty: "dificil" },
        { q: "Qual a diferença entre IPv4 e IPv6?", options: { A: "V4 tem 128 bits e V6 tem 32 bits", B: "V4 tem 32 bits e V6 tem 128 bits", C: "V4 é mais novo", D: "V6 é obsoleto" }, answer: "B", difficulty: "dificil" },
        { q: "Em programação funcional, o que é uma 'função pura'?", options: { A: "Não tem variáveis", B: "Não tem efeitos colaterais e sempre retorna a mesma saída para a mesma entrada", C: "Só usa loops", D: "É escrita em linguagem de máquina" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a finalidade de um balanceador de carga em arquitetura de software?", options: { A: "Aumentar o custo", B: "Distribuir o tráfego entre múltiplos servidores para melhorar desempenho e disponibilidade", C: "Monitorar a segurança", D: "Apenas salvar dados" }, answer: "B", difficulty: "dificil" },
        { q: "O que é o 'DOM' em desenvolvimento web?", options: { A: "Linguagem de estilos", B: "Modelo de Objeto de Documento (Document Object Model)", C: "Protocolo de rede", D: "Uma biblioteca JavaScript" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o ataque onde um invasor se coloca entre duas partes para interceptar a comunicação?", options: { A: "Phishing", B: "Man-in-the-Middle (MITM)", C: "Brute Force", D: "Denial of Service" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o termo para a etapa final de otimização do código antes da execução?", options: { A: "Parsing", B: "Lexing", C: "Linkagem", D: "Compilação" }, answer: "C", difficulty: "dificil" },
        { q: "O que a Lei de Moore descreve?", options: { A: "O aumento da capacidade de armazenamento", B: "O dobramento da capacidade de processamento de microprocessadores a cada ~2 anos", C: "A velocidade da internet", D: "O aumento do número de programadores" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome da interface de baixo nível que inicializa o hardware (sistema de boot)?", options: { A: "SO", B: "BIOS/UEFI", C: "CLI", D: "GUI" }, answer: "B", difficulty: "dificil" },
        { q: "O que é um 'hash' em criptografia?", options: { A: "Um texto criptografado que pode ser revertido", B: "Uma chave secreta", C: "Uma impressão digital digital e unidirecional de dados", D: "Um tipo de cache" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a função do comando 'git pull'?", options: { A: "Enviar mudanças locais para o servidor", B: "Baixar e integrar mudanças do repositório remoto", C: "Criar um novo branch", D: "Visualizar o status" }, answer: "B", difficulty: "dificil" },
    ],
    biblia: [
        // FÁCIL (17 Questões)
        { q: "Quem foi o primeiro homem na Terra, segundo o Gênesis?", options: { A: "Noé", B: "Abraão", C: "Adão", D: "Moisés" }, answer: "C", difficulty: "facil" },
        { q: "Quantos Evangelhos existem no Novo Testamento?", options: { A: "Três", B: "Quatro", C: "Cinco", D: "Seis" }, answer: "B", difficulty: "facil" },
        { q: "Quem foi o profeta que foi engolido por um grande peixe?", options: { A: "Isaías", B: "Elias", C: "Jonas", D: "Jeremias" }, answer: "C", difficulty: "facil" },
        { q: "Qual o livro que narra a criação do mundo?", options: { A: "Êxodo", B: "Gênesis", C: "Levítico", D: "Números" }, answer: "B", difficulty: "facil" },
        { q: "Quem é conhecido por ter recebido os Dez Mandamentos?", options: { A: "Abraão", B: "Jesus", C: "Moisés", D: "Davi" }, answer: "C", difficulty: "facil" },
        { q: "Qual o nome do jardim onde Adão e Eva viviam?", options: { A: "Canaã", B: "Babilônia", C: "Éden", D: "Gólgota" }, answer: "C", difficulty: "facil" },
        { q: "Qual dos discípulos era conhecido como 'o amado'?", options: { A: "Pedro", B: "Tiago", C: "João", D: "Judas" }, answer: "C", difficulty: "facil" },
        { q: "Quantas pessoas foram salvas na arca de Noé?", options: { A: "4", B: "6", C: "8", D: "10" }, answer: "C", difficulty: "facil" },
        { q: "Qual o nome do gigante que Davi derrotou?", options: { A: "Golias", B: "Sansão", C: "Caim", D: "Saul" }, answer: "A", difficulty: "facil" },
        { q: "Qual o nome da mãe de Jesus?", options: { A: "Maria Madalena", B: "Sara", C: "Maria", D: "Rute" }, answer: "C", difficulty: "facil" },
        { q: "Qual o primeiro milagre de Jesus, segundo o Evangelho de João?", options: { A: "Cura do cego", B: "Multiplicação dos pães", C: "Transformação da água em vinho", D: "Andar sobre as águas" }, answer: "C", difficulty: "facil" },
        { q: "Qual o apóstolo que negou Jesus três vezes?", options: { A: "João", B: "Pedro", C: "Tomé", D: "André" }, answer: "B", difficulty: "facil" },
        { q: "Quem foi o rei de Israel conhecido por sua grande sabedoria?", options: { A: "Davi", B: "Saul", C: "Salomão", D: "Roboão" }, answer: "C", difficulty: "facil" },
        { q: "Qual a última palavra de Jesus na cruz, segundo João?", options: { A: "Pai, perdoa-les...", B: "Tenho sede", C: "Está consumado", D: "Em tuas mãos" }, answer: "C", difficulty: "facil" },
        { q: "Qual o nome do irmão de Moisés, porta-voz de Deus?", options: { A: "Jetro", B: "Arão", C: "Josué", D: "Calebe" }, answer: "B", difficulty: "facil" },
        { q: "Qual o nome do local onde Jesus foi crucificado?", options: { A: "Belém", B: "Nazaré", C: "Gólgota", D: "Jerusalém" }, answer: "C", difficulty: "facil" },
        { q: "Qual o livro da Bíblia composto majoritariamente por cânticos e orações?", options: { A: "Provérbios", B: "Salmos", C: "Cântico dos Cânticos", D: "Eclesiastes" }, answer: "B", difficulty: "facil" },

        // MÉDIO (17 Questões)
        { q: "Quantos dias durou o Dilúvio?", options: { A: "7 dias", B: "40 dias e 40 noites", C: "120 dias", D: "3 dias" }, answer: "B", difficulty: "medio" },
        { q: "Quem libertou os israelitas da escravidão no Egito?", options: { A: "José", B: "Abraão", C: "Moisés", D: "Elias" }, answer: "C", difficulty: "medio" },
        { q: "Qual a cidade onde Jesus nasceu?", options: { A: "Nazaré", B: "Jerusalém", C: "Belém", D: "Samaria" }, answer: "C", difficulty: "medio" },
        { q: "Onde o apóstolo Paulo foi derrubado por uma luz intensa e se converteu?", options: { A: "Corinto", B: "Roma", C: "Estrada de Damasco", D: "Atenas" }, answer: "C", difficulty: "medio" },
        { q: "Qual o profeta que desafiou os profetas de Baal no Monte Carmelo?", options: { A: "Isaías", B: "Jeremias", C: "Elias", D: "Ezequiel" }, answer: "C", difficulty: "medio" },
        { q: "Qual o significado do nome 'Emanuel'?", options: { A: "Deus é meu pastor", B: "Deus conosco", C: "Príncipe da paz", D: "Rei da justiça" }, answer: "B", difficulty: "medio" },
        { q: "Quem era o governador romano que condenou Jesus à crucificação?", options: { A: "Herodes", B: "Caifás", C: "Pilatos", D: "Barrabás" }, answer: "C", difficulty: "medio" },
        { q: "Qual o nome do livro que segue o Gênesis no Antigo Testamento?", options: { A: "Números", B: "Êxodo", C: "Deuteronômio", D: "Josué" }, answer: "B", difficulty: "medio" },
        { q: "Qual a profecia sobre a cidade de Tiro?", options: { A: "Destruição total, varrida como rocha nua.", B: "Seria a capital de Israel.", C: "Permaneceria intocável.", D: "Seria atacada, mas se recuperaria." }, answer: "A", difficulty: "medio" },
        { q: "Qual a primeira tentação de Jesus no deserto?", options: { A: "Poder e glória", B: "Transformar pedra em pão", C: "Se atirar do pináculo do Templo", D: "Riquezas" }, answer: "B", difficulty: "medio" },
        { q: "Qual o nome do monte onde, segundo a tradição, Moisés recebeu os Dez Mandamentos?", options: { A: "Monte das Oliveiras", B: "Monte Hermom", C: "Monte Sinai", D: "Monte Carmelo" }, answer: "C", difficulty: "medio" },
        { q: "Qual o livro conhecido como o 'Quinto Evangelho' por detalhar a vida e milagres de Cristo?", options: { A: "Mateus", B: "Marcos", C: "Isaías", D: "João" }, answer: "C", difficulty: "medio" },
        { q: "Qual o nome do anjo que anunciou o nascimento de Jesus a Maria?", options: { A: "Miguel", B: "Gabriel", C: "Rafael", D: "Uriel" }, answer: "B", difficulty: "medio" },
        { q: "Em que lugar Jesus fez a 'Oração do Pai Nosso'?", options: { A: "No Templo", B: "Na casa de Maria", C: "No Sermão da Montanha", D: "No deserto" }, answer: "C", difficulty: "medio" },
        { q: "Quem escreveu a maioria dos Salmos?", options: { A: "Salomão", B: "Moisés", C: "Davi", D: "Asafe" }, answer: "C", difficulty: "medio" },
        { q: "Qual o nome da esposa de Abraão?", options: { A: "Raquel", B: "Rebeca", C: "Sara", D: "Lia" }, answer: "C", difficulty: "medio" },
        { q: "Qual a expressão usada para descrever o retorno de Jesus (segundo Apocalipse)?", options: { A: "O grande dia", B: "A segunda vinda", C: "O arrebatamento", D: "O juízo final" }, answer: "B", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "Qual livro do Novo Testamento começa com: 'No princípio era o Verbo'?", options: { A: "Mateus", B: "Atos", C: "Romanos", D: "João" }, answer: "D", difficulty: "dificil" },
        { q: "Qual a primeira Epístola de Paulo escrita (cronologicamente)?", options: { A: "Romanos", B: "Gálatas", C: "1 Tessalonicenses", D: "Filipenses" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o nome do sumo sacerdote que conspirou contra Jesus?", options: { A: "Herodes", B: "Anás", C: "Caifás", D: "Gamaliel" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a única mulher mencionada na 'Galeria da Fé' (Hebreus 11)?", options: { A: "Ester", B: "Rute", C: "Sara", D: "Rebeca" }, answer: "C", difficulty: "dificil" },
        { q: "Quantas leis mosaicas (mandamentos) estão listadas na Torá (Pentateuco)?", options: { A: "10", B: "613", C: "7", D: "150" }, answer: "B", difficulty: "dificil" },
        { q: "Qual livro de Sabedoria trata majoritariamente da vaidade da vida?", options: { A: "Provérbios", B: "Jó", C: "Eclesiastes", D: "Salmos" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o nome do servo que teve a orelha decepada por Pedro no Getsêmani?", options: { A: "Malco", B: "Ananias", C: "Estêvão", D: "Barnabé" }, answer: "A", difficulty: "dificil" },
        { q: "Quem escreveu o Livro do Apocalipse?", options: { A: "Paulo", B: "Lucas", C: "João", D: "Pedro" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o tema central da Epístola aos Romanos?", options: { A: "A vinda de Cristo", B: "A justificação pela fé", C: "O amor ao próximo", D: "O fim dos tempos" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome do rio onde João Batista batizava?", options: { A: "Tigre", B: "Eufrates", C: "Jordão", D: "Nilo" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o único milagre registrado em todos os quatro Evangelhos?", options: { A: "Cura do cego de Jericó", B: "Ressurreição de Lázaro", C: "Andar sobre as águas", D: "Multiplicação dos pães e peixes" }, answer: "D", difficulty: "dificil" },
        { q: "Qual a figura profética que representava a Babilônia no livro de Daniel?", options: { A: "Cabeça de ouro", B: "Braços de prata", C: "Peito de bronze", D: "Pés de ferro e barro" }, answer: "A", difficulty: "dificil" },
        { q: "Qual o profeta que foi contemporâneo de Davi e o repreendeu por seu pecado?", options: { A: "Samuel", B: "Natã", C: "Aías", D: "Gade" }, answer: "B", difficulty: "dificil" },
        { q: "Quem era o cego de Jericó que foi curado por Jesus?", options: { A: "Lázaro", B: "Zaqueu", C: "Bartimeu", D: "Malaquias" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o número que representa a imperfeição e o mal no Apocalipse?", options: { A: "7", B: "12", C: "666", D: "40" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a ordem das quatro bestas na visão de Daniel?", options: { A: "Leão, Urso, Leopardo, Besta Terrível", B: "Urso, Leão, Leopardo, Besta Terrível", C: "Leopardo, Urso, Leão, Besta Terrível", D: "Besta Terrível, Leão, Urso, Leopardo" }, answer: "A", difficulty: "dificil" },
        { q: "Qual dos apóstolos, exceto Judas Iscariotes, não morreu de forma natural, segundo a tradição?", options: { A: "João", B: "André", C: "Tomé", D: "Filipe" }, answer: "A", difficulty: "dificil" },
    ],
    psicologia: [
        // FÁCIL (17 Questões)
        { q: "O que estuda a Psicologia?", options: { A: "A estrutura das rochas", B: "A mente e o comportamento humano", C: "O movimento dos planetas", D: "A evolução das espécies" }, answer: "B", difficulty: "facil" },
        { q: "Qual a fase do desenvolvimento de Freud associada à oralidade?", options: { A: "Fase Anal", B: "Fase Fálica", C: "Fase Oral", D: "Período de Latência" }, answer: "C", difficulty: "facil" },
        { q: "Qual o termo para o estudo das emoções?", options: { A: "Cognição", B: "Afeto", C: "Comportamento", D: "Intuição" }, answer: "B", difficulty: "facil" },
        { q: "Quem é considerado o pai do Behaviorismo (comportamentalismo)?", options: { A: "Freud", B: "Rogers", C: "Watson", D: "Jung" }, answer: "C", difficulty: "facil" },
        { q: "Qual o principal método usado na Psicanálise?", options: { A: "Choque elétrico", B: "Intervenção cirúrgica", C: "Associação livre", D: "Hipnose" }, answer: "C", difficulty: "facil" },
        { q: "Qual a emoção básica associada à evitação e proteção?", options: { A: "Felicidade", B: "Raiva", C: "Medo", D: "Tristeza" }, answer: "C", difficulty: "facil" },
        { q: "O que é 'memória de curto prazo'?", options: { A: "Memória permanente", B: "Capacidade limitada de reter informação por pouco tempo", C: "Conhecimento geral", D: "Habilidades motoras" }, answer: "B", difficulty: "facil" },
        { q: "Qual o termo para a repetição de uma ação sem propósito aparente (comportamento ritualístico)?", options: { A: "Compulsão", B: "Fobia", C: "Ansiedade", D: "Depressão" }, answer: "A", difficulty: "facil" },
        { q: "Qual o sentido que lida com a percepção de si mesmo no espaço?", options: { A: "Visão", B: "Audição", C: "Propriocepção", D: "Olfato" }, answer: "C", difficulty: "facil" },
        { q: "Qual dos seguintes é um transtorno do humor?", options: { A: "Esquizofrenia", B: "Transtorno Bipolar", C: "TDAH", D: "Autismo" }, answer: "B", difficulty: "facil" },
        { q: "O que significa 'Inconsciente' para Freud?", options: { A: "Parte da mente acessível a qualquer momento", B: "Memórias recentes", C: "Conteúdos reprimidos e inacessíveis diretamente", D: "A parte racional da mente" }, answer: "C", difficulty: "facil" },
        { q: "Qual o estágio de desenvolvimento de Piaget onde a criança usa a lógica abstrata?", options: { A: "Sensório-motor", B: "Pré-operatório", C: "Operações concretas", D: "Operações formais" }, answer: "D", difficulty: "facil" },
        { q: "Qual o termo para o comportamento aprendido através de recompensa/punição?", options: { A: "Condicionamento clássico", B: "Condicionamento operante", C: "Aprendizagem observacional", D: "Insight" }, answer: "B", difficulty: "facil" },
        { q: "O que é 'Percepção'?", options: { A: "O estímulo puro", B: "O processo de organizar e interpretar a informação sensorial", C: "A capacidade de falar", D: "A emoção" }, answer: "B", difficulty: "facil" },
        { q: "O que são 'mecanismos de defesa'?", options: { A: "Técnicas de relaxamento", B: "Estratégias inconscientes para lidar com a ansiedade", C: "Habilidades sociais", D: "Tipos de medicação" }, answer: "B", difficulty: "facil" },
        { q: "Qual dos seguintes é um sintoma primário de Ansiedade Generalizada (TAG)?", options: { A: "Falta de apetite", B: "Preocupação excessiva e incontrolável", C: "Alucinações", D: "Dificuldade de concentração" }, answer: "B", difficulty: "facil" },
        { q: "Qual a função do 'Ego' na teoria freudiana?", options: { A: "Prazer imediato", B: "Moralidade", C: "Mediador entre Id e realidade", D: "Instinto" }, answer: "C", difficulty: "facil" },
        
        // MÉDIO (17 Questões)
        { q: "Quem é o pai da Psicanálise?", options: { A: "Carl Rogers", B: "B.F. Skinner", C: "Sigmund Freud", D: "Ivan Pavlov" }, answer: "C", difficulty: "medio" },
        { q: "Qual termo se refere à capacidade de se colocar no lugar do outro?", options: { A: "Simpatia", B: "Empatia", C: "Apatia", D: "Altruísmo" }, answer: "B", difficulty: "medio" },
        { q: "O que é 'insight' em Psicologia Cognitiva?", options: { A: "Repetição de erros", B: "Aprendizagem lenta", C: "Compreensão súbita e clara de um problema", D: "Esquecimento" }, answer: "C", difficulty: "medio" },
        { q: "Qual o conceito de Maslow que representa a satisfação das necessidades básicas (ex: comida, sono)?", options: { A: "Estima", B: "Fisiológicas", C: "Segurança", D: "Auto-realização" }, answer: "B", difficulty: "medio" },
        { q: "O que é o 'Complexo de Édipo'?", options: { A: "Medo de espaços abertos", B: "Desejo inconsciente da criança pelo pai do sexo oposto", C: "Transtorno de personalidade", D: "Rejeição à figura paterna" }, answer: "B", difficulty: "medio" },
        { q: "Qual tipo de condicionamento envolve a associação de um estímulo neutro a um estímulo incondicionado?", options: { A: "Operante", B: "Clássico", C: "Social", D: "Aversivo" }, answer: "B", difficulty: "medio" },
        { q: "O que são 'heurísticas' na tomada de decisão?", options: { A: "Métodos complexos de cálculo", B: "Regras práticas (atalhos mentais) para simplificar decisões", C: "Decisões totalmente racionais", D: "Erros de lógica" }, answer: "B", difficulty: "medio" },
        { q: "Qual a principal crítica ao Behaviorismo de Skinner?", options: { A: "Foco excessivo na mente", B: "Ignora processos mentais internos", C: "Estudos apenas em humanos", D: "Falta de experimentos" }, answer: "B", difficulty: "medio" },
        { q: "O que é a 'Dissonância Cognitiva'?", options: { A: "Conflito entre duas ou mais emoções", B: "Conflito entre atitudes, crenças ou comportamentos", C: "Perda de memória", D: "Falta de sono" }, answer: "B", difficulty: "medio" },
        { q: "Qual o campo da Psicologia que estuda a relação entre o cérebro e o comportamento?", options: { A: "Psicologia Social", B: "Neuropsicologia", C: "Psicologia Clínica", D: "Psicologia da Educação" }, answer: "B", difficulty: "medio" },
        { q: "O que o teste de Rorschach (Manchas de Tinta) visa avaliar?", options: { A: "Inteligência", B: "Personalidade e funcionamento emocional inconsciente", C: "Habilidades motoras", D: "Memória" }, answer: "B", difficulty: "medio" },
        { q: "Qual a 'catarse' em Psicanálise?", options: { A: "O ato de mentir", B: "Liberação de emoções reprimidas", C: "O processo de repressão", D: "O estágio final do sono" }, answer: "B", difficulty: "medio" },
        { q: "Qual a diferença entre 'ilusão' e 'alucinação'?", options: { A: "Ilusão é real, alucinação é falsa.", B: "Ilusão é percepção distorcida de estímulo real; alucinação é percepção sem estímulo.", C: "São sinônimos.", D: "Ilusão é visual, alucinação é auditiva." }, answer: "B", difficulty: "medio" },
        { q: "Qual o termo para o medo irracional e persistente de um objeto ou situação específica?", options: { A: "Transtorno de Ansiedade", B: "Fobia", C: "Estresse", D: "Pânico" }, answer: "B", difficulty: "medio" },
        { q: "Quem desenvolveu a terapia centrada no cliente?", options: { A: "Aaron Beck", B: "Carl Rogers", C: "Albert Ellis", D: "Victor Frankl" }, answer: "B", difficulty: "medio" },
        { q: "Qual a principal característica do Transtorno de Personalidade Borderline?", options: { A: "Isolamento social", B: "Instabilidade emocional e nos relacionamentos", C: "Grandiosidade", D: "Excessiva ordem" }, answer: "B", difficulty: "medio" },
        { q: "O que é 'Regressão' como mecanismo de defesa?", options: { A: "Voltar a um estágio de desenvolvimento anterior", B: "Avançar rapidamente", C: "Ignorar problemas", D: "Tornar-se agressivo" }, answer: "A", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "O que é 'Cognição'?", options: { A: "Emoção pura", B: "Processos mentais para adquirir conhecimento", C: "Comportamento observável", D: "Instinto" }, answer: "B", difficulty: "dificil" },
        { q: "Qual conceito de Carl Jung descreve as imagens e temas universais que derivam do inconsciente coletivo?", options: { A: "Complexo de Édipo", B: "Arquétipos", C: "Sombra", D: "Persona" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o nome do teste de personalidade mais famoso baseado no modelo Big Five (OCEAN)?", options: { A: "MMPI", B: "Rorschach", C: "NEO-PI-R", D: "TAT" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o termo usado para descrever a tendência do paciente em transferir sentimentos e padrões de relacionamento passados para o terapeuta?", options: { A: "Empatia", B: "Resistência", C: "Transferência", D: "Contratransferência" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o princípio da Gestalt que afirma que tendemos a preencher as lacunas em figuras incompletas?", options: { A: "Proximidade", B: "Similaridade", C: "Fechamento", D: "Continuidade" }, answer: "C", difficulty: "dificil" },
        { q: "Qual dos seguintes é um neuropeptídeo associado ao vínculo e confiança?", options: { A: "Dopamina", B: "Serotonina", C: "Oxitocina", D: "GABA" }, answer: "C", difficulty: "dificil" },
        { q: "O que é 'Reforço Negativo' no Condicionamento Operante?", options: { A: "Punição", B: "Adição de um estímulo aversivo", C: "Remoção de um estímulo aversivo para aumentar um comportamento", D: "Dar um prêmio" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a abordagem de Viktor Frankl focada no sentido da vida?", options: { A: "Análise Transacional", B: "Logoterapia", C: "Gestalt-terapia", D: "Terapia Cognitivo-Comportamental" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o termo para o estágio do sono onde ocorrem sonhos vívidos (Rapid Eye Movement)?", options: { A: "NREM 1", B: "NREM 2", C: "REM", D: "Sono profundo" }, answer: "C", difficulty: "dificil" },
        { q: "Qual a crítica principal à teoria de desenvolvimento moral de Kohlberg?", options: { A: "Foco excessivo em emoções", B: "Viés cultural e de gênero (favorece o raciocínio masculino)", C: "Ignora o estágio adulto", D: "Não usa dilemas" }, answer: "B", difficulty: "dificil" },
        { q: "O que é 'Amnésia Retrógrada'?", options: { A: "Incapacidade de formar novas memórias", B: "Perda de memórias passadas (anteriores ao evento)", C: "Esquecimento de habilidades", D: "Perda de memória por trauma" }, answer: "B", difficulty: "dificil" },
        { q: "O que é 'Efeito Forer' (ou Barnum)?", options: { A: "Tendência a superestimar a inteligência", B: "Aceitar descrições de personalidade vagas como precisas sobre si mesmo", C: "Medo de palhaços", D: "Rejeição a elogios" }, answer: "B", difficulty: "dificil" },
        { q: "Qual o mecanismo de defesa onde impulsos inaceitáveis são redirecionados para um objeto ou pessoa mais fraca?", options: { A: "Racionalização", B: "Projeção", C: "Deslocamento", D: "Sublimação" }, answer: "C", difficulty: "dificil" },
        { q: "O que o 'Teste da Janela de Johari' busca identificar?", options: { A: "Nível de estresse", B: "Áreas da personalidade conhecidas e desconhecidas por si mesmo e pelos outros", C: "QI", D: "Transtornos mentais" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a abordagem que estuda a experiência subjetiva, a liberdade de escolha e o potencial humano?", options: { A: "Behaviorismo", B: "Humanismo", C: "Psicodinâmica", D: "Evolucionista" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a classificação DSM-5 para o transtorno de personalidade que envolve grandiosidade e falta de empatia?", options: { A: "Antissocial", B: "Borderline", C: "Histriônico", D: "Narcisista" }, answer: "D", difficulty: "dificil" },
        { q: "Qual o conceito de Piaget que permite ao indivíduo encaixar novas informações em esquemas cognitivos existentes?", options: { A: "Acomodação", B: "Assimilação", C: "Equilibração", D: "Adaptação" }, answer: "B", difficulty: "dificil" },
    ],
    direito: [
        // FÁCIL (17 Questões)
        { q: "Qual o documento legal máximo de um país, onde estão contidas as regras fundamentais?", options: { A: "Código Civil", B: "Lei Ordinária", C: "Constituição", D: "Decreto" }, answer: "C", difficulty: "facil" },
        { q: "Qual ramo do Direito trata da proteção dos trabalhadores?", options: { A: "Direito Civil", B: "Direito Penal", C: "Direito do Trabalho", D: "Direito Constitucional" }, answer: "C", difficulty: "facil" },
        { q: "Qual a maioridade civil no Brasil?", options: { A: "16 anos", B: "18 anos", C: "21 anos", D: "14 anos" }, answer: "B", difficulty: "facil" },
        { q: "Qual a função do Poder Judiciário?", options: { A: "Criar leis", B: "Executar leis", C: "Julgar e aplicar leis", D: "Fiscalizar o governo" }, answer: "C", difficulty: "facil" },
        { q: "O que é 'dano moral'?", options: { A: "Prejuízo financeiro", B: "Ofensa à honra, imagem ou integridade psicológica", C: "Dano físico", D: "Dano ao patrimônio" }, answer: "B", difficulty: "facil" },
        { q: "Qual o nome da lei que trata das relações de consumo?", options: { A: "Código Civil", B: "Código de Defesa do Consumidor (CDC)", C: "CLT", D: "Estatuto da Criança e do Adolescente (ECA)" }, answer: "B", difficulty: "facil" },
        { q: "Qual o termo para o ato de cometer um crime?", options: { A: "Ilícito civil", B: "Infração administrativa", C: "Delito ou crime", D: "Contravenção" }, answer: "C", difficulty: "facil" },
        { q: "Qual a sigla para a Consolidação das Leis do Trabalho?", options: { A: "CPC", B: "CLT", C: "CDC", D: "CC" }, answer: "B", difficulty: "facil" },
        { q: "O que é um 'contrato'?", options: { A: "Uma lei", B: "Um acordo de vontades que cria direitos e obrigações", C: "Uma multa", D: "Um processo judicial" }, answer: "B", difficulty: "facil" },
        { q: "Qual o princípio que garante que o réu não precisa produzir prova contra si mesmo?", options: { A: "Ampla defesa", B: "Contraditório", C: "Não autoincriminação", D: "Devido processo legal" }, answer: "C", difficulty: "facil" },
        { q: "O que é um 'voto de minerva'?", options: { A: "Voto secreto", B: "Voto de qualidade, usado para desempate", C: "Voto nulo", D: "Voto obrigatório" }, answer: "B", difficulty: "facil" },
        { q: "Qual ramo do Direito trata da sucessão (herança)?", options: { A: "Direito de Família", B: "Direito Civil", C: "Direito Empresarial", D: "Direito Constitucional" }, answer: "B", difficulty: "facil" },
        { q: "O que a sigla 'ECA' significa?", options: { A: "Estatuto da Criança e do Adolescente", B: "Emenda Constitucional", C: "Entidade de Controle Ambiental", D: "Execução de Contratos Administrativos" }, answer: "A", difficulty: "facil" },
        { q: "Qual a função do Supremo Tribunal Federal (STF)?", options: { A: "Julgar causas pequenas", B: "Guardar a Constituição Federal", C: "Criar leis estaduais", D: "Executar o orçamento" }, answer: "B", difficulty: "facil" },
        { q: "O que é 'legítima defesa'?", options: { A: "Cometer um crime por ordem", B: "Reagir a uma agressão injusta, atual ou iminente", C: "Desobedecer a lei", D: "Provar a inocência de terceiros" }, answer: "B", difficulty: "facil" },
        { q: "Qual a lei que regula as relações de locação (aluguel)?", options: { A: "Código Civil", B: "Lei do Inquilinato", C: "Código de Defesa do Consumidor", D: "CLT" }, answer: "B", difficulty: "facil" },
        { q: "O que é um 'mandado de segurança'?", options: { A: "Ordem de prisão", B: "Remédio constitucional para proteger direito líquido e certo", C: "Mandato político", D: "Pedido de aposentadoria" }, answer: "B", difficulty: "facil" },

        // MÉDIO (17 Questões)
        { q: "Qual ramo do Direito trata das relações entre o Estado e o cidadão?", options: { A: "Civil", B: "Penal", C: "Administrativo", D: "Trabalho" }, answer: "C", difficulty: "medio" },
        { q: "Qual princípio jurídico garante que ninguém será obrigado a fazer ou deixar de fazer algo senão em virtude de lei?", options: { A: "Legalidade", B: "Igualdade", C: "Isonomia", D: "Publicidade" }, answer: "A", difficulty: "medio" },
        { q: "O que é 'prescrição' no Direito Penal?", options: { A: "Sentença do juiz", B: "Perda do direito de punir pelo Estado, devido ao decurso do tempo", C: "Ato de prender", D: "Prova de inocência" }, answer: "B", difficulty: "medio" },
        { q: "Qual o ramo do Direito que lida com as relações entre países e organismos internacionais?", options: { A: "Direito Empresarial", B: "Direito Civil", C: "Direito Internacional", D: "Direito Constitucional" }, answer: "C", difficulty: "medio" },
        { q: "O que é 'rescisão' de contrato?", options: { A: "Renovação", B: "Término antecipado do contrato", C: "Modificação de cláusula", D: "Confirmação" }, answer: "B", difficulty: "medio" },
        { q: "Qual a diferença entre 'dolo' e 'culpa' no Direito Penal?", options: { A: "Dolo é intenção, Culpa é imprudência/negligência.", B: "Dolo é leve, Culpa é grave.", C: "Dolo é crime, Culpa é infração.", D: "São sinônimos." }, answer: "A", difficulty: "medio" },
        { q: "O que é 'imunidade parlamentar'?", options: { A: "Não pode ser julgado", B: "Não pode ser preso", C: "Inviolabilidade por opiniões, palavras e votos, entre outras proteções", D: "Isenção de impostos" }, answer: "C", difficulty: "medio" },
        { q: "Qual o princípio da administração pública que exige a finalidade pública dos atos?", options: { A: "Moralidade", B: "Impessoalidade", C: "Legalidade", D: "Publicidade" }, answer: "B", difficulty: "medio" },
        { q: "O que é 'usufruto' no Direito Civil?", options: { A: "Propriedade total", B: "Direito de usar e gozar (fruir) de um bem pertencente a outrem", C: "Doação", D: "Herança" }, answer: "B", difficulty: "medio" },
        { q: "Qual o termo para a pessoa que representa o Ministério Público em um processo?", options: { A: "Juiz", B: "Advogado de defesa", C: "Promotor de Justiça", D: "Delegado" }, answer: "C", difficulty: "medio" },
        { q: "Qual a lei que tipifica os crimes virtuais e a pornografia infantil?", options: { A: "Lei Maria da Penha", B: "Lei Carolina Dieckmann", C: "Lei de Talião", D: "Lei de Execução Penal" }, answer: "B", difficulty: "medio" },
        { q: "O que significa 'In dubio pro reo'?", options: { A: "Na dúvida, pela lei", B: "Na dúvida, a favor do réu", C: "Na dúvida, pela vítima", D: "Na dúvida, pela justiça" }, answer: "B", difficulty: "medio" },
        { q: "Qual a diferença entre 'lei' e 'jurisprudência'?", options: { A: "Lei é escrita, jurisprudência são decisões reiteradas dos tribunais.", B: "Lei é superior à jurisprudência.", C: "São sinônimos.", D: "Jurisprudência é criada pelo Congresso." }, answer: "A", difficulty: "medio" },
        { q: "Qual o nome da ação judicial para proteger o patrimônio público contra ilegalidades?", options: { A: "Mandado de Segurança", B: "Habeas Corpus", C: "Ação Popular", D: "Habeas Data" }, answer: "C", difficulty: "medio" },
        { q: "O que é 'Ato discricionário' da administração pública?", options: { A: "Ato ilegal", B: "Ato em que o administrador tem margem de escolha (oportunidade e conveniência)", C: "Ato obrigatório", D: "Ato secreto" }, answer: "B", difficulty: "medio" },
        { q: "Qual a ordem correta na hierarquia das leis (pirâmide de Kelsen)?", options: { A: "Lei Ordinária, Constituição, Decreto", B: "Decreto, Lei Ordinária, Constituição", C: "Constituição, Leis Infralegais, Decretos", D: "Decretos, Constituição, Leis" }, answer: "C", difficulty: "medio" },
        { q: "O que é 'Coação Moral Irresistível' no Direito Penal?", options: { A: "Causa de diminuição de pena", B: "Causa de exclusão de ilicitude", C: "Causa de exclusão de culpabilidade", D: "Causa de aumento de pena" }, answer: "C", difficulty: "medio" },

        // DIFÍCIL (17 Questões)
        { q: "O que é 'Habeas Corpus'?", options: { A: "Recurso para garantir a propriedade", B: "Garantia de liberdade de locomoção", C: "Processo contra a honra", D: "Lei de proteção ao consumidor" }, answer: "B", difficulty: "dificil" },
        { q: "Qual é o nome dado à fonte do Direito que consiste em decisões reiteradas dos tribunais sobre uma mesma matéria?", options: { A: "Lei", B: "Doutrina", C: "Jurisprudência", D: "Analogia" }, answer: "C", difficulty: "dificil" },
        { q: "Qual o princípio que proíbe o 'bis in idem' (dupla punição pelo mesmo fato)?", options: { A: "Devido processo legal", B: "Isonomia", C: "Non bis in idem", D: "Legalidade" }, answer: "C", difficulty: "dificil" },
        { q: "O que é 'Emenda Constitucional'?", options: { A: "Lei simples", B: "Alteração da Constituição", C: "Decreto do Executivo", D: "Decisão judicial" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a função do 'Amicus Curiae' no processo judicial?", options: { A: "Representar o réu", B: "Ajudar o tribunal com informações técnicas (amigo da corte)", C: "Atuar como testemunha", D: "Atuar como juiz auxiliar" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a diferença entre 'direitos difusos' e 'direitos coletivos'?", options: { A: "Difusos são indeterminados, Coletivos são determinados por grupo.", B: "Difusos são de um grupo, Coletivos são individuais.", C: "São sinônimos.", D: "Difusos são estaduais, Coletivos são federais." }, answer: "A", difficulty: "dificil" },
        { q: "Qual o termo para a responsabilidade do empregador por atos de seus empregados?", options: { A: "Responsabilidade objetiva", B: "Responsabilidade subjetiva", C: "Responsabilidade extracontratual", D: "Responsabilidade solidária" }, answer: "A", difficulty: "dificil" },
        { q: "O que é 'Princípio da Reserva do Possível' no Direito Constitucional?", options: { A: "O Estado só faz o que pode.", B: "Limitação dos direitos sociais pela capacidade financeira do Estado.", C: "Obriga o Estado a gastar mais.", D: "Proíbe a criação de novos direitos." }, answer: "B", difficulty: "dificil" },
        { q: "Qual o conceito que exige que uma norma penal seja aplicada a fatos ocorridos antes de sua entrada em vigor, se for mais benéfica ao réu?", options: { A: "Irretroatividade", B: "Novatio legis incriminadora", C: "Novatio legis in mellius (Retroatividade Benéfica)", D: "Anterioridade" }, answer: "C", difficulty: "dificil" },
        { q: "O que a 'Súmula Vinculante' do STF representa?", options: { A: "Uma opinião", B: "Decisão com efeito obrigatório para os demais órgãos do Judiciário e Administração Pública", C: "Um recurso", D: "Uma lei federal" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a modalidade de licitação usada para aquisição de bens e serviços comuns (critério de menor preço)?", options: { A: "Concorrência", B: "Tomada de Preços", C: "Convite", D: "Pregão" }, answer: "D", difficulty: "dificil" },
        { q: "O que é 'Habeas Data'?", options: { A: "Garantia de prisão", B: "Acesso a informações pessoais em registros públicos", C: "Proteção de dados sigilosos", D: "Ação de despejo" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a diferença entre 'crime tentado' e 'crime consumado'?", options: { A: "Tentado é doloso, Consumado é culposo.", B: "Tentado não se completa por circunstâncias alheias à vontade do agente.", C: "A punição é a mesma.", D: "Tentado é mais grave." }, answer: "B", difficulty: "dificil" },
        { q: "Qual o vício de vontade que ocorre quando há uma declaração enganosa com o objetivo de obter vantagem (engano)", options: { A: "Coação", B: "Erro", C: "Dolo (vício de consentimento)", D: "Lesão" }, answer: "C", difficulty: "dificil" },
        { q: "O que é 'Duplo Grau de Jurisdição'?", options: { A: "Dois juízes no mesmo processo", B: "Direito de recorrer da decisão para um órgão superior (tribunal)", C: "Duas leis diferentes", D: "Julgamento em duas cidades" }, answer: "B", difficulty: "dificil" },
        { q: "Qual a função do Senado Federal no processo legislativo brasileiro?", options: { A: "Propor leis", B: "Revisar as leis da Câmara dos Deputados (Casa Revisora)", C: "Julgar o Presidente", D: "Apenas votar o orçamento" }, answer: "B", difficulty: "dificil" },
        { q: "O que é 'Desapropriação' (por utilidade pública)?", options: { A: "Tomada de propriedade privada pelo Estado, com indenização", B: "Doação de bens", C: "Confisco sem indenização", D: "Ocupação temporária" }, answer: "A", difficulty: "dificil" },
    ]
};


// =========================================================
// === FUNÇÕES DE JOGO (Com Lógica de Áudio) ===
// =========================================================

function loadQuestion() {
    if (currentQuestionIndex >= currentQuestions.length) {
        endGame('all_answered');
        return;
    }

    const q = currentQuestions[currentQuestionIndex];
    
    // 1. Renderização do texto da pergunta (com suporte a LaTeX)
    document.getElementById('question-text').innerHTML = q.q.replace(/(\$.*?\$)/g, (match) => {
        // Remove os sinais de dólar e renderiza a expressão como LaTeX
        return '<span class="latex-math">' + match.slice(1, -1) + '</span>';
    });
    
    // 2. Processamento das opções (CORREÇÃO DE BUG: Garante que todas as opções são renderizadas)
    const optionButtons = document.querySelectorAll('.option-btn');

    optionButtons.forEach(btn => {
        const key = btn.getAttribute('data-key');
        const optionContent = q.options[key]; // Pega o conteúdo da opção (ex: "Mãos" ou "$2x + 1$")

        // Renderiza o conteúdo (optionContent) para garantir que o LaTeX seja processado.
        const renderedOption = optionContent.replace(/(\$.*?\$)/g, (match) => {
             return '<span class="latex-math">' + match.slice(1, -1) + '</span>';
        });

        // O innerHTML agora é a chave + o conteúdo renderizado, garantindo que mesmo opções sem LaTeX apareçam.
        btn.innerHTML = `${key}: ${renderedOption}`;
        
        btn.disabled = false;
        btn.classList.remove('correct', 'incorrect');
        // O listener de retry é controlado pela função checkAnswer para forçar o avanço.
    });

    tryAgainOption.classList.add('hidden-form'); // Oculta o botão de "Próxima Pergunta" (após erro)
    nextQuestionBtn.classList.add('hidden-form'); // Oculta o botão de "Próxima Questão" (após acerto)

    questionAttempted = false;
    startTimer(); 
}

function checkAnswer(selectedKey, selectedButton) {
    if (questionAttempted) return;
    questionAttempted = true;
    clearInterval(timerInterval); 

    const currentQuestion = currentQuestions[currentQuestionIndex];
    const correctAnswerKey = currentQuestion.answer;

    document.querySelectorAll('.option-btn').forEach(btn => btn.disabled = true);

    if (selectedKey === correctAnswerKey) {
        // --- ACERTO: Pontua e avança ---
        correctSound.currentTime = 0;
        correctSound.play(); 

        selectedButton.innerHTML = selectedButton.innerHTML + ' <i class="fas fa-check-circle"></i>';
        selectedButton.classList.add('correct');

        streak++;
        updateScore(currentQuestion.difficulty);

        nextQuestionBtn.classList.remove('hidden-form'); // Avança para a próxima

    } else {
        // --- ERRO: Perde streak e força o avanço (Conforme solicitado) ---
        wrongSound.currentTime = 0;
        wrongSound.play(); 
        selectedButton.classList.add('incorrect');

        // Mostra a resposta correta
        const correctButton = document.querySelector(`.option-btn[data-key="${correctAnswerKey}"]`);
        correctButton.innerHTML = correctButton.innerHTML + ' <i class="fas fa-check-circle"></i>';
        correctButton.classList.add('correct');

        streak = 0;

        // Oculta o botão de acerto e exibe o de avanço/fim do jogo
        tryAgainOption.classList.remove('hidden-form'); 
        tryAgainOption.innerHTML = 'Próxima Pergunta <i class="fas fa-arrow-right"></i>';
        tryAgainOption.onclick = nextQuestion; // Redireciona o clique para a próxima questão
    }

    updateStreakDisplay();
    saveUserData();
}

/** * A função retryQuestion() foi removida/desativada para implementar o avanço forçado após o erro.
 */

function nextQuestion() {
    tryAgainOption.classList.add('hidden-form');
    nextQuestionBtn.classList.add('hidden-form');
    // Reinicializa o botão de Tentar Novamente (agora "Próxima Pergunta") para o estado original
    // Isso é importante caso o HTML original ainda tenha o onclick para retryQuestion
    tryAgainOption.innerHTML = 'Tentar Novamente <i class="fas fa-redo"></i>'; 
    tryAgainOption.onclick = nextQuestion; // Mantém o comportamento de avanço, mas a classe hidden o esconde.

    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        endGame('all_answered');
    }
}

// =========================================================
// === FUNÇÕES DE PONTUAÇÃO, NÍVEL E RANKING ===
// =========================================================

function getBasePoints(level) {
    switch (level) {
        case 'facil': return 50;
        case 'medio': return 100;
        case 'dificil': return 150;
        default: return 100;
    }
}

function updateScore(difficulty) {
    const base = getBasePoints(difficulty);
    const streakBonus = (streak >= 3) ? (base * 0.25) : 0;
    const levelBonus = (currentUser && currentUser.levelIndex < LEVELS.length) ? LEVELS[currentUser.levelIndex].scoreBonus : 0;
    
    const points = base + streakBonus + levelBonus;
    currentScore += points;
    
    if (currentUser) {
        currentUser.totalCorrectAnswers += 1;
        checkLevelUp();
    }
    updateScoreDisplay();
}

function checkLevelUp() {
    const nextLevelIndex = currentUser.levelIndex + 1;
    if (nextLevelIndex < LEVELS.length && 
        currentUser.totalCorrectAnswers >= LEVELS[nextLevelIndex].requiredCorrectAnswers) {
        
        currentUser.levelIndex = nextLevelIndex;
        currentUser.levelName = LEVELS[nextLevelIndex].name;
        alert(`🎉 Parabéns! Você subiu para o Nível ${currentUser.levelName}! Seus próximos acertos valerão mais.`);
        updateWelcomeMessage();
    }
}

function updateScoreDisplay() {
    scoreQuizElement.textContent = `⭐ Pontos: ${Math.round(currentScore)}`;
}

function updateStreakDisplay() {
    streakCounterElement.textContent = `🔥 Streak: ${streak}`;
}

function startTimer() {
    let currentTimer = maxTime;
    timerElement.textContent = `⏱️ Tempo: ${currentTimer}s`;
    timerElement.classList.remove('timer-alert');

    timerInterval = setInterval(() => {
        currentTimer--;
        timerElement.textContent = `⏱️ Tempo: ${currentTimer}s`;

        if (currentTimer <= 10) {
            timerElement.classList.add('timer-alert');
        }

        if (currentTimer <= 0) {
            clearInterval(timerInterval);
            wrongSound.currentTime = 0;
            wrongSound.play(); 
            
            document.querySelectorAll('.option-btn').forEach(btn => btn.disabled = true);
            alert("Tempo esgotado! A resposta correta será exibida, clique em 'Próxima Pergunta'.");
            
            // Simula o erro para mostrar a resposta correta e forçar o avanço
            questionAttempted = true;
            streak = 0;
            updateStreakDisplay();
            
            const currentQuestion = currentQuestions[currentQuestionIndex];
            const correctAnswerKey = currentQuestion.answer;
            const correctButton = document.querySelector(`.option-btn[data-key="${correctAnswerKey}"]`);
            correctButton.innerHTML = correctButton.innerHTML + ' <i class="fas fa-check-circle"></i>';
            correctButton.classList.add('correct');
            
            tryAgainOption.classList.remove('hidden-form');
            tryAgainOption.innerHTML = 'Próxima Pergunta <i class="fas fa-arrow-right"></i>';
            tryAgainOption.onclick = nextQuestion;
            nextQuestionBtn.classList.add('hidden-form');
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function confirmQuit() {
    if (confirm("Você deseja sair do quiz e retornar ao Menu Principal? Sua pontuação será salva.")) {
        endGame('quit');
    }
}

function endGame(reason) {
    stopTimer();
    
    if (currentUser) {
        if (currentScore > currentUser.highestScore) {
            currentUser.highestScore = currentScore;
            document.getElementById('record-message').textContent = `🎉 NOVO RECORDE PESSOAL: ${Math.round(currentScore)} pontos.`;
        } else {
            document.getElementById('record-message').textContent = `Seu Recorde: ${Math.round(currentUser.highestScore)} pontos.`;
        }
        saveUserData();
    }

    document.getElementById('final-score').textContent = Math.round(currentScore);
    document.getElementById('final-level').textContent = currentUser ? currentUser.levelName : LEVELS[0].name;
    
    showScreen('result-screen');
}

function loadRanking() {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    let rankingArray = Object.values(users)
        .sort((a, b) => b.highestScore - a.highestScore)
        .slice(0, 10); // Top 10

    const listContainer = document.getElementById('ranking-list');
    listContainer.innerHTML = '<h3>Top 10 Jogadores</h3>';

    if (rankingArray.length === 0) {
        listContainer.innerHTML += '<p>Nenhum dado de ranking ainda.</p>';
        return;
    }

    rankingArray.forEach((user, index) => {
        const rankElement = document.createElement('div');
        rankElement.className = 'ranking-item';
        const userName = user.email.split('@')[0];
        rankElement.innerHTML = `
            <p>#${index + 1} - <strong>${userName}</strong> (Nível: ${user.levelName || 'Iniciante'})</p>
            <p>Pontos: <span>${Math.round(user.highestScore)}</span></p>
        `;
        listContainer.appendChild(rankElement);
    });
}

// =========================================================
// === FUNÇÕES DE LOGIN/REGISTRO/SUPORTE (MANTIDAS) ===
// =========================================================

function saveUserData() {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        users[currentUser.email] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    } else {
        localStorage.removeItem('currentUser');
    }
}

function loadUserData() {
    loginForm = document.getElementById('login-form');
    registerForm = document.getElementById('register-form');
    
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        // Garante que o usuário tem as chaves de nível se for um usuário antigo
        if (currentUser.levelIndex === undefined) {
             currentUser.levelIndex = 0;
             currentUser.levelName = LEVELS[0].name;
             currentUser.totalCorrectAnswers = 0;
             saveUserData();
        }
        updateWelcomeMessage();
        showScreen('main-menu-screen');
    } else {
        showScreen('login-screen');
        if (registerForm) registerForm.classList.add('hidden-form');
        if (loginForm) loginForm.classList.remove('hidden-form');
    }
}

function updateWelcomeMessage() {
    if (!currentUser) return;
    const name = currentUser.email.split('@')[0];
    welcomeMessageElement.textContent = `Olá, ${name}!`;
    userCurrentLevelElement.textContent = currentUser.levelName || LEVELS[0].name;
}

function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (users[email] && users[email].password === password) {
        currentUser = users[email];
        updateWelcomeMessage();
        saveUserData();
        showScreen('main-menu-screen');
    } else {
        alert("E-mail ou senha incorretos.");
    }
}

function registerUser() {
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (password.length < 6 || password !== confirmPassword || users[email]) {
        alert("Verifique a senha (mínimo 6 chars) ou se o e-mail já existe.");
        return;
    }

    currentUser = {
        email: email,
        password: password,
        highestScore: 0,
        totalCorrectAnswers: 0,
        levelIndex: 0,
        levelName: LEVELS[0].name
    };
    
    saveUserData();
    updateWelcomeMessage();
    showScreen('main-menu-screen');
    alert("Cadastro realizado com sucesso! Bem-vindo(a).");
}

function logout() {
    currentUser = null;
    saveUserData();
    showScreen('login-screen');
    document.getElementById('login-password').value = '';
}

function switchForm(formType) {
    if (formType === 'register') {
        document.getElementById('register-form').classList.remove('hidden-form');
        document.getElementById('login-form').classList.add('hidden-form');
    } else {
        document.getElementById('login-form').classList.remove('hidden-form');
        document.getElementById('register-form').classList.add('hidden-form');
    }
}

function loginSocial(platform) {
    alert(`Iniciando login com ${platform}. (Simulação)`);
}

function resetPassword() {
    alert("Funcionalidade de recuperação de senha em desenvolvimento.");
}

function showScreen(screenId) {
    screens.forEach(screen => {
        screen.classList.add('hidden');
        screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.remove('hidden');
        targetScreen.classList.add('active');
    }
    
    if (screenId !== 'quiz-screen') {
        stopTimer();
    }
    if (screenId === 'ranking-screen') {
        loadRanking();
    }
}

function selectLevel(level, button) {
    selectedLevel = level;
    document.getElementById('selected-level').value = level;
    document.querySelectorAll('.level-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
}

function startGame() {
    selectedSubject = document.getElementById('subject-selector').value;
    selectedLevel = document.getElementById('selected-level').value;

    let availableQuestions = allQuestions[selectedSubject] || [];
    
    // Filtra as perguntas pelo nível selecionado (facil, medio, dificil)
    currentQuestions = availableQuestions.filter(q => q.difficulty === selectedLevel);
    
    // Se não houver perguntas daquele nível, usa o médio como fallback
    if (currentQuestions.length === 0) {
        alert(`Desculpe, não há perguntas cadastradas para o tema ${selectedSubject.toUpperCase()} no nível ${selectedLevel.toUpperCase()}.`);
        showScreen('game-menu-screen');
        return;
    }
    
    // --- GARANTIA DE ALEATORIEDADE: Embaralha as perguntas selecionadas ---
    currentQuestions.sort(() => Math.random() - 0.5);

    currentQuestionIndex = 0;
    currentScore = 0;
    streak = 0;
    
    updateScoreDisplay();
    updateStreakDisplay();
    
    const subjectName = selectedSubject.charAt(0).toUpperCase() + selectedSubject.slice(1);
    const levelName = selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1);
    quizMateriaNivelElement.textContent = `Matéria: ${subjectName} | Nível: ${levelName}`;
    
    // Configura o botão de erro/avanço (tryAgainOption) para a próxima questão
    tryAgainOption.innerHTML = 'Próxima Pergunta <i class="fas fa-arrow-right"></i>'; 
    tryAgainOption.onclick = nextQuestion; 
    
    showScreen('quiz-screen');
    loadQuestion();
}

function sendSupportEmail(event) {
    event.preventDefault();
    const name = document.getElementById('support-name').value;
    const email = document.getElementById('support-email').value;
    const message = document.getElementById('support-message').value;
    
    const subject = `[SUPORTE WISDOM QUIZ] Problema de ${name}`;
    const body = `Nome/Usuário: ${name}\nE-mail de Contato: ${email}\n\nDescrição do Problema:\n${message}\n\n(Enviado via PWA)`;
    
    window.location.href = `mailto:rnstecnologia@outlook.com.br?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    alert("A sua mensagem foi preparada no seu cliente de e-mail. Por favor, clique em 'Enviar' no seu programa de e-mail.");
    document.getElementById('support-form').reset();
}


document.addEventListener('DOMContentLoaded', loadUserData); 

// Registro do Service Worker (PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js');
    });
}