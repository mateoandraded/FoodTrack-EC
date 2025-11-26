import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex h-screen">
      {/* Columna izquierda - Formulario */}
      <div className="w-1/2 h-full overflow-y-auto">
        {children}
      </div>

      {/* Columna derecha - Video */}
      <div className="w-1/2 h-full">
        <video
          src="src/assets/video-IA-F.mp4"
          autoPlay
          loop
          muted
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
