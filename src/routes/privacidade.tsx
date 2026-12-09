import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, meta } from "@/components/content/ContentPage";

export const Route = createFileRoute("/privacidade")({
  head: () => meta("Política de Privacidade | TerraMine Calculator", "Saiba quais dados a TerraMine Calculator coleta, como são usados, quem os recebe e como controlar sua privacidade."),
  component: Privacidade,
});

function Privacidade() {
  return (
    <ContentPage title="Política de Privacidade" intro="Esta política explica quais informações a TerraMine Calculator utiliza, para quê e quais escolhas você tem. Última atualização: dezembro de 2026.">
      <h2>Uso sem conta</h2>
      <p>As calculadoras funcionam sem login. Os dados do seu portfólio, configurações e preferência de tema ficam salvos no armazenamento local do seu navegador e não são enviados para nós enquanto você não entrar com uma conta.</p>
      <h2>Conta com Google</h2>
      <p>Se você entrar com Google, recebemos seu nome, e-mail e foto do perfil para criar sua conta. Seus dados das calculadoras, registros de moedas, histórico do Chat IA e preferências passam a ser guardados em nosso banco de dados, acessíveis somente por você. O sistema de login também guarda no navegador as informações que mantêm você conectado.</p>
      <h2>Ranking e perfil público</h2>
      <p>Você só aparece no ranking se escolher participar. Nas configurações do perfil você decide se mostra foto, quantidades e rendimentos de cada jogo. E-mail, senha e saldos privados nunca são exibidos publicamente.</p>
      <h2>Chat IA</h2>
      <p>As mensagens enviadas ao Chat IA são processadas por um modelo de inteligência artificial por meio do serviço de IA da Lovable, para gerar respostas e executar as ações que você pedir.</p>
      <h2>Anúncios (Google AdSense)</h2>
      <p>Exibimos anúncios do Google AdSense. O Google e seus parceiros podem usar cookies e identificadores para exibir anúncios com base nas suas visitas a este e a outros sites. Você pode desativar anúncios personalizados em <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Configurações de anúncios do Google</a> e saber mais em <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-primary underline">como o Google usa cookies em anúncios</a>.</p>
      <h2>Estatísticas de visitas</h2>
      <p>Usamos as estatísticas de visitas da Lovable. Elas não usam cookies, não guardam nada no seu aparelho, não mantêm endereços IP e não identificam você. Registram as páginas visitadas, de onde o visitante veio, país, navegador, sistema operacional e tipo de aparelho, tempo de permanência, velocidade de carregamento, erros e os cliques em botões e links. Registramos cliques e outras ações de todos os visitantes, a menos que o seu navegador envie um sinal Global Privacy Control. Os dados detalhados ficam guardados por 90 dias e os resumos diários por um ano. A Lovable coleta esses dados para nós. A <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">política de privacidade da Lovable</a> explica como ela os trata.</p>
      <h2>Cookie de hospedagem</h2>
      <p>Nosso provedor de hospedagem define um cookie estritamente necessário. Ele garante que todas as páginas carregadas venham da mesma versão do site. Não contém informações sobre você e expira em até 7 dias.</p>
      <h2>Seus direitos</h2>
      <ul>
        <li>Editar ou excluir seus dados e registros a qualquer momento.</li>
        <li>Sair do ranking ou ocultar informações pelo perfil.</li>
        <li>Excluir definitivamente sua conta e todos os dados associados pelo perfil.</li>
        <li>Apagar os dados locais limpando o armazenamento do navegador.</li>
      </ul>
      <h2>Alterações</h2>
      <p>Podemos atualizar esta política quando novos recursos forem adicionados. A data no topo indica a versão atual.</p>
    </ContentPage>
  );
}
