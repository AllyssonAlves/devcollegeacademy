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
| Tabelas e regras do banco | `supabase/` (rode os arquivos em ordem: `area-do-aluno.sql` e `02-progresso-por-aula.sql`) |

Ao mudar planos ou depoimentos, aumente o número `DATA_VERSION` em `AppContext.js`.
Se mudar a quantidade de módulos de um curso, atualize também a tabela `cursos` no Supabase.

## Cadastrar um aluno

1. No Supabase, abra **Authentication > Users > Add user > Create new user**.
2. Informe o e-mail e uma senha provisória e marque **Auto Confirm User**.
3. No **SQL Editor**, faça a matrícula:

```sql
select escola.matricular('email@exemplo.com', 'Nome do Aluno', 'python');
```

Cursos: `programacao-web`, `python`, `inteligencia-artificial` e `programacao-de-aplicativos`.

Para pausar uma matrícula, mude `ativa` para `false` na tabela `matriculas`.
