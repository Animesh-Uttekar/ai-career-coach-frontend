import React from "react";

interface HomeBackgroundProps {
  className?: string;
}

export const HomeBackground: React.FC<HomeBackgroundProps> = ({
  className = "",
}) => {
  return (
    <div
      className={`bg-cover bg-center bg-no-repeat ${className}`}
      style={{ backgroundImage: "url(/home-background.png)" }}
    />
  );
};
