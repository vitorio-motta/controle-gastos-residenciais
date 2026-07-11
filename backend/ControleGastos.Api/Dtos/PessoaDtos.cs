namespace ControleGastos.Api.Dtos;

/// <summary>Dados necessários para cadastrar uma nova pessoa.</summary>
public class PessoaCreateDto
{
    public string Nome { get; set; } = string.Empty;
    public int Idade { get; set; }
}

/// <summary>Representação de uma pessoa retornada pela API.</summary>
public class PessoaResponseDto
{
    public Guid Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Idade { get; set; }
    public bool EhMenorDeIdade { get; set; }
}
