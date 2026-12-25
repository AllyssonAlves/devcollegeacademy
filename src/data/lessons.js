// Aulas e projeto de cada módulo, na mesma ordem de src/data/courses.js. Usado na Área do Aluno.
// Se mudar a quantidade de aulas de um módulo, ajuste também a regra "aula" no Supabase.
export const LESSONS = {
  'programacao-web': [
    {
      project: 'Página "Sobre mim", com imagem e links favoritos',
      lessons: [
        'O que é a web? Como funcionam os sites?',
        'Introdução ao HTML: estrutura básica de uma página',
        'Títulos, parágrafos, listas e links',
        'Inserção de imagens e quebras de linha',
        'Projeto prático: página "Sobre mim"'
      ]
    },
    {
      project: 'Página colorida com botão animado',
      lessons: [
        'O que é CSS e como conectar ao HTML',
        'Cores, fontes e tamanhos',
        'Classes e IDs',
        'Estilizando botões e links',
        'Projeto prático: página com botão animado'
      ]
    },
    {
      project: 'Mini site de portfólio com 3 seções',
      lessons: [
        'Box model: margem, borda e padding',
        'Divs e containers',
        'Layout com Flexbox',
        'Estilizando cabeçalhos e rodapés',
        'Projeto prático: mini site de portfólio'
      ]
    },
    {
      project: 'Formulário "Fale Conosco"',
      lessons: [
        'Criando formulários simples',
        'Campos de texto, senha, seleção e botões',
        'Enviando dados com HTML',
        'Validações básicas',
        'Projeto prático: "Fale Conosco"'
      ]
    },
    {
      project: 'Site com Flask exibindo conteúdo dinâmico',
      lessons: [
        'O que é backend? Introdução ao Python',
        'Instalando e testando o Flask',
        'Servindo páginas HTML com Python',
        'Rotas e renderização com Flask',
        'Projeto prático: site com conteúdo dinâmico'
      ]
    },
    {
      project: 'Jogo "Gerador de Nome Engraçado"',
      lessons: [
        'Recebendo dados de formulários com Flask',
        'Métodos GET e POST',
        'Criando respostas personalizadas',
        'Estrutura de um site com rotas',
        'Projeto prático: Gerador de Nome Engraçado'
      ]
    },
    {
      project: 'Lista de Tarefas interativa',
      lessons: [
        'Templates com Jinja2',
        'Variáveis dentro do HTML',
        'Condições e repetições no HTML',
        'Layout base com herança',
        'Projeto prático: Lista de Tarefas'
      ]
    },
    {
      project: 'Página "Meu Time Favorito" com animações leves',
      lessons: [
        'Tipografia e paleta de cores',
        'Design amigável para celular',
        'CSS transitions e animações',
        'Ícones e imagens de fundo',
        'Projeto prático: "Meu Time Favorito"'
      ]
    },
    {
      project: 'App "Biblioteca de Filmes Favoritos"',
      lessons: [
        'Criando e salvando listas no código',
        'Formulários que adicionam dados',
        'Atualizando conteúdo na página',
        'Deletar e editar com rotas',
        'Projeto prático: Biblioteca de Filmes'
      ]
    },
    {
      project: 'App "Diário Secreto" com salvamento em arquivo',
      lessons: [
        'Criando e lendo arquivos com Python',
        'Salvando dados de formulário em arquivos',
        'Atualizando arquivos',
        'Exibindo conteúdo salvo no site',
        'Projeto prático: Diário Secreto'
      ]
    },
    {
      project: 'Site pessoal ou temático, de tema livre',
      lessons: [
        'Planejamento do app (tema livre)',
        'Montagem das páginas HTML',
        'Lógica com Python para personalizar',
        'Adição de CSS e estilo',
        'Projeto prático: site pronto'
      ]
    },
    {
      project: 'Feira de Projetos',
      lessons: [
        'Como organizar pastas e arquivos',
        'Preparando o app para publicação',
        'Apresentação em grupo dos projetos',
        'Introdução ao deploy',
        'Feira de Projetos com feedback'
      ]
    }
  ],
  'python': [
    {
      project: 'Jogo "Descubra o Número"',
      lessons: [
        'O que é Programar?',
        'Variáveis e Números',
        'Texto e Entrada do Usuário',
        'Tomando Decisões (if / else)',
        'Mini Projeto: Descubra o Número'
      ]
    },
    {
      project: 'Simulador de Caixa Eletrônico',
      lessons: [
        'Laço While',
        'Laço For',
        'Criando Menus',
        'Desafio Gamificado',
        'Mini Projeto: Caixa Eletrônico'
      ]
    },
    {
      project: 'Ranking de Jogadores',
      lessons: [
        'Listas',
        'Percorrendo Listas',
        'Rankings',
        'Desafio Lúdico',
        'Mini Projeto: Ranking de Jogadores'
      ]
    },
    {
      project: 'Jogo de Batalha por Turnos',
      lessons: [
        'O que são funções',
        'Parâmetros',
        'Retorno de valores',
        'Modularização',
        'Mini Projeto: Batalha por Turnos'
      ]
    },
    {
      project: 'Jogo no estilo Flappy Bird, com personagens próprios',
      lessons: [
        'Introdução ao Pygame',
        'Movimentos',
        'Colisão',
        'Sons e pontuação',
        'Projeto: jogo de voar entre obstáculos'
      ]
    },
    {
      project: 'Jogo com salvamento automático',
      lessons: [
        'Ler arquivos',
        'Salvar dados',
        'Histórico de pontuação',
        'Desafio prático',
        'Projeto: Jogo com Save Automático'
      ]
    },
    {
      project: 'Calculadora Gráfica',
      lessons: [
        'Tkinter básico',
        'Botões',
        'Inputs',
        'Layout',
        'Projeto: Calculadora Gráfica'
      ]
    },
    {
      project: 'Site de Perfil do Jogador',
      lessons: [
        'O que é backend',
        'Flask básico',
        'Rotas',
        'Templates',
        'Projeto: Site de Perfil do Jogador'
      ]
    },
    {
      project: 'Bot de Tarefas',
      lessons: [
        'Automação simples',
        'Bots',
        'Temporizadores',
        'Desafio',
        'Projeto: Bot de Tarefas'
      ]
    },
    {
      project: 'Pedra, Papel e Tesoura Inteligente',
      lessons: [
        'O que é IA',
        'Aleatoriedade',
        'Lógica de decisão',
        'Desafio',
        'Projeto: Pedra, Papel e Tesoura Inteligente'
      ]
    },
    {
      project: 'Escolha livre: jogo, app ou site',
      lessons: [
        'Planejamento',
        'Desenvolvimento',
        'Testes',
        'Melhorias',
        'Finalização'
      ]
    },
    {
      project: 'Feira de projetos',
      lessons: [
        'Apresentação dos projetos',
        'Pitch',
        'Gamificação',
        'Certificação',
        'Feira de projetos'
      ]
    }
  ],
  'inteligencia-artificial': [
    {
      project: 'Laboratório "Minha Primeira IA" no Google Colab',
      lessons: [
        'O Que É Inteligência Artificial?',
        'A História e Evolução da IA',
        'Como a IA Aprende? (Dados, Padrões e Conexões)',
        'Ética, Vieses e Impacto Social da IA',
        'O Ecossistema Atual e Laboratório Prático no Google Colab'
      ]
    },
    {
      project: 'Analisador Algorítmico de Desempenho',
      lessons: [
        'Introdução ao Google Colab e Sintaxe Python',
        'Variáveis, Tipos de Dados e Operadores',
        'Estruturas de Controle de Fluxo',
        'Estruturas de Dados e Funções',
        'Introdução ao Pandas e NumPy para IA'
      ]
    },
    {
      project: 'Projeto integrador: prever cancelamentos ou agrupar perfis',
      lessons: [
        'Introdução ao Aprendizado de Máquina e Ambiente de Trabalho',
        'Aprendizado Supervisionado – Regressão',
        'Aprendizado Supervisionado – Classificação',
        'Aprendizado Não-Supervisionado – Agrupamento (Clustering)',
        'Validação de Modelos, Generalização e Projeto Integrador'
      ]
    },
    {
      project: 'Mini-projeto: rede neural de classificação',
      lessons: [
        'Introdução às RNAs e o Perceptron',
        'Multilayer Perceptron (MLP) e Ativações',
        'Treinamento: Backpropagation e Gradiente Descendente',
        'Prática com Frameworks Modernos',
        'Regularização, Avaliação e Ajustes'
      ]
    },
    {
      project: 'Assistente de Suporte ao Aluno',
      lessons: [
        'Introdução ao NLP e Limpeza de Texto',
        'Vetorização e Análise de Sentimento',
        'Embeddings e Busca Semântica',
        'Integrando LLMs via API',
        'Projeto Prático: Bot Assistente'
      ]
    },
    {
      project: 'Robô ou garra inteligente, no simulador ou montado',
      lessons: [
        'Introdução ao Edge AI e Microcontroladores',
        'Coleta e Tratamento de Dados do Mundo Físico',
        'Treinamento de Modelos Leves (TinyML)',
        'Embarcando a IA e Controle de Atuadores',
        'Projeto Integrador Hands-On — Robô Inteligente Autônomo'
      ]
    },
    {
      project: '"Grid Defense AI", jogo 2D em Pygame',
      lessons: [
        'Introdução à IA em Jogos & Máquinas de Estados Finitos (FSM)',
        'Jogos Adversariais: Algoritmo Minimax e Poda Alfa-Beta',
        'Árvores de Decisão e Navegação de NPCs (Pathfinding A*)',
        'Introdução ao Aprendizado por Reforço (Q-Learning)',
        'Desenvolvimento Integrado, Testes e Apresentação do Jogo'
      ]
    },
    {
      project: 'Solução de IA apresentada no Hackathon Interno',
      lessons: [
        'Ideação e Definição do Problema Real',
        'Especificação Técnica e Preparação dos Dados',
        'Desenvolvimento e Treinamento do Modelo',
        'Validação, Testes e Integração',
        'Hackathon Interno e Apresentação de Projetos'
      ]
    },
    {
      project: '"Campanha Multimídia Inteligente"',
      lessons: [
        'Engenharia de Prompt & LLMs Modernos',
        'IA Generativa Visual & Design',
        'Multimídia: Voz, Áudio e Vídeo Sintético',
        'Produtividade e Assistência de Código',
        'Workshop Prático & Projeto Criativo'
      ]
    }
  ],
  'programacao-de-aplicativos': [
    {
      project: 'App que mostra mensagens divertidas com botões coloridos',
      lessons: [
        'O que são aplicativos?',
        'Onde os apps vivem? Tipos e plataformas',
        'Conhecendo o MIT App Inventor',
        'Interface gráfica: área de design e blocos',
        'Primeiro projeto: "Meu Primeiro App Hello World"'
      ]
    },
    {
      project: 'App "Crie sua Galeria de Emojis"',
      lessons: [
        'Elementos visuais (botões, imagens, rótulos)',
        'Cores, fontes e personalização',
        'Navegação entre telas',
        'Organização com colunas e linhas',
        'Boas práticas de design para apps infantis'
      ]
    },
    {
      project: 'App "Quiz de Verdadeiro ou Falso", com pontuação',
      lessons: [
        'Lógica de programação com blocos',
        'Eventos: clique, toque, arraste',
        'Ações condicionais (if/else)',
        'Variáveis simples',
        'Debug: entendendo e resolvendo erros'
      ]
    },
    {
      project: 'App "Painel de DJ"',
      lessons: [
        'Inserindo sons nos apps',
        'Criando botões musicais',
        'Toques personalizados',
        'Gravador de voz',
        'Sons com animações'
      ]
    },
    {
      project: 'App "Jogo da Bolinha"',
      lessons: [
        'Movimento e sprites (imagens móveis)',
        'Detecção de colisão',
        'Cronômetro e pontuação',
        'Níveis e dificuldades',
        'Reiniciar jogo'
      ]
    },
    {
      project: 'App "Calculadora Maluca"',
      lessons: [
        'Campos de texto e entrada do usuário',
        'Mensagens e notificações',
        'Personalização com o nome do usuário',
        'Escolha de temas',
        'App com feedback visual e sonoro'
      ]
    },
    {
      project: 'App "Lembrete Divertido"',
      lessons: [
        'Relógio e calendário',
        'Alarmes e lembretes',
        'Contador de tempo',
        'Blocos de data e hora',
        'Organizando tarefas'
      ]
    },
    {
      project: 'App "Pinte sua Foto"',
      lessons: [
        'Acessando a câmera do celular',
        'Tirar e salvar fotos',
        'Galeria personalizada',
        'Desenho com o dedo (canvas)',
        'Aplicar filtros simples'
      ]
    },
    {
      project: 'App "Inclina o Labirinto"',
      lessons: [
        'Sensor de acelerômetro',
        'Bússola e orientação',
        'Resposta ao movimento do celular',
        'Criando apps reativos',
        'Jogo com inclinação'
      ]
    },
    {
      project: 'App "Diário Secreto"',
      lessons: [
        'Armazenamento local (TinyDB)',
        'Salvar preferências do usuário',
        'Criando lista de tarefas',
        'Carregando dados salvos',
        'Editar e excluir informações'
      ]
    },
    {
      project: 'App "Compartilhe uma Mensagem Positiva"',
      lessons: [
        'Envio de mensagens (WhatsApp e e-mail)',
        'Compartilhar imagens e textos',
        'Gerar QR Code do app',
        'Envio de fotos com comentário',
        'Segurança ao compartilhar'
      ]
    },
    {
      project: 'App autoral, com tema livre',
      lessons: [
        'Planejamento de um app final',
        'Escolha do tema (jogo, utilidade, arte, etc.)',
        'Roteiro e design do app',
        'Testes, correções e melhorias',
        'Apresentação final em "Feira de Aplicativos"'
      ]
    }
  ]
};
