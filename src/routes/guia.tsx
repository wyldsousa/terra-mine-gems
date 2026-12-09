import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, meta } from "@/components/content/ContentPage";

export const Route = createFileRoute("/guia")({
  head: () => meta("Guia e perguntas frequentes | TerraMine Calculator", "Aprenda a usar a calculadora de rendimentos de TerraMine, Atlas Earth, Fortune World e Land Rent: passo a passo e respostas às dúvidas mais comuns."),
  component: Guia,
});

const FAQ: [string, string][] = [
  ["Preciso criar uma conta para usar as calculadoras?", "Não. Todas as calculadoras funcionam sem login, e os dados ficam salvos no seu próprio aparelho. A conta com Google só é necessária se você quiser aparecer no ranking público ou guardar seus dados na nuvem para usar em outro dispositivo."],
  ["Os valores mostrados são dinheiro garantido?", "Não. Os resultados são estimativas feitas com as taxas que você informa nas configurações de cada jogo. Os jogos podem mudar suas regras a qualquer momento, por isso confira sempre os valores oficiais antes de tomar decisões."],
  ["Como é calculado o saque no TerraMine?", "O jogo cobra uma taxa de 17% sobre o saque. O valor líquido é o valor bruto multiplicado por 0,83: um saque de US$ 10,00 resulta em US$ 8,30."],
  ["Como funciona o boost do TerraMine?", "O multiplicador é escolhido automaticamente pela quantidade de terras: de 5× (até 50 terras) até 20× (acima de 5.000 terras). Sempre que você adiciona ou remove minas, o nível é recalculado."],
  ["Como o Atlas Earth calcula os eventos de super rendimento (SRB)?", "Durante o SRB o multiplicador de 50× substitui o boost normal, e o bônus de emblemas é aplicado uma única vez. As horas de evento são descontadas das horas normais para que nenhuma hora seja contada duas vezes."],
  ["Quando acontecem os eventos do Fortune World?", "Os eventos de super rendimento acontecem nos dias 1 e 15 de cada mês. Você só precisa escolher se o evento dura 24 ou 32 horas."],
  ["A calculadora do Land Rent é oficial?", "Não. Ela usa parâmetros de referência informados por jogadores, e as regras ainda não confirmadas aparecem marcadas como hipóteses. Ajuste os valores nas configurações quando tiver informações oficiais."],
  ["Posso fazer backup dos meus dados?", "Sim. Em Configurações você pode exportar seus dados para um arquivo e importá-los depois, inclusive em outro aparelho."],
  ["Quem pode ver meus dados no ranking?", "Somente o que você autorizar. No perfil, pela engrenagem, você escolhe se mostra foto, quantidades e rendimentos de cada jogo. E-mail e saldos privados nunca são exibidos."],
];

function Guia() {
  return (
    <ContentPage title="Como usar a TerraMine Calculator" intro="A TerraMine Calculator é uma ferramenta gratuita para jogadores de jogos de terrenos virtuais que pagam recompensas em dólar: TerraMine, Atlas Earth, Fortune World e Land Rent. Ela mostra quanto o seu portfólio rende por segundo, dia, semana, mês e ano, considerando boosts, emblemas, eventos e taxas de saque.">
      <h2>O que a calculadora faz</h2>
      <p>Cada jogo tem sua própria fórmula. A calculadora soma o rendimento individual de cada mina, terreno ou parcela de acordo com o nível ou a raridade, aplica o multiplicador de boost correto para a sua quantidade de terras e acrescenta bônus de emblemas e eventos especiais. Com isso, você vê o rendimento real projetado, quanto falta para a próxima meta de saque e como o portfólio evolui ao longo do tempo.</p>
      <h2>Passo a passo</h2>
      <ol>
        <li><strong>Escolha o jogo</strong> no seletor no topo da tela: TerraMine, Atlas Earth, Fortune World ou Land Rent.</li>
        <li><strong>Revise as configurações</strong> em <Link to="/configuracoes" className="text-primary underline">Configurações</Link>. As taxas por raridade, faixas de boost, emblemas e taxas de saque já vêm preenchidas e podem ser ajustadas se o jogo mudar.</li>
        <li><strong>Cadastre seu portfólio</strong> na aba <Link to="/minas" className="text-primary underline">Minas / Terrenos / Parcelas</Link>, informando a quantidade de cada nível ou raridade.</li>
        <li><strong>Acompanhe o painel</strong> na <Link to="/" className="text-primary underline">tela inicial</Link>, com o rendimento atual, o boost aplicado e o progresso até o próximo saque.</li>
        <li><strong>Simule cenários</strong> na <Link to="/calculadora" className="text-primary underline">Calculadora</Link>: compras futuras, metas em dólar e projeções diárias, semanais, mensais e anuais.</li>
        <li><strong>Analise a evolução</strong> em <Link to="/estatisticas" className="text-primary underline">Estatísticas</Link>, com gráficos de distribuição e crescimento.</li>
        <li><strong>Opcional:</strong> entre com Google para participar do <Link to="/ranking" className="text-primary underline">Ranking</Link> e registrar suas moedas (AB, FC e TB).</li>
      </ol>
      <h2>Dicas para resultados precisos</h2>
      <ul>
        <li>Informe as quantidades reais de cada raridade, não estimativas por probabilidade.</li>
        <li>Atualize o portfólio sempre que comprar ou fundir terrenos, para que o boost seja recalculado.</li>
        <li>Lembre-se de que a calculadora não arredonda valores internamente; os arredondamentos aparecem só na exibição.</li>
      </ul>
      <h2>Perguntas frequentes</h2>
      <div className="space-y-4">
        {FAQ.map(([q, a]) => (
          <section key={q}><h3>{q}</h3><p>{a}</p></section>
        ))}
      </div>
    </ContentPage>
  );
}
