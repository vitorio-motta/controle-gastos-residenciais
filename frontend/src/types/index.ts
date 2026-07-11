// Tipos que espelham os DTOs expostos pela API .NET (ControleGastos.Api).
// Manter esses tipos alinhados com os DTOs do back-end evita erros de contrato.

/** Tipo de uma transação financeira. */
export type TipoTransacao = "Despesa" | "Receita";

/** Pessoa cadastrada no sistema. */
export interface Pessoa {
  id: string;
  nome: string;
  idade: number;
  ehMenorDeIdade: boolean;
}

/** Dados enviados para criar uma nova pessoa. */
export interface NovaPessoa {
  nome: string;
  idade: number;
}

/** Transação financeira cadastrada. */
export interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: string;
  pessoaNome: string;
  criadaEm: string;
}

/** Dados enviados para criar uma nova transação. */
export interface NovaTransacao {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: string;
}

/** Totais financeiros de uma única pessoa. */
export interface TotalPessoa {
  pessoaId: string;
  nome: string;
  idade: number;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

/** Totais financeiros somando todas as pessoas. */
export interface TotalGeral {
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

/** Resposta completa do endpoint de totais. */
export interface TotaisResponse {
  pessoas: TotalPessoa[];
  totalGeral: TotalGeral;
}

/** Formato padrão de erro retornado pela API. */
export interface ApiErro {
  mensagem: string;
}
