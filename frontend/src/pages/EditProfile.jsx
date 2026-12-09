import React, {
  useEffect,
  useState,
  useRef,
} from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Save,
  KeyRound,
  Camera,
} from "lucide-react";

import Avatar from "../components/Avatar";

import {
  getMe,
  updateMe,
  uploadAvatar,
} from "../services/userService";

import "./profile.css";

export default function EditProfile({ onUserUpdate }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [libraryPublic, setLibraryPublic] = useState(true);

  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Carregar os dados atuais do usuário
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

  // Gerar a pré-visualização da imagem
  useEffect(() => {
    if (!avatarFile) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(avatarFile);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  // Validar a imagem selecionada
  function handleAvatarChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Selecione uma imagem JPG, PNG ou WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setAvatarFile(file);
  }

  // Salvar os dados e a foto
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("O nome deve ter pelo menos 2 caracteres.");
      return;
    }

    let profileSaved = false;

    try {
      setSaving(true);

      let updatedUser = await updateMe({
        name: name.trim(),
        bio: bio.trim(),
        libraryPublic,
      });

      profileSaved = true;

      setProfile(updatedUser);
      onUserUpdate?.(updatedUser);

      // Enviar a foto somente se uma foi selecionada
      if (avatarFile) {
        updatedUser = await uploadAvatar(avatarFile);

        setProfile(updatedUser);
        onUserUpdate?.(updatedUser);
        setAvatarFile(null);
      }

      navigate("/perfil");

    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Não foi possível salvar as alterações.";

      setError(
        profileSaved
          ? `Os dados foram salvos, mas a foto não. ${message}`
          : message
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
        {/* Foto de perfil */}
        <div className="gh-edit-avatar">

          <div className="gh-avatar-wrapper">
            <Avatar
              user={{ ...profile, name }}
              size={112}
              preview={preview}
            />

            <button
              type="button"
              className="gh-avatar-camera"
              aria-label="Selecionar foto de perfil"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={20} />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            hidden
          />

          <h2>{name || "Jogador"}</h2>

          <button
            type="button"
            className="gh-avatar-select"
            disabled={saving}
            onClick={() => fileInputRef.current?.click()}
          >
            Alterar foto
          </button>

          {avatarFile && (
            <>
              <small className="gh-avatar-filename">
                {avatarFile.name}
              </small>

              <button
                type="button"
                className="gh-avatar-select"
                disabled={saving}
                onClick={() => setAvatarFile(null)}
              >
                Cancelar nova foto
              </button>
            </>
          )}

          <span>JPG, PNG ou WebP • Até 5 MB</span>
        </div>

        {/* Mensagem de erro */}
        {error && (
          <div className="gh-edit-error" role="alert">
            {error}
          </div>
        )}

        {/* Nome */}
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
            disabled={saving}
            required
          />
        </div>

        {/* Biografia */}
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
            disabled={saving}
          />

          <small className="gh-edit-counter">
            {bio.length}/200 caracteres
          </small>
        </div>

        {/* Privacidade */}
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
              disabled={saving}
              onChange={(e) =>
                setLibraryPublic(e.target.checked)
              }
            />

            <span />
          </label>
        </div>

        {/* Alteração de senha */}
        <Link
          to="/change-password"
          className="gh-edit-password"
        >
          <KeyRound size={20} />
          Alterar senha
        </Link>

        {/* Botões */}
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