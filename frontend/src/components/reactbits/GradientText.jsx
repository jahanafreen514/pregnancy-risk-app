import React from "react";

export default function GradientText({
  children,
  className = "",
  colors = ["#ec4899", "#a855f7", "#38bdf8"],
  animationSpeed = 6,
}) {
  const gradientStyle = {
    backgroundImage: `linear-gradient(to right, ${colors.join(", ")})`,
    backgroundSize: "250% 100%",
    animationDuration: `${animationSpeed}s`,
  };

  return (
    <span
      className={`bg-clip-text text-transparent inline-block animate-gradient ${className}`}
      style={gradientStyle}
    >
      {children}
    </span>
  );
}
