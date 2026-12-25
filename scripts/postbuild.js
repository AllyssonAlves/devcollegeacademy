// O GitHub Pages só entrega arquivos que existem. Este script cria um index.html para cada
// página, com título e descrição próprios para o Google e o WhatsApp, e o sitemap.xml.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const build = path.join(root, 'build');
const site = require('../package.json').homepage.replace(/\/?$/, '/');
const html = fs.readFileSync(path.join(build, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(root, 'src', 'data', 'courses.js'), 'utf8');
const courses = [...source.matchAll(/slug: '([^']+)',\s+title: '([^']+)',\s+tagline: '[^']+',\s+description: '([^']+)'/g)];
if (!courses.length) throw new Error('postbuild: nenhum curso encontrado em src/data/courses.js');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (route, title, description) => {
  const url = site + (route ? `${route}/` : '');
  const tags = [
    `<link rel="canonical" href="${url}"/>`,
    '<meta property="og:type" content="website"/>',
    '<meta property="og:locale" content="pt_BR"/>',
    '<meta property="og:site_name" content="DevCollege Academy"/>',
    `<meta property="og:title" content="${esc(title)}"/>`,
    `<meta property="og:description" content="${esc(description)}"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:image" content="${site}og.jpg"/>`,
    '<meta name="twitter:card" content="summary_large_image"/>'
  ].join('');
  const out = html
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>${tags}`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(description)}"/>`);
  fs.mkdirSync(path.join(build, route), { recursive: true });
  fs.writeFileSync(path.join(build, route, 'index.html'), out);
  return url;
};

const urls = [
  page('', 'DevCollege Academy | Cursos de tecnologia para crianças e adolescentes', 'Cursos online de Programação Web, Python, Inteligência Artificial e Aplicativos. Agende uma aula experimental.'),
  page('cursos', 'Cursos | DevCollege Academy', 'Conheça os quatro cursos, os módulos e os planos da DevCollege Academy.'),
  ...courses.map(([, slug, title, description]) => page(`cursos/${slug}`, `${title} | DevCollege Academy`, description)),
  page('privacidade', 'Privacidade | DevCollege Academy', 'Quais dados a DevCollege Academy usa, para quê e como pedir a exclusão.')
];
page('aluno', 'Área do Aluno | DevCollege Academy', 'Acesso dos alunos da DevCollege Academy.');
page('professor', 'Painel do professor | DevCollege Academy', 'Acesso dos professores da DevCollege Academy.');
fs.writeFileSync(path.join(build, '404.html'), html);
fs.writeFileSync(path.join(build, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`postbuild: ${urls.length + 2} páginas, sitemap.xml e 404.html criados`);
