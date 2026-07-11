import { useEffect, useState } from "react";
import type { Pessoa, Transacao, TipoTransacao } from "../types";
import { pessoasApi, transacoesApi } from "../services/api";
import { formatarMoeda } from "../utils/formatarMoeda";

/**
 * Aba de cadastro de transações: permite criar e listar transações.
 * Regra de negócio refletida na interface: se a pessoa selecionada for menor
 * de idade, a opção "Receita" é desabilitada (o back-end também valida isso).
 */
export default function TransacoesTab() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoTransacao>("Despesa");
  const [pessoaId, setPessoaId] = useState("");

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregarDados() {
    setCarregando(true);
    try {
      const [pessoasDados, transacoesDados] = await Promise.all([
        pessoasApi.listar(),
        transacoesApi.listar(),
      ]);
      setPessoas(pessoasDados);
      setTransacoes(transacoesDados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar dados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  const pessoaSelecionada = pessoas.find((p) => p.id === pessoaId);

  // Se a pessoa selecionada for menor de idade e o tipo atual for Receita,
  // força a volta para Despesa automaticamente (proteção extra na UI).
  useEffect(() => {
    if (pessoaSelecionada?.ehMenorDeIdade && tipo === "Receita") {
      setTipo("Despesa");
    }
  }, [pessoaSelecionada, tipo]);

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const valorNum = Number(valor);
    if (!descricao.trim() || Number.isNaN(valorNum) || valorNum <= 0 || !pessoaId) {
      setErro("Preencha todos os campos corretamente.");
      return;
    }

    try {
      await transacoesApi.criar({
        descricao: descricao.trim(),
        valor: valorNum,
        tipo,
        pessoaId,
      });
      setDescricao("");
      setValor("");
      setTipo("Despesa");
      await carregarDados();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao cadastrar transação.");
    }
  }

  return (
    <div className="tab-content">
      <h2>Cadastro de Transações</h2>

      <form className="form-inline" onSubmit={handleCriar}>
        <select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
          <option value="">Selecione a pessoa</option>
          {pessoas.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome} {p.ehMenorDeIdade ? "(menor de idade)" : ""}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <input
          type="number"
          placeholder="Valor"
          min={0}
          step="0.01"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />

        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoTransacao)}
        >
          <option value="Despesa">Despesa</option>
          <option value="Receita" disabled={pessoaSelecionada?.ehMenorDeIdade}>
            Receita
          </option>
        </select>

        <button type="submit" disabled={pessoas.length === 0}>
          Cadastrar
        </button>
      </form>

      {pessoas.length === 0 && (
        <p className="mensagem-aviso">
          Cadastre ao menos uma pessoa antes de lançar transações.
        </p>
      )}

      {pessoaSelecionada?.ehMenorDeIdade && (
        <p className="mensagem-aviso">
          {pessoaSelecionada.nome} é menor de idade: apenas despesas podem ser
          cadastradas para ela.
        </p>
      )}

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      <table className="tabela">
        <thead>
          <tr>
            <th>Data</th>
            <th>Pessoa</th>
            <th>Descrição</th>
            <th>Tipo</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>
          {transacoes.map((t) => (
            <tr key={t.id}>
              <td>{new Date(t.criadaEm).toLocaleString("pt-BR")}</td>
              <td>{t.pessoaNome}</td>
              <td>{t.descricao}</td>
              <td>
                <span
                  className={
                    t.tipo === "Receita" ? "badge badge-ok" : "badge badge-alerta"
                  }
                >
                  {t.tipo}
                </span>
              </td>
              <td>{formatarMoeda(t.valor)}</td>
            </tr>
          ))}
          {transacoes.length === 0 && !carregando && (
            <tr>
              <td colSpan={5} className="tabela-vazia">
                Nenhuma transação cadastrada ainda.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
