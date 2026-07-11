using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de pessoas: criação, listagem e exclusão.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PessoasController : ControllerBase
{
    private readonly AppDbContext _context;

    public PessoasController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as pessoas cadastradas, ordenadas por nome.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PessoaResponseDto>>> Listar()
    {
        var pessoas = await _context.Pessoas
            .OrderBy(p => p.Nome)
            .Select(p => new PessoaResponseDto
            {
                Id = p.Id,
                Nome = p.Nome,
                Idade = p.Idade,
                EhMenorDeIdade = p.Idade < 18
            })
            .ToListAsync();

        return Ok(pessoas);
    }

    /// <summary>
    /// Cadastra uma nova pessoa. O identificador é gerado automaticamente.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<PessoaResponseDto>> Criar([FromBody] PessoaCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Nome))
        {
            return BadRequest(new { mensagem = "O nome é obrigatório." });
        }

        if (dto.Idade < 0 || dto.Idade > 130)
        {
            return BadRequest(new { mensagem = "Idade inválida." });
        }

        var pessoa = new Pessoa
        {
            Nome = dto.Nome.Trim(),
            Idade = dto.Idade
        };

        _context.Pessoas.Add(pessoa);
        await _context.SaveChangesAsync();

        var response = new PessoaResponseDto
        {
            Id = pessoa.Id,
            Nome = pessoa.Nome,
            Idade = pessoa.Idade,
            EhMenorDeIdade = pessoa.EhMenorDeIdade
        };

        return CreatedAtAction(nameof(Listar), new { id = pessoa.Id }, response);
    }

    /// <summary>
    /// Remove uma pessoa pelo identificador. Todas as transações associadas
    /// a essa pessoa são removidas automaticamente (exclusão em cascata,
    /// configurada no AppDbContext via OnDelete(DeleteBehavior.Cascade)).
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Deletar(Guid id)
    {
        var pessoa = await _context.Pessoas.FindAsync(id);
        if (pessoa is null)
        {
            return NotFound(new { mensagem = "Pessoa não encontrada." });
        }

        // Não é necessário remover as transações manualmente: a exclusão em
        // cascata configurada no DbContext cuida disso no nível do banco.
        _context.Pessoas.Remove(pessoa);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
