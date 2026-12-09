import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import GameForm from "../components/GameForm";
import api from "../services/api";

function AddGame() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (gameData) => {
    try {
      setError("");

      await api.post("/games", gameData);

      navigate("/games");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Não foi possível cadastrar o jogo."
      );

      throw err;
    }
  };

  return (
    <main className="games-page">
      <header className="library-header">
        <div>
          <span className="section-kicker">
            EXPANDA SUA COLEÇÃO
          </span>

          <h1>
            Adicionar jogo
            <span className="title-accent">.</span>
          </h1>

          <p>
            Pesquise um jogo e adicione uma nova
            aventura à sua biblioteca.
          </p>
        </div>
      </header>

      {error && (
        <div className="page-error" role="alert">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Fechar aviso"
          >
            ×
          </button>
        </div>
      )}

      <section
        className="form-section"
        id="formulario-jogo"
      >
        <GameForm
          onSubmit={handleSubmit}
          onCancel={() => navigate("/games")}
        />
      </section>
    </main>
  );
}

export default AddGame;