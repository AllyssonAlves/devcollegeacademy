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
| Função que cria contas (publicada no Supabase, em Edge Functions) | `supabase/functions/conta-aluno/index.ts` |
| Tabelas e regras do banco | `supabase/` (rode os arquivos em ordem: `area-do-aluno.sql`, `02-...`, `03-...` e `04-...`) |

Ao mudar planos ou depoimentos, aumente o número `DATA_VERSION` em `AppContext.js`.
Se mudar a quantidade de módulos de um curso, atualize também a tabela `cursos` no Supabase.

## Cadastrar um aluno

No site, abra `/professor` e clique em **Adicionar aluno**. O painel cria a conta e mostra uma senha provisória, que só aparece uma vez.
No primeiro acesso, o aluno escolhe a própria senha. Cada aluno precisa de um e-mail diferente.

## Painel do professor

Fica em `/professor` e usa o mesmo login da Área do Aluno. Para liberar um professor, crie a conta dele no Supabase (**Authentication > Users > Add user**) e rode no **SQL Editor**:

```sql
select escola.tornar_professor('email@exemplo.com');
```

Depois de cada aula, abra a turma, clique em **Registrar aula dada** e marque quem participou. Quando a gravação estiver no YouTube como **Não listado**, adicione o link em **Aulas dadas**.
Vídeo "não listado" não aparece em buscas, mas abre para qualquer pessoa que tenha o link.
