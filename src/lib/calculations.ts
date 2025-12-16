/**
 * Utilitários de cálculos e métricas
 * Conforme Lei 8.213 e regras de negócio do PRD
 */

/**
 * Calcula quota PcD conforme Lei 8.213
 * - 2% para empresas 50-200 colaboradores
 * - 3% para empresas 201-500 colaboradores
 * - 4% para empresas 501-1000 colaboradores
 * - 5% para empresas > 1000 colaboradores
 */
export function calcularQuotaPcD(totalColaboradores: number): number {
  if (totalColaboradores >= 50 && totalColaboradores <= 200) {
    return 2.0;
  }
  if (totalColaboradores >= 201 && totalColaboradores <= 500) {
    return 3.0;
  }
  if (totalColaboradores >= 501 && totalColaboradores <= 1000) {
    return 4.0;
  }
  if (totalColaboradores > 1000) {
    return 5.0;
  }
  return 0.0;
}

/**
 * Calcula taxa de ocupação (%)
 */
export function calcularTaxaOcupacao(
  vagasPrevistas: number,
  vagasEfetivas: number
): number {
  if (vagasPrevistas === 0) return 0;
  return Math.round((vagasEfetivas / vagasPrevistas) * 100 * 100) / 100;
}

/**
 * Calcula vagas abertas (disponíveis)
 */
export function calcularVagasAbertas(
  vagasPrevistas: number,
  vagasEfetivas: number,
  vagasReservadas: number
): number {
  return Math.max(0, vagasPrevistas - vagasEfetivas - vagasReservadas);
}

/**
 * Calcula quantidade obrigatória de PcD (arredondando para cima)
 * Exemplo: 250 colaboradores × 3% = 7.5 → 8 colaboradores PcD
 */
export function calcularQuantidadeObrigatoriaPcD(totalColaboradores: number): number {
  const quotaLegal = calcularQuotaPcD(totalColaboradores);
  if (quotaLegal === 0) return 0;
  
  const quantidadeExata = (quotaLegal / 100) * totalColaboradores;
  // Sempre arredondar para cima conforme Lei 8.213
  return Math.ceil(quantidadeExata);
}

/**
 * Verifica se está em conformidade com quota PcD
 */
export function verificarConformidadePcD(
  totalColaboradores: number,
  colaboradoresPcD: number
): {
  emConformidade: boolean;
  quotaLegal: number;
  quotaAtual: number;
  quantidadeObrigatoria: number;
  deficit?: number;
} {
  const quotaLegal = calcularQuotaPcD(totalColaboradores);
  const quantidadeObrigatoria = calcularQuantidadeObrigatoriaPcD(totalColaboradores);
  const quotaAtual =
    totalColaboradores > 0
      ? (colaboradoresPcD / totalColaboradores) * 100
      : 0;
  const emConformidade = colaboradoresPcD >= quantidadeObrigatoria;
  const deficit = emConformidade
    ? 0
    : quantidadeObrigatoria - colaboradoresPcD;

  return {
    emConformidade,
    quotaLegal,
    quotaAtual: Math.round(quotaAtual * 100) / 100,
    quantidadeObrigatoria,
    deficit,
  };
}

/**
 * Calcula impacto financeiro de uma proposta
 * (simplificado - em produção viria de cálculo mais complexo)
 */
export function calcularImpactoFinanceiro(
  vagasSolicitadas: number,
  salarioMedio: number = 0
): number {
  return vagasSolicitadas * salarioMedio * 12; // Estimativa anual
}

/**
 * Calcula tempo médio de contratação em dias
 */
export function calcularTempoMedioContratacao(
  datasAbertura: Date[],
  datasFechamento: Date[]
): number {
  if (datasAbertura.length === 0) return 0;

  const tempos = datasAbertura.map((abertura, index) => {
    const fechamento = datasFechamento[index];
    if (!fechamento) return 0;
    const diff = fechamento.getTime() - abertura.getTime();
    return diff / (1000 * 60 * 60 * 24); // Converter para dias
  });

  const soma = tempos.reduce((acc, tempo) => acc + tempo, 0);
  return Math.round((soma / tempos.length) * 100) / 100;
}

/**
 * Calcula turnover mensal (%)
 */
export function calcularTurnoverMensal(
  desligamentosMes: number,
  totalColaboradores: number
): number {
  if (totalColaboradores === 0) return 0;
  return Math.round((desligamentosMes / totalColaboradores) * 100 * 100) / 100;
}

/**
 * Formata número para exibição com separador de milhar
 */
export function formatarNumero(numero: number): string {
  return new Intl.NumberFormat('pt-BR').format(numero);
}

/**
 * Formata porcentagem
 */
export function formatarPorcentagem(valor: number, casasDecimais = 1): string {
  return `${valor.toFixed(casasDecimais)}%`;
}

/**
 * Formata moeda (R$)
 */
export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
}

