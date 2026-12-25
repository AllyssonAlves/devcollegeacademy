// Cursos do site, conforme os conteúdos programáticos da DevCollege.
// Para editar um curso, altere os textos aqui. "ageRange" e "classes" são opcionais.
const build = (course) => ({
  ...course,
  image: `/assets/curso-${course.slug}.svg`,
  duration: `${course.modules.length} módulos`,
  lessons: course.modules.map(([title, description], i) => ({
    id: `${course.id}-${i + 1}`,
    title,
    description
  }))
});

export const COURSES = [
  build({
    id: 3,
    slug: 'programacao-web',
    title: 'Programação Web',
    tagline: 'HTML + CSS + Python',
    description: 'O aluno cria a primeira página em HTML, aprende a deixá-la bonita com CSS e usa Python para o site responder a quem visita.',
    ageRange: 'A partir de 10 anos',
    classes: 60,
    color: '#0E7490',
    project: 'Um mini site completo, apresentado na feira de projetos.',
    trial: 'Na aula "Crie seu Site do Zero!", o aluno conhece o curso montando uma página.',
    modules: [
      ['Começando no Mundo da Web', 'Como a internet funciona e a construção da primeira página HTML.'],
      ['Deixando o Site Bonito com CSS', 'Cores, fontes e botões estilizados.'],
      ['Layouts Inteligentes com CSS', 'Organização da página com Flexbox.'],
      ['HTML Avançado: Formulários e Interatividade', 'Formulários com campos, botões e validações.'],
      ['Primeiros Passos com Python na Web', 'Introdução ao Flask para exibir páginas com Python.'],
      ['Integração HTML + Python', 'Formulários que conversam com o código e devolvem respostas.'],
      ['Criando Páginas Dinâmicas', 'Dados personalizados e modelos de página com Jinja.'],
      ['Adicionando Estilo Profissional', 'Animações e sites que se adaptam ao celular.'],
      ['Aplicações Web com Conteúdo Personalizado', 'Listas e dados criados pelo próprio usuário.'],
      ['Salvando Dados com Arquivo TXT', 'Guardar as informações do app em arquivos.'],
      ['Criando seu Próprio Mini Site Completo', 'Desenvolvimento do projeto final.'],
      ['Apresentação de Projetos e Publicação', 'Feira de projetos, com possibilidade de publicar online.']
    ]
  }),
  build({
    id: 4,
    slug: 'python',
    title: 'Python',
    tagline: 'Da primeira linha de código ao projeto próprio',
    description: 'Lógica de programação na prática: o aluno começa com comandos simples, cria jogos e programas com janelas e termina com um projeto escolhido por ele.',
    ageRange: '9 a 16 anos',
    classes: 60,
    color: '#1D4ED8',
    project: 'Um projeto livre, apresentado na Mostra DevCollege.',
    trial: 'O aluno conhece o professor e experimenta programar antes da matrícula.',
    modules: [
      ['Primeiros Passos no Mundo da Programação', 'Lógica básica e primeiros comandos Python com jogos simples.'],
      ['Repetições e Automatização', 'Repetição de código em pequenos sistemas interativos.'],
      ['Listas e Organização de Dados', 'Como guardar e organizar informações em listas.'],
      ['Funções: Criando Poderes do Código', 'Código organizado em blocos que podem ser reutilizados.'],
      ['Criando Jogos com Python (Pygame)', 'Desenvolvimento de jogos em Python.'],
      ['Trabalhando com Arquivos', 'Programas que salvam os dados e os encontram depois.'],
      ['Interfaces Gráficas', 'Programas com janelas visuais.'],
      ['Python para Web Básico', 'Um primeiro contato com programação web.'],
      ['Automação Divertida', 'Python para automatizar tarefas.'],
      ['Mini IA e Jogos Inteligentes', 'Conceitos básicos de inteligência artificial.'],
      ['Projeto Livre Guiado', 'Cada aluno cria seu próprio projeto completo.'],
      ['Mostra DevCollege', 'Apresentação dos projetos e certificação.']
    ]
  }),
  build({
    id: 2,
    slug: 'inteligencia-artificial',
    title: 'Inteligência Artificial',
    tagline: 'Entender, treinar e usar IA',
    description: 'O aluno descobre como a IA funciona por dentro, treina modelos, cria assistentes e jogos inteligentes e aprende a usar as ferramentas atuais.',
    ageRange: '10 a 15 anos',
    classes: 45,
    color: '#6D28D9',
    project: 'Um projeto de IA para um problema real escolhido pela turma, com hackathon interno no fim do curso.',
    trial: 'O aluno conhece a DevCollege e tem o primeiro contato com IA antes da matrícula.',
    modules: [
      ['Mundo da Inteligência Computacional', 'O que é IA, sua história e seu impacto na sociedade.'],
      ['Pensamento Algorítmico com Python', 'Lógica de programação e fundamentos de Python.'],
      ['Fundamentos de Aprendizado de Máquina', 'As técnicas básicas para uma máquina aprender com dados.'],
      ['Redes Neurais em Ação', 'Como funcionam as redes neurais e como treiná-las.'],
      ['Criando Assistentes Inteligentes', 'Aplicações que entendem a linguagem das pessoas.'],
      ['Robôs e IA no Mundo Físico', 'IA controlando dispositivos com microcontroladores.'],
      ['Jogos Inteligentes', 'Jogos que usam IA para tomar decisões.'],
      ['Projeto Final: IA na Prática', 'Um projeto completo, com base em um problema real.'],
      ['Ferramentas Inteligentes do Presente', 'O lado prático e criativo das IAs atuais.']
    ]
  }),
  build({
    id: 1,
    slug: 'programacao-de-aplicativos',
    title: 'Programação de Aplicativos',
    tagline: 'Apps de celular com MIT App Inventor',
    description: 'Com programação em blocos, o aluno cria apps que tocam sons, usam a câmera, reagem ao movimento do celular e guardam informações.',
    ageRange: '9 a 15 anos',
    classes: 60,
    color: '#C2410C',
    project: 'Um aplicativo autoral, apresentado na feira de aplicativos.',
    trial: 'O aluno conhece o professor e vê como um app é criado antes da matrícula.',
    modules: [
      ['Explorando o Universo dos Aplicativos', 'Tipos de aplicativos e o primeiro app no MIT App Inventor.'],
      ['Layout e Design Criativo', 'Telas atrativas com botões, imagens e organização visual.'],
      ['Programando com Blocos', 'Blocos, condições e variáveis para controlar o app.'],
      ['Sons, Músicas e Diversão', 'Botões musicais e apps que respondem com áudio.'],
      ['Criando Jogos Simples', 'Movimento, pontuação e colisões.'],
      ['Interatividade com o Usuário', 'Campos de texto e mensagens personalizadas.'],
      ['Apps de Utilidade e Rotina', 'Lembretes, relógios e organizadores.'],
      ['Criando Apps com Câmera e Imagens', 'Uso da câmera e desenho sobre as imagens.'],
      ['Sensores e Movimento', 'Acelerômetro e bússola para reagir ao movimento.'],
      ['Dados e Banco de Memória', 'Informações guardadas no aparelho com TinyDB.'],
      ['Comunicação e Compartilhamento', 'Compartilhar por WhatsApp, e-mail e redes sociais com segurança.'],
      ['Feira de Aplicativos e Portfólio', 'Planejar, criar e apresentar um aplicativo próprio.']
    ]
  })
];

export const findCourse = (slug) => COURSES.find((c) => c.slug === slug);
