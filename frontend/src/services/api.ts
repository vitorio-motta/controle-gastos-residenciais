import type {
  NovaPessoa,
  NovaTransacao,
  Pessoa,
  Transacao,
  TotaisResponse,
  ApiErro,
} from "../types";

// URL base da API .NET. Em desenvolvimento, o back-end roda em http://localhost:5100
// (ver backend/ControleGastos.Api/Properties/launchSettings.json).
const API_BASE_URL = "http://localhost:5100/api";

/**
 * Wrapper simples em torno do fetch que já trata erros da API,
 * extraindo a mensagem de erro amigável enviada pelo back-end.
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    let mensagem = `Erro na requisição (status ${response.status})`;
    try {
      const erro = (await response.json()) as ApiErro;
      if (erro?.mensagem) mensagem = erro.mensagem;
    } catch {
      // corpo de erro não era JSON; mantém mensagem genérica
    }
    throw new Error(mensagem);
  }

  // Respostas 204 (No Content) não têm corpo para parsear.
  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const pessoasApi = {
  listar: () => request<Pessoa[]>("/pessoas"),
  criar: (dados: NovaPessoa) =>
    request<Pessoa>("/pessoas", {
      method: "POST",
      body: JSON.stringify(dados),
    }),
  deletar: (id: string) =>
    request<void>(`/pessoas/${id}`, { method: "DELETE" }),
};

export const transacoesApi = {
  listar: () => request<Transacao[]>("/transacoes"),
  criar: (dados: NovaTransacao) =>
    request<Transacao>("/transacoes", {
      method: "POST",
      body: JSON.stringify(dados),
    }),
};

export const totaisApi = {
  obter: () => request<TotaisResponse>("/totais"),
};
