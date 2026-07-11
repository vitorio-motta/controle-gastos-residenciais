using ControleGastos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Data;

/// <summary>
/// Contexto do Entity Framework Core responsável pelo acesso ao banco de dados
/// (SQLite, arquivo local em disco, garantindo persistência entre execuções).
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Transacao> Transacoes => Set<Transacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Pessoa>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Nome).IsRequired().HasMaxLength(150);
            entity.Property(p => p.Idade).IsRequired();

            // Regra de negócio: ao excluir uma pessoa, todas as suas transações
            // devem ser excluídas também (exclusão em cascata a nível de banco).
            entity.HasMany(p => p.Transacoes)
                  .WithOne(t => t.Pessoa)
                  .HasForeignKey(t => t.PessoaId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Transacao>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Descricao).IsRequired().HasMaxLength(250);
            entity.Property(t => t.Valor).HasColumnType("decimal(18,2)").IsRequired();

            // Persiste o enum como texto no banco (mais legível/robusto que int).
            entity.Property(t => t.Tipo)
                  .HasConversion<string>()
                  .IsRequired();
        });
    }
}
