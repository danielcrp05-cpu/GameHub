import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  Compass,
  Gamepad2,
  Shuffle,
  Plus,
  Check,
  Loader2,
} from "lucide-react";

import api from "../services/api";
import "./Explore.css";

function ExploreCard({
  game,
  isSaved,
  onSave,
  libraryReady,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const hasImage = Boolean(game.image) && !imageFailed;

  const genres = game.genre
    ? game.genre.split(", ").slice(0, 2)
    : [];

  async function handleSave() {
    if (saving || isSaved || !libraryReady) return;

    try {
      setSaving(true);
      setError("");

      await onSave(game);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Não foi possível salvar o jogo."
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="dashboard-game-card explore-card">

      <div className="dashboard-game-art">
        {hasImage ? (
          <img
            src={game.image}
            alt={`Capa de ${game.title}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="dashboard-game-no-art">
            <Gamepad2 size={34} />
            <span>Sem capa disponível</span>
          </div>
        )}

        {game.releaseYear && (
          <span className="dashboard-game-status">
            {game.releaseYear}
          </span>
        )}
      </div>

      <div className="dashboard-game-info">

        <h3 title={game.title}>{game.title}</h3>

        <p>
          {genres.join(" · ") ||
            "Gênero não informado"}
        </p>

        {game.rating ? (
          <span className="dashboard-game-rating">
            ★ {game.rating}/5
          </span>
        ) : null}

        <button
          type="button"
          className={
            `explore-save-button ${isSaved ? "is-saved" : ""}`
          }
          disabled={saving || isSaved || !libraryReady}
          onClick={handleSave}
        >
          {saving ? (
            <>
              <Loader2
                size={16}
                className="explore-spinner"
              />
              Salvando...
            </>
          ) : isSaved ? (
            <>
              <Check size={16} />
              Na biblioteca
            </>
          ) : (
            <>
              <Plus size={16} />
              Salvar na biblioteca
            </>
          )}
        </button>

        {error && (
          <small
            className="explore-save-error"
            role="alert"
          >
            {error}
          </small>
        )}

      </div>
    </article>
  );
}

function Explore() {
  const [games, setGames] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());

  const [libraryReady, setLibraryReady] = useState(false);
  const [libraryError, setLibraryError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Carregar os jogos que já estão na biblioteca
  const loadLibrary = useCallback(async () => {
    setLibraryReady(false);
    setLibraryError("");

    try {
      const response = await api.get("/games");

      const ids = response.data
        .filter((game) => game.rawgId != null)
        .map((game) => String(game.rawgId));

      setSavedIds(new Set(ids));
      setLibraryReady(true);

    } catch {
      setLibraryError(
        "Não foi possível consultar sua biblioteca."
      );
    }
  }, []);

  // Carregar o catálogo de jogos
  const loadGames = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/games/explore");

      setGames(response.data?.results || []);

    } catch (err) {
      setGames([]);

      setError(
        err.response?.data?.message ||
          "Não foi possível carregar o catálogo."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGames();
    loadLibrary();
  }, [loadGames, loadLibrary]);

  // Salvar um jogo diretamente na biblioteca
  async function handleSaveGame(game) {
    if (game.rawgId == null) {
      throw new Error("Jogo sem identificador.");
    }

    const id = String(game.rawgId);

    if (savedIds.has(id)) return;

    const year = Number(game.releaseYear);

    const validYear =
      Number.isInteger(year) &&
      year >= 1950 &&
      year <= new Date().getFullYear();

    const gameData = {
      title: game.title,
      description: game.description || "",
      genre: game.genre || "Não informado",
      platform: "Outro",
      releaseYear: validYear ? year : undefined,
      rating: game.rating ?? 0,
      status: "Quero jogar",
      image: game.image || "",
      rawgId: game.rawgId,
      rawgSlug: game.rawgSlug || "",
    };

    try {
      await api.post("/games", gameData);

    } catch (err) {
      if (err.response?.status !== 409) {
        throw err;
      }
    }

    setSavedIds((current) => {
      const updated = new Set(current);
      updated.add(id);
      return updated;
    });
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-content explore-content">

        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-kicker">
              <Compass size={13} /> DESCOBERTAS
            </span>

            <h2>Explorar catálogo</h2>

            <p>
              Descubra novos jogos e salve suas
              próximas aventuras na biblioteca.
            </p>
          </div>

          <button
            type="button"
            className="dashboard-button dashboard-button-primary"
            onClick={loadGames}
            disabled={loading}
          >
            <Shuffle size={16} />

            {loading
              ? "Carregando..."
              : "Sortear outros"}
          </button>
        </div>

        {error && (
          <div className="dashboard-notice" role="alert">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {libraryError && (
          <div className="dashboard-notice" role="alert">
            <AlertCircle size={18} />

            {libraryError}

            <button
              type="button"
              className="dashboard-button"
              onClick={loadLibrary}
            >
              Tentar novamente
            </button>
          </div>
        )}

        {loading ? (
          <div className="dashboard-empty-state">
            Buscando jogos...
          </div>
        ) : games.length ? (
          <div className="dashboard-game-grid">
            {games.map((game) => (
              <ExploreCard
                key={game.rawgId}
                game={game}
                isSaved={savedIds.has(String(game.rawgId))}
                onSave={handleSaveGame}
                libraryReady={libraryReady}
              />
            ))}
          </div>
        ) : (
          !error && (
            <div className="dashboard-empty-state">
              Nenhum jogo encontrado.
              Tente sortear novamente.
            </div>
          )
        )}

        <p className="rawg-attribution explore-attribution">
          Dados e imagens de jogos fornecidos por{" "}
          <a
            href="https://www.igdb.com/"
            target="_blank"
            rel="noreferrer"
          >
            IGDB
          </a>
          .
        </p>

      </section>
    </main>
  );
}

export default Explore;