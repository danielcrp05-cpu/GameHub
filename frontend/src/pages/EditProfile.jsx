import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, KeyRound } from "lucide-react";

import Avatar from "../components/Avatar";
import { getMe, updateMe } from "../services/userService";
import "./Profile.css";

export default function EditProfile({ onUserUpdate }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [libraryPublic, setLibraryPublic] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getMe();

        setProfile(data);
        setName(data.name || "");
        setBio(data.bio || "");
        setLibraryPublic(data.libraryPublic !== false);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Não foi possível carregar o perfil."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("O nome deve ter pelo menos 2 caracteres.");
      return;
    }

    try {
      setSaving(true);

      const updatedUser = await updateMe({
        name: name.trim(),
        bio: bio.trim(),
        libraryPublic,
      });

      onUserUpdate?.(updatedUser);

      navigate("/perfil");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Não foi possível salvar as alterações."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="gh-profile">
        Carregando perfil...
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="gh-profile">
        <p role="alert">{error}</p>
        <Link to="/perfil">Voltar ao perfil</Link>
      </main>
    );
  }

  return (
    <main className="gh-profile">
      <Link to="/perfil" className="gh-edit-back">
        <ArrowLeft size={20} />
        Voltar ao perfil
      </Link>

      <h1>Editar perfil</h1>

      <form
        className="gh-edit-card"
        onSubmit={handleSubmit}
      >
        <div className="gh-edit-avatar">
          <Avatar
            user={{ ...profile, name }}
            size={112}
          />

          <h2>{name || "Jogador"}</h2>

          <span>Foto de perfil</span>
        </div>

        {error && (
          <div className="gh-edit-error" role="alert">
            {error}
          </div>
        )}

        <div className="gh-edit-field">
          <label htmlFor="profile-name">
            Nome de usuário
          </label>

          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={60}
            required
          />
        </div>

        <div className="gh-edit-field">
          <label htmlFor="profile-bio">
            Biografia
          </label>

          <textarea
            id="profile-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Conte um pouco sobre você..."
            maxLength={200}
            rows={4}
          />

          <small className="gh-edit-counter">
            {bio.length}/200 caracteres
          </small>
        </div>

        <div className="gh-edit-privacy">
          <div>
            <strong>Biblioteca pública</strong>

            <p>
              Permitir que outros jogadores
              visualizem sua biblioteca de jogos.
            </p>
          </div>

          <label className="gh-edit-switch">
            <input
              type="checkbox"
              aria-label="Biblioteca pública"
              checked={libraryPublic}
              onChange={(e) =>
                setLibraryPublic(e.target.checked)
              }
            />

            <span />
          </label>
        </div>

        <Link
          to="/change-password"
          className="gh-edit-password"
        >
          <KeyRound size={20} />
          Alterar senha
        </Link>

        <div className="gh-edit-actions">
          <Link
            to="/perfil"
            className="gh-edit-cancel"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="gh-profile-button"
            disabled={saving}
          >
            <Save size={18} />

            {saving
              ? "Salvando..."
              : "Salvar alterações"}
          </button>
        </div>
      </form>
    </main>
  );
}