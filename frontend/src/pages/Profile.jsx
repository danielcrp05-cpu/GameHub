import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Gamepad2, Users, UserPlus } from "lucide-react";

import Avatar from "../components/Avatar";
import { getMe, getProfile } from "../services/userService";
import "./profile.css";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const me = await getMe();
        const data = await getProfile(me.id);
        setProfile(data);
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

  if (loading) {
    return <main className="gh-profile">Carregando perfil...</main>;
  }

  if (error) {
    return <main className="gh-profile">{error}</main>;
  }

  const user = profile.user;

  return (
    <main className="gh-profile">
      <h1>Meu perfil</h1>

      <section className="gh-profile-card">
        <div className="gh-profile-banner" />

        <div className="gh-profile-info">
          <Avatar user={user} size={112} />

          <div className="gh-profile-identity">
            <h2>{user.name}</h2>
            <span>Membro do GameHub</span>
          </div>

          <Link
            to="/perfil/editar"
            className="gh-profile-button"
          >
            <Pencil size={17} />
            Editar perfil
          </Link>
        </div>

        <div className="gh-profile-bio">
          <h3>Sobre mim</h3>
          <p>{user.bio || "Nenhuma biografia adicionada."}</p>
        </div>

        <div className="gh-profile-stats">
          <div className="gh-profile-stat">
            <Gamepad2 size={24} />
            <strong>{profile.gamesCount ?? 0}</strong>
            <span>Jogos</span>
          </div>

          <div className="gh-profile-stat">
            <Users size={24} />
            <strong>{profile.followersCount ?? 0}</strong>
            <span>Seguidores</span>
          </div>

          <div className="gh-profile-stat">
            <UserPlus size={24} />
            <strong>{profile.followingCount ?? 0}</strong>
            <span>Seguindo</span>
          </div>
        </div>
      </section>

      <section className="gh-profile-library">
        <Gamepad2 size={32} />
        <h2>Minha biblioteca</h2>
        <p>Acesse e gerencie sua coleção de jogos.</p>

        <Link to="/games" className="gh-profile-button">
          Ver biblioteca
        </Link>
      </section>
    </main>
  );
}