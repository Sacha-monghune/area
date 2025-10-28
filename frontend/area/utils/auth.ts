import { jwtDecode } from "jwt-decode";

type JWTPayload = {
  sub: number;
  email: string;
  name: string;
};

export const getUserIdFromJwt = (): number | null => {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    return decoded.sub;
  } catch (err) {
    console.error("Erreur décodage JWT:", err);
    return null;
  }
};
