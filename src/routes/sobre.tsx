import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, meta } from "@/components/content/ContentPage";

export const Route = createFileRoute("/sobre")({
  head: () => meta("Sobre | TerraMine Calculator", "Conheça a TerraMine Calculator, uma ferramenta independente e gratuita feita por jogadores para calcular rendimentos de jogos de terrenos virtuais."),
  component: Sobre,
});

function Sobre() {
  return (
    <ContentPage title="Sobre a TerraMine Calculator" intro="A TerraMine Calculator nasceu da necessidade de jogadores entenderem, com números claros, quanto seus terrenos virtuais realmente rendem.">
      <h2>Nossa missão</h2>
      <p>Jogos como TerraMine, Atlas Earth, Fortune World e Land Rent usam boosts, raridades, emblemas e eventos que tornam difícil saber o rendimento real de um portfólio. Nosso objetivo é transformar essas regras em cálculos transparentes, para que cada jogador planeje compras e saques com informação, sem planilhas complicadas.</p>
      <h2>O que oferecemos</h2>
      <ul>
        <li>Calculadoras separadas para cada jogo, com fórmulas próprias e configuráveis.</li>
        <li>Projeções por segundo, minuto, hora, dia, semana, mês e ano.</li>
        <li>Simuladores de metas, estatísticas e gráficos de evolução.</li>
        <li>Ranking público opcional, com controle total de privacidade.</li>
        <li>Registro de moedas do jogo (AB, FC e TB) com relatórios mensais.</li>
        <li>Funcionamento sem login, tema claro e escuro e uso como aplicativo no celular.</li>
      </ul>
      <h2>Projeto independente</h2>
      <p>A TerraMine Calculator é um projeto de fãs e não tem vínculo com os desenvolvedores de TerraMine, Atlas Earth, Fortune World ou Land Rent. Os nomes dos jogos pertencem aos seus respectivos donos. Os resultados são estimativas e não representam promessa de ganhos.</p>
      <h2>Como o site se mantém</h2>
      <p>O uso é gratuito. Para cobrir os custos de manutenção, o site exibe anúncios do Google AdSense em espaços que não cobrem o conteúdo. Saiba mais na nossa <Link to="/privacidade" className="text-primary underline">Política de Privacidade</Link>.</p>
      <h2>Comece agora</h2>
      <p>Veja o <Link to="/guia" className="text-primary underline">guia passo a passo e as perguntas frequentes</Link> para aproveitar todos os recursos.</p>
    </ContentPage>
  );
}
