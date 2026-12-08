import React, { useState } from "react";

export default function Avatar({ user, size = 40 }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const name = user?.name || "Jogador";
  const initial = name.trim().charAt(0).toUpperCase() || "J";
  const avatar = user?.avatar;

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
      {avatar && failedUrl !== avatar ? (
        <img
          src={avatar}
          alt={`Foto de ${name}`}
          onError={() => setFailedUrl(avatar)}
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