import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "supersecretkey";

export function generateToken(user: any) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || "USER",
    },
    SECRET,
    { expiresIn: "1d" }
  );
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}
