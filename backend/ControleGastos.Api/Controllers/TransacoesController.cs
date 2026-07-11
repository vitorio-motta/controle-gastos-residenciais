using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de transações financeiras: criação e listagem.
/// (Edição e exclusão não fazem parte do escopo do desafio.)
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TransacoesController : ControllerBase
{
    private readonly AppDbContext _context;

    public TransacoesController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as transações cadastradas, das mais recentes para as mais antigas.
    /// Opcionalmente filtra por pessoa através do query string "pessoaId".
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransacaoResponseDto>>> Listar([FromQuery] Guid? pessoaId)
    {
        var query = _context.Transacoes
            .Include(t => t.Pessoa)
            .AsQueryable();

        if (pessoaId.HasValue)
        {
            query = query.Where(t => t.PessoaId == pessoaId.Value);
        }

        var transacoes = await query
            .OrderByDescending(t => t.CriadaEm)
            .Select(t => new TransacaoResponseDto
            {
                Id = t.Id,
                Descricao = t.Descricao,
                Valor = t.Valor,
                Tipo = t.Tipo,
                PessoaId = t.PessoaId,
                PessoaNome = t.Pessoa!.Nome,
                CriadaEm = t.CriadaEm
            })
            .ToListAsync();

        return Ok(transacoes);
    }

    /// <summary>
    /// Cadastra uma nova transação para uma pessoa existente.
    /// Regras de negócio aplicadas:
    ///   1. A pessoa informada (PessoaId) precisa existir no cadastro de pessoas;
    ///   2. Se a pessoa for menor de 18 anos, apenas transações do tipo Despesa
    ///      podem ser cadastradas para ela (receitas são bloqueadas).
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<TransacaoResponseDto>> Criar([FromBody] TransacaoCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Descricao))
        {
            return BadRequest(new { mensagem = "A descrição é obrigatória." });
        }

        if (dto.Valor <= 0)
        {
            return BadRequest(new { mensagem = "O valor deve ser maior que zero." });
        }

        var pessoa = await _context.Pessoas.FindAsync(dto.PessoaId);
        if (pessoa is null)
        {
            return BadRequest(new { mensagem = "Pessoa informada não existe no cadastro de pessoas." });
        }

        // Regra de negócio: menores de 18 anos só podem ter despesas cadastradas.
        if (pessoa.EhMenorDeIdade && dto.Tipo == TipoTransacao.Receita)
        {
            return BadRequest(new
            {
                mensagem = "Pessoas menores de 18 anos só podem ter transações do tipo Despesa cadastradas."
            });
        }

        var transacao = new Transacao
        {
            Descricao = dto.Descricao.Trim(),
            Valor = dto.Valor,
            Tipo = dto.Tipo,
            PessoaId = dto.PessoaId
        };

        _context.Transacoes.Add(transacao);
        await _context.SaveChangesAsync();

        var response = new TransacaoResponseDto
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            PessoaId = transacao.PessoaId,
            PessoaNome = pessoa.Nome,
            CriadaEm = transacao.CriadaEm
        };

        return CreatedAtAction(nameof(Listar), new { id = transacao.Id }, response);
    }
}
