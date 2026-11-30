import React from "react";

export default function ShinyText({
  text,
  disabled = false,
  speed = 4,
  className = "",
}) {
  return (
    <span
      className={`relative inline-block overflow-hidden ${
        disabled ? "" : "shiny-text"
      } ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(120deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.85) 50%, rgba(255, 255, 255, 0) 70%)",
        backgroundSize: "200% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        animationDuration: `${speed}s`,
      }}
    >
      {text}
    </span>
  );
}
