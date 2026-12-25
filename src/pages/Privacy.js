import React, { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { CONTACT } from '../data/site';
import '../styles/components.css';

const Privacy = () => {
  useEffect(() => { document.title = 'Privacidade | DevCollege Academy'; }, []);
  return (
    <div>
      <Header />
      <main className="container legal">
        <h1>Política de Privacidade</h1>
        <p>Atualizada em 25 de dezembro de 2026.</p>
        <p>Esta página explica quais dados a DevCollege Academy usa, para quê e como pedir a correção ou a exclusão deles.</p>

        <h2>Dados que usamos</h2>
        <ul>
          <li><strong>Contato pelo site:</strong> nome, curso de interesse, idade do aluno e mensagem. O formulário não guarda esses dados: ele abre o WhatsApp com a mensagem pronta, e o envio é feito por você.</li>
          <li><strong>Área do Aluno:</strong> e-mail de acesso, nome do aluno, nome e WhatsApp do responsável, cursos em que está matriculado, turma, presença, aulas concluídas e projetos que ele cadastrar. A senha é guardada de forma protegida, e a escola não consegue vê-la.</li>
          <li><strong>Gravações das aulas:</strong> as aulas online podem ser gravadas, com a autorização do responsável, e mostrar nome, voz e imagem de quem participa. Elas servem para os alunos da turma reverem o conteúdo.</li>
        </ul>

        <h2>Para que usamos</h2>
        <p>Para responder ao seu contato, dar acesso às aulas, acompanhar o aprendizado e informar o responsável sobre o progresso. Não vendemos dados nem os usamos para mostrar anúncios.</p>

        <h2>Crianças e adolescentes</h2>
        <p>A conta do aluno é criada pela escola, com a autorização do responsável. Recomendamos usar o e-mail do responsável. O responsável pode pedir para ver, corrigir ou apagar os dados a qualquer momento.</p>
        <p>Nos projetos, o aluno não deve publicar endereço, escola, telefone ou outros dados pessoais.</p>

        <h2>Onde os dados ficam</h2>
        <p>Os dados da Área do Aluno ficam no Supabase, serviço de banco de dados, em servidores em São Paulo. Cada aluno só acessa os próprios dados, e os professores da escola acessam os dados dos alunos para acompanhar as aulas. As aulas acontecem no Google Meet, e as gravações ficam no YouTube, como vídeos não listados, ou no Google Drive. Ao assistir, o aluno também segue as regras do Google. As conversas pelo WhatsApp seguem as regras do próprio WhatsApp. O site é hospedado no GitHub Pages e usa fontes do Google, serviços que recebem dados técnicos do acesso, como o endereço IP.</p>

        <h2>Armazenamento no navegador</h2>
        <p>O site guarda no seu navegador apenas o necessário para funcionar, como manter o aluno conectado. Ao clicar em Sair, o acesso é encerrado naquele aparelho.</p>

        <h2>Por quanto tempo</h2>
        <p>Mantemos os dados do aluno enquanto a matrícula estiver ativa ou enquanto houver obrigação legal. Depois disso, eles são apagados.</p>

        <h2>Seus direitos e contato</h2>
        <p>Você pode pedir acesso, correção ou exclusão dos dados, ou retirar a autorização, pelo e-mail <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> ou pelo telefone {CONTACT.phone}.</p>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
