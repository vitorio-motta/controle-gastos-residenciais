import { useEffect, useState } from "react";
import type { TotaisResponse } from "../types";
import { totaisApi } from "../services/api";
import { formatarMoeda } from "../utils/formatarMoeda";

/**
 * Aba de consulta de totais: exibe, para cada pessoa, o total de receitas,
 * despesas e saldo, além do total geral somando todas as pessoas.
 */
export default function TotaisTab() {
  const [dados, setDados] = useState<TotaisResponse | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregarTotais() {
    setCarregando(true);
    setErro(null);
    try {
      const resultado = await totaisApi.obter();
      setDados(resultado);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar totais.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarTotais();
  }, []);

  function classeSaldo(saldo: number): string {
    if (saldo > 0) return "saldo-positivo";
    if (saldo < 0) return "saldo-negativo";
    return "";
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Consulta de Totais</h2>
        <button onClick={carregarTotais}>Atualizar</button>
      </div>

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      <table className="tabela">
        <thead>
          <tr>
            <th>Pessoa</th>
            <th>Receitas</th>
            <th>Despesas</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody>
          {dados?.pessoas.map((p) => (
            <tr key={p.pessoaId}>
              <td>{p.nome}</td>
              <td>{formatarMoeda(p.totalReceitas)}</td>
              <td>{formatarMoeda(p.totalDespesas)}</td>
              <td className={classeSaldo(p.saldo)}>{formatarMoeda(p.saldo)}</td>
            </tr>
          ))}
          {dados && dados.pessoas.length === 0 && !carregando && (
            <tr>
              <td colSpan={4} className="tabela-vazia">
                Nenhuma pessoa cadastrada ainda.
              </td>
            </tr>
          )}
        </tbody>
        {dados && dados.pessoas.length > 0 && (
          <tfoot>
            <tr className="linha-total-geral">
              <td>Total geral</td>
              <td>{formatarMoeda(dados.totalGeral.totalReceitas)}</td>
              <td>{formatarMoeda(dados.totalGeral.totalDespesas)}</td>
              <td className={classeSaldo(dados.totalGeral.saldo)}>
                {formatarMoeda(dados.totalGeral.saldo)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
