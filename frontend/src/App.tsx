import { useState } from "react";
import PessoasTab from "./components/PessoasTab";
import TransacoesTab from "./components/TransacoesTab";
import TotaisTab from "./components/TotaisTab";

type Aba = "pessoas" | "transacoes" | "totais";

/**
 * Componente raiz da aplicação de Controle de Gastos Residenciais.
 * Organiza a navegação entre as três funcionalidades exigidas pelo desafio:
 * cadastro de pessoas, cadastro de transações e consulta de totais.
 */
function App() {
  const [abaAtiva, setAbaAtiva] = useState<Aba>("pessoas");

  return (
    <div className="app">
      <header className="app-header">
        <h1>Controle de Gastos Residenciais</h1>
      </header>

      <nav className="abas">
        <button
          className={abaAtiva === "pessoas" ? "aba-ativa" : ""}
          onClick={() => setAbaAtiva("pessoas")}
        >
          Pessoas
        </button>
        <button
          className={abaAtiva === "transacoes" ? "aba-ativa" : ""}
          onClick={() => setAbaAtiva("transacoes")}
        >
          Transações
        </button>
        <button
          className={abaAtiva === "totais" ? "aba-ativa" : ""}
          onClick={() => setAbaAtiva("totais")}
        >
          Totais
        </button>
      </nav>

      <main className="app-main">
        {abaAtiva === "pessoas" && <PessoasTab />}
        {abaAtiva === "transacoes" && <TransacoesTab />}
        {abaAtiva === "totais" && <TotaisTab />}
      </main>
    </div>
  );
}

export default App;
