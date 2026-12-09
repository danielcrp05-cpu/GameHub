import React, { useState } from "react";
import api from "../services/api";

export default function Avatar({
  user,
  size = 40,
  preview = null,
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  const name = user?.name || "Jogador";
  const initial =
    name.trim().charAt(0).toUpperCase() || "J";

  const avatar = user?.avatar;

  const apiUrl = api.defaults.baseURL.replace(/\/+$/, "");

  const imageUrl =
    preview ||
    (avatar
      ? avatar.startsWith("/")
        ? `${apiUrl}${avatar}`
        : avatar
      : null);

  return (
    <span
      className="gamehub-user-avatar"
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        overflow: "hidden",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.4,
      }}
    >
      {imageUrl && failedUrl !== imageUrl ? (
        <img
          src={imageUrl}
          alt={`Foto de ${name}`}
          onError={() => setFailedUrl(imageUrl)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        initial
      )}
    </span>
  );
}