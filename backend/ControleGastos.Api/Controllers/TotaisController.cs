using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoint de consulta de totais: exibe, para cada pessoa cadastrada, o total
/// de receitas, despesas e o saldo (receita - despesa), além do total geral
/// somando todas as pessoas.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TotaisController : ControllerBase
{
    private readonly AppDbContext _context;

    public TotaisController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<TotaisResponseDto>> ObterTotais()
    {
        // Carrega pessoas junto com suas transações para calcular os totais em memória.
        var pessoas = await _context.Pessoas
            .Include(p => p.Transacoes)
            .OrderBy(p => p.Nome)
            .ToListAsync();

        var totaisPorPessoa = pessoas.Select(p =>
        {
            var totalReceitas = p.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Receita)
                .Sum(t => t.Valor);

            var totalDespesas = p.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Despesa)
                .Sum(t => t.Valor);

            return new TotalPessoaDto
            {
                PessoaId = p.Id,
                Nome = p.Nome,
                Idade = p.Idade,
                TotalReceitas = totalReceitas,
                TotalDespesas = totalDespesas,
                Saldo = totalReceitas - totalDespesas
            };
        }).ToList();

        var totalGeral = new TotalGeralDto
        {
            TotalReceitas = totaisPorPessoa.Sum(t => t.TotalReceitas),
            TotalDespesas = totaisPorPessoa.Sum(t => t.TotalDespesas),
            Saldo = totaisPorPessoa.Sum(t => t.Saldo)
        };

        var resposta = new TotaisResponseDto
        {
            Pessoas = totaisPorPessoa,
            TotalGeral = totalGeral
        };

        return Ok(resposta);
    }
}
