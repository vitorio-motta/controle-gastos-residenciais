namespace ControleGastos.Api.Models;

/// <summary>
/// Representa uma transação financeira (receita ou despesa) associada a uma pessoa.
/// </summary>
public class Transacao
{
    /// <summary>
    /// Identificador único da transação, gerado automaticamente pelo sistema (GUID).
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Descrição da transação (ex: "Supermercado", "Salário").
    /// </summary>
    public string Descricao { get; set; } = string.Empty;

    /// <summary>
    /// Valor monetário da transação. Sempre armazenado como valor positivo;
    /// o sinal (soma/subtração) é definido pelo Tipo na hora de calcular totais.
    /// </summary>
    public decimal Valor { get; set; }

    /// <summary>
    /// Tipo da transação: Despesa ou Receita.
    /// </summary>
    public TipoTransacao Tipo { get; set; }

    /// <summary>
    /// Chave estrangeira para a pessoa dona da transação.
    /// </summary>
    public Guid PessoaId { get; set; }

    /// <summary>
    /// Referência de navegação para a pessoa dona da transação.
    /// </summary>
    public Pessoa? Pessoa { get; set; }

    /// <summary>
    /// Data/hora de criação da transação (útil para ordenação/auditoria).
    /// </summary>
    public DateTime CriadaEm { get; set; } = DateTime.UtcNow;
}
