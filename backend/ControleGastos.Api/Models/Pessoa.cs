namespace ControleGastos.Api.Models;

/// <summary>
/// Representa uma pessoa do grupo familiar cadastrada no sistema.
/// Cada pessoa pode possuir zero ou mais transações financeiras associadas.
/// </summary>
public class Pessoa
{
    /// <summary>
    /// Identificador único da pessoa, gerado automaticamente pelo sistema (GUID).
    /// </summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Nome completo da pessoa.
    /// </summary>
    public string Nome { get; set; } = string.Empty;

    /// <summary>
    /// Idade da pessoa. Usada para aplicar a regra de negócio que restringe
    /// pessoas menores de 18 anos a cadastrarem apenas transações do tipo Despesa.
    /// </summary>
    public int Idade { get; set; }

    /// <summary>
    /// Indica se a pessoa é menor de idade (menor de 18 anos).
    /// Propriedade calculada, não é persistida como coluna própria.
    /// </summary>
    public bool EhMenorDeIdade => Idade < 18;

    /// <summary>
    /// Coleção de transações pertencentes a esta pessoa.
    /// Configurado no DbContext para exclusão em cascata: ao remover a pessoa,
    /// todas as suas transações são removidas automaticamente.
    /// </summary>
    public ICollection<Transacao> Transacoes { get; set; } = new List<Transacao>();
}
