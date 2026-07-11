namespace ControleGastos.Api.Dtos;

/// <summary>Totais consolidados de uma única pessoa.</summary>
public class TotalPessoaDto
{
    public Guid PessoaId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Idade { get; set; }
    public decimal TotalReceitas { get; set; }
    public decimal TotalDespesas { get; set; }
    public decimal Saldo { get; set; }
}

/// <summary>Totais consolidados de todas as pessoas (soma geral).</summary>
public class TotalGeralDto
{
    public decimal TotalReceitas { get; set; }
    public decimal TotalDespesas { get; set; }
    public decimal Saldo { get; set; }
}

/// <summary>Resposta completa da consulta de totais: por pessoa + geral.</summary>
public class TotaisResponseDto
{
    public List<TotalPessoaDto> Pessoas { get; set; } = new();
    public TotalGeralDto TotalGeral { get; set; } = new();
}
