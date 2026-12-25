// O GitHub Pages só entrega arquivos que existem. Este script cria um index.html
// para cada página do site, para que os links diretos e o "atualizar" funcionem.
const fs = require('fs');
const path = require('path');

const build = path.join(__dirname, '..', 'build');
const html = fs.readFileSync(path.join(build, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'courses.js'), 'utf8');
const slugs = [...source.matchAll(/slug: '([^']+)',\s+title: '([^']+)'/g)];
if (!slugs.length) throw new Error('postbuild: nenhum curso encontrado em src/data/courses.js');

const write = (route, title) => {
  const dir = path.join(build, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html.replace(/<title>.*?<\/title>/, `<title>${title} | DevCollege Academy</title>`));
};

write('cursos', 'Cursos');
write('aluno', 'Área do Aluno');
slugs.forEach(([, slug, title]) => write(`cursos/${slug}`, title));
fs.writeFileSync(path.join(build, '404.html'), html);
console.log(`postbuild: ${slugs.length + 2} páginas e 404.html criados`);
