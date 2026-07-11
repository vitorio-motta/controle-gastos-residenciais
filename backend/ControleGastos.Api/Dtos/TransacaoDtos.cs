using ControleGastos.Api.Models;

namespace ControleGastos.Api.Dtos;

/// <summary>Dados necessários para cadastrar uma nova transação.</summary>
public class TransacaoCreateDto
{
    public string Descricao { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public TipoTransacao Tipo { get; set; }
    public Guid PessoaId { get; set; }
}

/// <summary>Representação de uma transação retornada pela API.</summary>
public class TransacaoResponseDto
{
    public Guid Id { get; set; }
    public string Descricao { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public TipoTransacao Tipo { get; set; }
    public Guid PessoaId { get; set; }
    public string PessoaNome { get; set; } = string.Empty;
    public DateTime CriadaEm { get; set; }
}
