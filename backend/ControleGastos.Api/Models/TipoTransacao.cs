namespace ControleGastos.Api.Models;

/// <summary>
/// Define os tipos possíveis de uma transação financeira.
/// </summary>
public enum TipoTransacao
{
    /// <summary>Saída de dinheiro (gasto).</summary>
    Despesa = 0,

    /// <summary>Entrada de dinheiro (ganho).</summary>
    Receita = 1
}
