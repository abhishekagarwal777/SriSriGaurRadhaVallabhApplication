import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET!;

interface User {
  id: number;
  username: string;
}

export function createToken(user: User) {
  return jwt.sign({ id: user.id, username: user.username }, SECRET, {
    expiresIn: "1h",
  });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}
