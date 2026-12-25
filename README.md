# DevCollege Academy

Site da DevCollege Academy, com páginas dos cursos e Área do Aluno.

## Rodar no computador

```
npm install
npm start
```

## Publicar

```
git add -A
git commit -m "Descreva a mudança"
git push
npm run deploy
```

## Onde alterar

| O quê | Arquivo |
| --- | --- |
| Cursos e módulos | `src/data/courses.js` |
| WhatsApp, e-mail e conexão com o Supabase | `src/data/site.js` |
| Planos e depoimentos | `src/context/AppContext.js` |
| Tabelas e regras do banco | `supabase/` (rode os arquivos em ordem: `area-do-aluno.sql`, `02-...` e `03-...`) |

Ao mudar planos ou depoimentos, aumente o número `DATA_VERSION` em `AppContext.js`.
Se mudar a quantidade de módulos de um curso, atualize também a tabela `cursos` no Supabase.

## Cadastrar um aluno

1. No Supabase, abra **Authentication > Users > Add user > Create new user**.
2. Informe o e-mail e uma senha provisória e marque **Auto Confirm User**.
3. No site, abra `/professor`: a conta aparece como "Sem curso". Coloque o nome e faça a matrícula.

## Painel do professor

Fica em `/professor` e usa o mesmo login da Área do Aluno. Para liberar um professor, crie a conta dele no Supabase e rode no **SQL Editor**:

```sql
select escola.tornar_professor('email@exemplo.com');
```

Depois de cada aula: suba a gravação no YouTube como **Não listado**, abra a turma no painel e clique em **Registrar aula dada**.
Vídeo "não listado" não aparece em buscas, mas abre para qualquer pessoa que tenha o link.
