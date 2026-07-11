import { useEffect, useState } from "react";
import type { Pessoa } from "../types";
import { pessoasApi } from "../services/api";

/**
 * Aba de cadastro de pessoas: permite criar, listar e excluir pessoas.
 * Ao excluir uma pessoa, o back-end também remove todas as transações dela
 * (exclusão em cascata), portanto avisamos o usuário sobre isso.
 */
export default function PessoasTab() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregarPessoas() {
    setCarregando(true);
    try {
      const dados = await pessoasApi.listar();
      setPessoas(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar pessoas.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPessoas();
  }, []);

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const idadeNum = Number(idade);
    if (!nome.trim() || Number.isNaN(idadeNum)) {
      setErro("Preencha nome e idade corretamente.");
      return;
    }

    try {
      await pessoasApi.criar({ nome: nome.trim(), idade: idadeNum });
      setNome("");
      setIdade("");
      await carregarPessoas();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao cadastrar pessoa.");
    }
  }

  async function handleDeletar(id: string, nomePessoa: string) {
    const confirmado = window.confirm(
      `Excluir "${nomePessoa}"? Todas as transações dessa pessoa também serão excluídas.`
    );
    if (!confirmado) return;

    setErro(null);
    try {
      await pessoasApi.deletar(id);
      await carregarPessoas();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao excluir pessoa.");
    }
  }

  return (
    <div className="tab-content">
      <h2>Cadastro de Pessoas</h2>

      <form className="form-inline" onSubmit={handleCriar}>
        <input
          type="text"
          placeholder="Nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <input
          type="number"
          placeholder="Idade"
          min={0}
          value={idade}
          onChange={(e) => setIdade(e.target.value)}
        />
        <button type="submit">Cadastrar</button>
      </form>

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      <table className="tabela">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Idade</th>
            <th>Situação</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {pessoas.map((p) => (
            <tr key={p.id}>
              <td>{p.nome}</td>
              <td>{p.idade}</td>
              <td>
                {p.ehMenorDeIdade ? (
                  <span className="badge badge-alerta">Menor de idade</span>
                ) : (
                  <span className="badge badge-ok">Maior de idade</span>
                )}
              </td>
              <td>
                <button
                  className="btn-perigo"
                  onClick={() => handleDeletar(p.id, p.nome)}
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
          {pessoas.length === 0 && !carregando && (
            <tr>
              <td colSpan={4} className="tabela-vazia">
                Nenhuma pessoa cadastrada ainda.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
