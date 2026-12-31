import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  // 1. Read the Authorization header ("Bearer <token>")
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  // 2. Extract just the token string after "Bearer "
  const token = authHeader.split(" ")[1];

  try {
    // 3. Verify signature & expiration; returns decoded payload ({ id, username, role })
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

export function isAuthor(req, res, next) {
  if (!req.user || req.user.role !== "AUTHOR") {
    return res.status(403).json({ error: "Forbidden. Author privileges required." });
  }
  next();
}
