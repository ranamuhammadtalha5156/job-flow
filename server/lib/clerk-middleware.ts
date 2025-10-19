import type { Request, Response, NextFunction } from "express";

// Simple middleware to extract Clerk user ID from headers
// In production, you'd use @clerk/express SDK to verify the session token
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Clerk sends the user ID in a custom header when authenticated
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Unauthorized - No token provided" });
  }

  // In a real implementation, verify the JWT token with Clerk
  // For now, we'll extract from a custom header that Clerk React sets
  const userId = req.headers['x-clerk-user-id'] as string;
  
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized - Invalid token" });
  }

  (req as any).userId = userId;
  next();
}
