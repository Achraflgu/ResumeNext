import type { Express } from "express";
import express from "express";
import sharp from "sharp";
import { ZodError } from "zod";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, verifyPassword, generateToken, generateRefreshToken, verifyRefreshToken, requireAuth, requireAdmin } from "./auth";
import {
  insertUserSchema, insertResumeSchema,
  insertPortfolioSchema,
  insertTemplateSchema,
  insertAnalyticsSchema,
  insertContactSchema,
  insertSupportMessageSchema,
  User
} from "../shared/schema";
import { sendPasswordResetEmail, sendVerificationEmail, sendContactNotificationEmail } from "./email";
import multer from "multer";
import path from "path";
import fs from "fs";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ========== Image Upload Configuration ==========

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Configure multer for image uploads
  const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname);
      cb(null, `photo-${uniqueSuffix}${ext}`);
    }
  });

  const imageUpload = multer({
    storage: imageStorage,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
      }
    }
  });

  // Serve uploaded images statically
  app.use('/uploads', express.static(uploadsDir));

  app.post("/api/upload/image", requireAuth, imageUpload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const inputPath = req.file.path;
      const filename = req.file.filename;
      const ext = path.extname(filename);
      const nameWithoutExt = path.basename(filename, ext);

      const compressedFilename = `${nameWithoutExt}-compressed.webp`;
      const compressedPath = path.join(uploadsDir, compressedFilename);

      const thumbnailFilename = `${nameWithoutExt}-thumb.webp`;
      const thumbnailPath = path.join(uploadsDir, thumbnailFilename);

      // Read file into buffer to avoid file locking issues on Windows (EBUSY)
      const imageBuffer = fs.readFileSync(inputPath);

      // Compress original image to WebP
      await sharp(imageBuffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(compressedPath);

      // Create thumbnail
      await sharp(imageBuffer)
        .resize(300, 300, { fit: 'cover' })
        .webp({ quality: 70 })
        .toFile(thumbnailPath);

      // Delete original raw upload safely
      try {
        fs.unlinkSync(inputPath);
      } catch (unlinkError) {
        console.warn("Could not delete temp file immediately:", unlinkError);
        // On Windows if it's still locked, we can try again after a brief delay 
        // or just let the OS handle it later, but buffer usually fixes it.
      }

      res.json({
        success: true,
        url: `/uploads/${compressedFilename}`,
        thumbnailUrl: `/uploads/${thumbnailFilename}`,
        filename: compressedFilename,
        thumbnailFilename: thumbnailFilename
      });
    } catch (error: any) {
      console.error("Image upload error:", error);
      res.status(500).json({ message: error.message || "Failed to upload image" });
    }
  });

  // Delete uploaded image
  app.delete("/api/upload/image/:filename", requireAuth, async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(uploadsDir, filename);

      // Basic security check - prevent path traversal
      if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        return res.status(400).json({ message: "Invalid filename" });
      }

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ success: true, message: "Image deleted" });
      } else {
        res.status(404).json({ message: "Image not found" });
      }
    } catch (error: any) {
      console.error("Image delete error:", error);
      res.status(500).json({ message: error.message || "Failed to delete image" });
    }
  });

  // ========== OAuth Configuration (Passport) ==========

  app.use(passport.initialize());

  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || "placeholder-google-id",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder-google-secret",
    callbackURL: `${process.env.APP_URL || "http://localhost:5000"}/api/auth/google/callback`,
    proxy: true // Trust headers from proxy (important for production)
  },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0].value;
        if (!email) return done(new Error("No email found in Google profile"));

        let user = await storage.getUserByGoogleId(profile.id);

        if (!user) {
          // Check if user with this email already exists
          user = await storage.getUserByEmail(email);

          if (user) {
            // Link Google ID to existing account and verify email
            user = await storage.updateUser(user.id, { googleId: profile.id, isEmailVerified: true });
          } else {
            // Create new user
            const username = email.split('@')[0] + Math.floor(Math.random() * 1000);
            user = await storage.createUser({
              username,
              email,
              name: profile.displayName,
              googleId: profile.id,
              isEmailVerified: true,
              role: 'user',
              plan: 'free'
            });
          }
        }

        if (!user) return done(new Error("Failed to authenticate user"));
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID || "placeholder-github-id",
    clientSecret: process.env.GITHUB_CLIENT_SECRET || "placeholder-github-secret",
    callbackURL: `${process.env.APP_URL || "http://localhost:5000"}/api/auth/github/callback`,
    proxy: true
  },
    async (accessToken: string, refreshToken: string, profile: any, done: any) => {
      try {
        const email = profile.emails?.[0]?.value;
        const githubId = profile.id.toString();

        let user = await storage.getUserByGithubId(githubId);

        if (!user) {
          // Check if user with this email already exists
          if (email) {
            user = await storage.getUserByEmail(email);
          }

          if (user) {
            // Link GitHub ID to existing account
            user = await storage.updateUser(user.id, { githubId, isEmailVerified: true });
          } else {
            // Create new user
            const username = (profile.username || profile.displayName?.replace(/\s+/g, '').toLowerCase() || `user${githubId}`) + Math.floor(Math.random() * 1000);
            user = await storage.createUser({
              username,
              email: email || `${profile.username || githubId}@github.com`,
              name: profile.displayName || profile.username,
              githubId,
              isEmailVerified: true,
              role: 'user',
              plan: 'free'
            });
          }
        }

        if (!user) return done(new Error("Failed to authenticate user"));
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  // Google Auth Routes
  app.get("/api/auth/google", (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID === "placeholder-google-id") {
      return res.status(400).json({ message: "Google OAuth is not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env" });
    }
    next();
  }, passport.authenticate("google", { scope: ["profile", "email"], session: false }));

  app.get("/api/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/auth?error=google_failed", session: false }),
    (req: any, res) => {
      // Successful authentication
      const user = req.user;
      const token = generateToken(user.id);

      // Redirect to frontend with token - frontend will handle storing it
      res.redirect(`/auth/callback?token=${token}`);
    }
  );

  // GitHub Auth Routes
  app.get("/api/auth/github", (req, res, next) => {
    if (!process.env.GITHUB_CLIENT_ID || process.env.GITHUB_CLIENT_ID === "placeholder-github-id") {
      return res.status(400).json({ message: "GitHub OAuth is not configured. Please add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env" });
    }
    next();
  }, passport.authenticate("github", { scope: ["user:email"], session: false }));

  app.get("/api/auth/github/callback",
    passport.authenticate("github", { failureRedirect: "/auth?error=github_failed", session: false }),
    (req: any, res) => {
      // Successful authentication
      const user = req.user;
      const token = generateToken(user.id);

      // Redirect to frontend with token
      res.redirect(`/auth/callback?token=${token}`);
    }
  );

  // ========== Authentication Routes ==========

  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      const { email, username, password, name } = parsed.data;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Create user with verification token
      const hashedPassword = hashPassword(password);
      const verificationToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
      const verificationTokenExpiry = new Date(Date.now() + 24 * 3600000); // 24 hours

      const user = await storage.createUser({
        email,
        username,
        password: hashedPassword,
        name,
      });

      // Save verification token
      await storage.updateUser(user.id, {
        verificationToken,
        verificationTokenExpiry,
        isEmailVerified: false,
      });

      // Send verification email
      console.log('[REGISTER] Sending verification email to:', email);
      const emailSent = await sendVerificationEmail(email, verificationToken, name);
      console.log('[REGISTER] Verification email sent:', emailSent);

      // If email fails (e.g., Resend free tier limits), auto-verify for development
      if (!emailSent && process.env.NODE_ENV === 'development') {
        console.log('[REGISTER] Email failed - auto-verifying user for development');
        await storage.updateUser(user.id, {
          isEmailVerified: true,
          verificationToken: undefined,
          verificationTokenExpiry: undefined,
        });
      }

      // Track analytics
      await storage.trackEvent({
        userId: user.id,
        event: "user_registered",
        metadata: { email, username },
      });

      // Response based on whether email was sent
      if (emailSent) {
        res.status(201).json({
          success: true,
          message: "Account created! Please check your email to verify your account before logging in.",
          requiresVerification: true
        });
      } else {
        // Auto-verified in development
        const token = generateToken(user.id);
        res.status(201).json({
          success: true,
          message: "Account created! (Email service unavailable - auto-verified for development)",
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            name: user.name,
            role: user.role,
            plan: user.plan,
          }
        });
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.password) {
        return res.status(401).json({ message: "This account uses social login. Please use the appropriate provider." });
      }

      const isValid = verifyPassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if email is verified (skip for admins and legacy users)
      if (user.isEmailVerified === false && user.role !== "admin") {
        return res.status(403).json({
          message: "Please verify your email before logging in.",
          requiresVerification: true,
          email: user.email
        });
      }

      await storage.trackEvent({
        userId: user.id,
        event: "user_login",
        metadata: {},
      });

      const token = generateToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      // Store refresh token for rotation/revocation
      await storage.updateUser(user.id, { refreshToken });

      res.json({
        token,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          publicResumeId: user.publicResumeId,
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Refresh Token Route
  app.post("/api/auth/refresh", async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });

    try {
      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) return res.status(401).json({ message: "Invalid or expired refresh token" });

      const user = await storage.getUser(decoded.userId);
      if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ message: "Token revoked or user not found" });
      }

      const newToken = generateToken(user.id);
      const newRefreshToken = generateRefreshToken(user.id);

      await storage.updateUser(user.id, { refreshToken: newRefreshToken });

      res.json({ token: newToken, refreshToken: newRefreshToken });
    } catch (error) {
      console.error("Refresh error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Forgot Password - Generate reset token and send email
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal if email exists or not for security
        return res.json({ message: "If an account exists, a reset link will be sent to your email." });
      }

      // Generate reset token
      const resetToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

      // Save token to user
      await storage.updateUser(user.id, {
        resetToken,
        resetTokenExpiry,
      });

      // Send password reset email
      const emailSent = await sendPasswordResetEmail(email, resetToken);

      if (emailSent) {
        res.json({ message: "Password reset link has been sent to your email." });
      } else {
        // Fallback: return token for demo purposes if email fails
        res.json({
          message: "Email service unavailable. Use the link below:",
          resetToken, // Fallback for demo
        });
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reset Password - Validate token and update password
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        return res.status(400).json({ message: "Token and password are required" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      // Find user by reset token
      const user = await storage.getUserByResetToken(token);
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token is expired
      if (user.resetTokenExpiry && new Date() > new Date(user.resetTokenExpiry)) {
        return res.status(400).json({ message: "Reset token has expired" });
      }

      // Update password and clear reset token
      const hashedPassword = hashPassword(password);
      await storage.updateUser(user.id, {
        password: hashedPassword,
        resetToken: undefined,
        resetTokenExpiry: undefined,
      });

      res.json({ message: "Password reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Verify Email
  app.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.query;

      if (!token || typeof token !== "string") {
        return res.status(400).json({ message: "Verification token is required" });
      }

      // Find user by verification token
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired verification token" });
      }

      // Check if token is expired
      if (user.verificationTokenExpiry && new Date() > new Date(user.verificationTokenExpiry)) {
        return res.status(400).json({ message: "Verification token has expired" });
      }

      // Mark email as verified and clear token
      await storage.updateUser(user.id, {
        isEmailVerified: true,
        verificationToken: undefined,
        verificationTokenExpiry: undefined,
      });

      res.json({ message: "Email verified successfully! You can now login." });
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Resend Verification Email
  app.post("/api/auth/resend-verification", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.isEmailVerified) {
        return res.json({ message: "Email is already verified" });
      }

      // Generate new verification token
      const verificationToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
      const verificationTokenExpiry = new Date(Date.now() + 24 * 3600000); // 24 hours

      await storage.updateUser(user.id, {
        verificationToken,
        verificationTokenExpiry,
      });

      // Send verification email
      await sendVerificationEmail(user.email, verificationToken, user.name);

      res.json({ message: "Verification email sent! Please check your inbox." });
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Resend Verification Email (Public - no auth required)
  app.post("/api/auth/resend-verification-public", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal if email exists
        return res.json({ message: "If an account exists with this email, a verification link will be sent." });
      }

      if (user.isEmailVerified) {
        return res.json({ message: "Email is already verified. You can login now." });
      }

      // Generate new verification token
      const verificationToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
      const verificationTokenExpiry = new Date(Date.now() + 24 * 3600000); // 24 hours

      await storage.updateUser(user.id, {
        verificationToken,
        verificationTokenExpiry,
      });

      // Send verification email
      await sendVerificationEmail(user.email, verificationToken, user.name);

      res.json({ message: "Verification email sent! Please check your inbox." });
    } catch (error) {
      console.error("Public resend verification error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const safeUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan,
        isEmailVerified: user.isEmailVerified,
        publicResumeId: user.publicResumeId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };

      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.json({ user: safeUser });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Upgrade to Pro plan (fake payment)
  app.post("/api/auth/upgrade", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const { plan } = req.body;

      if (plan !== "pro") {
        return res.status(400).json({ message: "Invalid plan" });
      }

      const user = await storage.updateUser(userId, { plan: "pro" });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "Upgraded to Pro successfully", user: { plan: user.plan } });
    } catch (error) {
      console.error("Upgrade error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Downgrade from Pro to Free (admin endpoint or when subscription ends)
  app.post("/api/auth/downgrade", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;

      // Get user's resumes and find public ones
      const userResumes = await storage.listResumes(userId);
      const publicResumes = userResumes.filter(r => r.isPublic);

      // If they have more than 1 public portfolio, unpublish all except the first one (or primary)
      if (publicResumes.length > 1) {
        // Sort by updatedAt to keep the most recently updated one
        publicResumes.sort((a, b) =>
          new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
        );

        // Keep the first one public, unpublish the rest
        for (let i = 1; i < publicResumes.length; i++) {
          await storage.togglePublicResume(userId, publicResumes[i].id, false);
        }

        console.log(`[DOWNGRADE] User ${userId} - Unpublished ${publicResumes.length - 1} portfolios, kept 1`);
      }

      // Update plan to free
      const user = await storage.updateUser(userId, { plan: "free" });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        message: "Downgraded to Free plan",
        user: { plan: user.plan },
        portfoliosUnpublished: Math.max(0, publicResumes.length - 1)
      });
    } catch (error) {
      console.error("Downgrade error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get portfolio analytics/views
  app.get("/api/portfolio/analytics", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;

      // Get user's public resumes
      const userResumes = await storage.listResumes(userId);
      const publicResumes = userResumes.filter(r => r.isPublic);

      // Get user info for username
      const user = await storage.getUser(userId);

      // Calculate real view stats from viewCount field
      const totalViews = publicResumes.reduce((sum, r) => sum + (r.viewCount || 0), 0);

      // For weekly stats, we use analytics events (portfolio_viewed)
      const analytics = await storage.getAnalytics(userId);
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

      const thisWeekViews = analytics.filter(a =>
        a.event === "portfolio_viewed" && new Date(a.timestamp) > oneWeekAgo
      ).length;

      const lastWeekViews = analytics.filter(a =>
        a.event === "portfolio_viewed" &&
        new Date(a.timestamp) > twoWeeksAgo &&
        new Date(a.timestamp) <= oneWeekAgo
      ).length;

      const portfolioStats = publicResumes.map(resume => ({
        id: resume.id,
        title: resume.title,
        views: resume.viewCount || 0,
        lastViewed: resume.updatedAt?.toISOString() || new Date().toISOString(),
        url: user ? `/p/${user.username}/${resume.id}` : null,
      }));

      res.json({
        totalViews,
        thisWeekViews,
        lastWeekViews,
        growthPercent: lastWeekViews > 0
          ? Math.round(((thisWeekViews - lastWeekViews) / lastWeekViews) * 100)
          : thisWeekViews > 0 ? 100 : 0,
        publicPortfolios: publicResumes.length,
        portfolios: portfolioStats,
      });
    } catch (error) {
      console.error("Portfolio analytics error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update user profile
  app.put("/api/auth/profile", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const { name } = req.body;

      const user = await storage.updateUser(userId, { name });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
        }
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Change password
  app.post("/api/auth/change-password", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password
      if (!user.password) {
        return res.status(400).json({ message: "This account does not have a password. Please use social login." });
      }
      const isValid = verifyPassword(currentPassword, user.password);
      if (!isValid) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password and update
      const hashedPassword = hashPassword(newPassword);
      await storage.updateUser(userId, { password: hashedPassword });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Resume Routes ==========

  app.get("/api/resumes", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      console.log("[DEBUG] GET /api/resumes - userId:", userId);
      const resumes = await storage.listResumes(userId);
      console.log("[DEBUG] Found", resumes.length, "resumes for user", userId);
      res.json({ resumes });
    } catch (error) {
      console.error("List resumes error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/resumes", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const resumeData = {
        ...req.body,
        userId,
      };

      const resume = await storage.createResume(resumeData);

      await storage.trackEvent({
        userId,
        event: "resume_created",
        metadata: { resumeId: resume.id, title: resume.title },
      });

      res.status(201).json({ resume });
    } catch (error) {
      console.error("Create resume error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/resumes/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;
      const resume = await storage.getResume(id);

      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      // Check ownership (or if public)
      if (resume.userId.toString() !== userId && !resume.isPublic) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json({ resume });
    } catch (error) {
      console.error("Get resume error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/resumes/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;
      const existingResume = await storage.getResume(id);

      if (!existingResume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      if (existingResume.userId.toString() !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const resume = await storage.updateResume(id, req.body);
      res.json({ resume });
    } catch (error) {
      console.error("Update resume error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/resumes/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;
      const resume = await storage.getResume(id);

      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      if (resume.userId.toString() !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteResume(id);

      await storage.trackEvent({
        userId,
        event: "resume_deleted",
        metadata: { resumeId: id },
      });

      res.json({ message: "Resume deleted successfully" });
    } catch (error) {
      console.error("Delete resume error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/resumes/:id/duplicate", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;
      const newResume = await storage.duplicateResume(id, userId);

      if (!newResume) {
        return res.status(404).json({ message: "Resume not found or access denied" });
      }

      await storage.trackEvent({
        userId,
        event: "resume_duplicated",
        metadata: { originalId: id, newId: newResume.id },
      });

      res.status(201).json({ resume: newResume });
    } catch (error) {
      console.error("Duplicate resume error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Set/unset resume as public portfolio
  app.post("/api/resumes/:id/set-public", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;

      // Get user to check plan limits
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check plan limits: Free = 1 public portfolio, Pro = 3
      const maxPublicPortfolios = currentUser.plan === "pro" ? 3 : 1;

      // Count current public resumes for this user
      const userResumes = await storage.listResumes(userId);
      const publicCount = userResumes.filter(r => r.isPublic).length;

      // Check if the resume is already public (allow toggling off)
      const targetResume = await storage.getResume(id);
      const isAlreadyPublic = targetResume?.isPublic;

      console.log("[TOGGLE DEBUG] Resume ID:", id, "isAlreadyPublic:", isAlreadyPublic, "publicCount:", publicCount, "maxAllowed:", maxPublicPortfolios);

      // If trying to make public and at limit, deny
      if (!isAlreadyPublic && publicCount >= maxPublicPortfolios) {
        console.log("[TOGGLE DEBUG] DENIED - at limit");

        if (currentUser.plan === "pro") {
          return res.status(403).json({
            message: "You have reached the maximum capacity of 3 active portfolios. Please unpublish an existing one to activate this portfolio.",
            code: "PRO_LIMIT_REACHED",
            limit: maxPublicPortfolios,
            current: publicCount
          });
        }

        // Free plan message
        return res.status(403).json({
          message: `Free plan allows maximum 1 public portfolio. Upgrade to Pro for more.`,
          code: "PLAN_LIMIT_REACHED",
          limit: maxPublicPortfolios,
          current: publicCount
        });
      }

      // Toggle the public status
      const newPublicStatus = !isAlreadyPublic;
      console.log("[TOGGLE DEBUG] Setting isPublic to:", newPublicStatus);
      const resume = await storage.togglePublicResume(userId, id, newPublicStatus);
      console.log("[TOGGLE DEBUG] After toggle, resume.isPublic:", resume?.isPublic);

      if (!resume) {
        return res.status(404).json({ message: "Failed to update resume" });
      }

      // If this is the first public resume, also set it as primary for /p/username
      if (!isAlreadyPublic && publicCount === 0) {
        await storage.setPrimaryPublicResume(userId, id);
      }

      await storage.trackEvent({
        userId,
        event: resume.isPublic ? "resume_set_public" : "resume_unset_public",
        metadata: { resumeId: id },
      });

      res.json({
        message: resume.isPublic ? "Portfolio is now live!" : "Portfolio is now private",
        resume,
        isPublic: resume.isPublic
      });
    } catch (error: any) {
      console.error("Toggle public resume error:", error);
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // Set a resume as primary (shown at /p/username) - only one can be primary
  app.post("/api/resumes/:id/set-primary", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;

      const user = await storage.setPrimaryPublicResume(userId, id);

      if (!user) {
        return res.status(404).json({ message: "Failed to set primary resume" });
      }

      res.json({ message: "Primary portfolio set successfully", user });
    } catch (error: any) {
      console.error("Set primary resume error:", error);
      res.status(500).json({ message: error.message || "Internal server error" });
    }
  });

  // Unset all public resumes (make all private)
  app.post("/api/resumes/unset-all-public", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;

      // Get all user's resumes and make them private
      const resumes = await storage.listResumes(userId);
      for (const resume of resumes) {
        if (resume.isPublic) {
          await storage.togglePublicResume(userId, resume.id!, false);
        }
      }

      // Also clear primary
      await storage.setPrimaryPublicResume(userId, null);

      res.json({ message: "All portfolios set to private" });
    } catch (error) {
      console.error("Unset all public error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Generate secret link for private sharing
  app.post("/api/resumes/:id/generate-secret-link", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;

      const resume = await storage.getResume(id);
      if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
      }

      if (resume.userId.toString() !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Generate a unique secret token
      const secretToken = Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15) +
        Date.now().toString(36);

      await storage.updateResume(id, { secretToken });

      const secretLink = `/s/${secretToken}`;

      res.json({
        secretToken,
        secretLink,
        fullUrl: `${process.env.APP_URL || 'http://localhost:5000'}${secretLink}`
      });
    } catch (error) {
      console.error("Generate secret link error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Access resume via secret link (no auth required)
  app.get("/api/secret-portfolio/:token", async (req, res) => {
    try {
      const { token } = req.params;

      // Find resume by secret token
      const Resume = (await import("../shared/schema")).Resume;
      const resume = await Resume.findOne({ secretToken: token });

      if (!resume) {
        return res.status(404).json({ message: "Portfolio not found or link expired" });
      }

      // Increment view count for secret link views too
      await storage.updateResume(resume.id, {
        viewCount: (resume.viewCount || 0) + 1
      });

      // Get owner info
      const owner = await storage.getUser(resume.userId.toString());

      await storage.trackEvent({
        userId: resume.userId.toString(),
        event: "portfolio_viewed_secret",
        metadata: { resumeId: resume.id, via: "secret_link" },
      });

      res.json({
        resume,
        owner: owner ? { username: owner.username, name: owner.name } : null
      });
    } catch (error) {
      console.error("Get secret portfolio error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // NOTE: The /p/:username route is handled by the SPA (React Router)
  // The frontend fetches data from /api/public-portfolio/:username
  // Last updated: 2025-12-05 13:05

  // API endpoint for public portfolio - returns primary resume + list of all public resumes
  app.get("/api/public-portfolio/:username", async (req, res) => {
    try {
      const { username } = req.params;

      // Get user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get all public resumes for this user
      const userResumes = await storage.listResumes(user.id!);
      const publicResumes = userResumes.filter(r => r.isPublic);

      if (publicResumes.length === 0) {
        return res.status(404).json({ message: "No public portfolios found" });
      }

      // Return primary or first public resume
      let primaryResume = publicResumes[0];
      if (user.publicResumeId) {
        const found = publicResumes.find(r => r.id === user.publicResumeId?.toString());
        if (found) primaryResume = found;
      }

      // Increment view count
      await storage.updateResume(primaryResume.id, {
        viewCount: (primaryResume.viewCount || 0) + 1
      });

      // Track if suspended
      if (primaryResume.moderationStatus === 'suspended') {
        return res.status(403).json({ message: "This portfolio has been suspended by an administrator." });
      }

      await storage.trackEvent({
        userId: user.id!,
        event: "portfolio_viewed",
        metadata: { username, resumeId: primaryResume.id },
      });

      res.json({
        resume: primaryResume,
        userId: user.id,
        allPublicResumes: publicResumes.map(r => ({ id: r.id, title: r.title, data: r.data, template: r.template, color: r.color }))
      });
    } catch (error) {
      console.error("Get public portfolio error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // API endpoint for specific public resume by ID
  app.get("/api/public-portfolio/:username/:resumeId", async (req, res) => {
    try {
      const { username, resumeId } = req.params;

      // Get user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get the specific resume
      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId.toString() !== user.id || !resume.isPublic) {
        return res.status(404).json({ message: "Public portfolio not found" });
      }

      // Increment view count
      await storage.updateResume(resume.id, {
        viewCount: (resume.viewCount || 0) + 1
      });

      // Check if suspended
      if (resume.moderationStatus === 'suspended') {
        return res.status(403).json({ message: "This portfolio has been suspended by an administrator." });
      }

      // Get all public resumes for navigation
      const userResumes = await storage.listResumes(user.id!);
      const publicResumes = userResumes.filter(r => r.isPublic);

      await storage.trackEvent({
        userId: user.id!,
        event: "portfolio_viewed",
        metadata: { username, resumeId: resume.id },
      });

      res.json({
        resume,
        userId: user.id,
        allPublicResumes: publicResumes.map(r => ({ id: r.id, title: r.title, data: r.data, template: r.template, color: r.color }))
      });
    } catch (error) {
      console.error("Get public portfolio by ID error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Portfolio Routes ==========

  app.get("/api/portfolios/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const portfolio = await storage.getPortfolio(userId);

      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }

      // Only allow access if public or owner
      const requestUserId = (req as any).userId;
      if (!portfolio.isPublic && portfolio.userId !== requestUserId) {
        return res.status(403).json({ message: "Portfolio is private" });
      }

      res.json({ portfolio });
    } catch (error) {
      console.error("Get portfolio error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/portfolios", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const portfolioData = {
        ...req.body,
        userId,
      };

      const portfolio = await storage.createOrUpdatePortfolio(portfolioData);

      await storage.trackEvent({
        userId,
        event: "portfolio_saved",
        metadata: { portfolioId: portfolio.id },
      });

      res.json({ portfolio });
    } catch (error) {
      console.error("Create/update portfolio error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Search Routes ==========

  // Search public portfolios by name, skills, or role
  app.get("/api/search", async (req, res) => {
    try {
      const { q, category } = req.query;

      if ((!q || typeof q !== 'string' || q.trim().length < 2) && (!category || category === "All")) {
        return res.status(400).json({ message: "Search query or category required" });
      }

      const searchTerm = q?.toString().trim().toLowerCase() || "";
      const selectedCategory = category?.toString() || "All";
      const Resume = (await import("../shared/schema")).Resume;
      const User = (await import("../shared/schema")).User;

      // Search for public resumes that match the query
      const publicResumes = await Resume.find({ isPublic: true });

      const results = [];

      for (const resume of publicResumes) {
        const data = resume.data || {};
        const personalInfo = data.personalInfo || {};
        const skills = data.skills || [];

        // Search in name, role, skills
        const nameMatch = searchTerm ? personalInfo.fullName?.toLowerCase().includes(searchTerm) : true;
        const roleMatch = searchTerm ? personalInfo.role?.toLowerCase().includes(searchTerm) : true;
        const skillMatch = searchTerm ? skills.some((skill: string) => skill.toLowerCase().includes(searchTerm)) : true;

        let categoryMatch = true;

        // Smart Categorization based on Role and Skills
        const role = (personalInfo.role || "").toLowerCase();
        const skillsList = skills.join(" ").toLowerCase();
        const combinedText = `${role} ${skillsList}`;

        if (selectedCategory !== "All") {
          const categories = {
            "Technical": ["software", "developer", "engineer", "programmer", "tech", "data", "web", "full stack", "frontend", "backend", "cloud", "devops", "system", "network", "security", "ai", "machine learning", "react", "node", "javascript", "typescript", "python", "java", "c#", "c++", "go", "sql", "database", "cyber", "linux", "html", "css", "ios", "android", "mobile"],
            "Creative": ["design", "art", "creative", "writer", "editor", "illustrator", "animator", "photographer", "videographer", "music", "fashion", "ux", "ui", "brand", "media", "copywriter", "director", "actor", "entertainment", "film", "content", "3d", "motion", "graphics"],
            "Business": ["manager", "business", "executive", "marketing", "sales", "finance", "product", "consultant", "director", "founder", "ceo", "operations", "hr", "admin", "recruiter", "analyst", "project manager", "strategy", "account", "legal", "entrepreneur"],
            "Healthcare": ["nurse", "doctor", "medical", "health", "clinic", "dental", "pharmacy", "therapist", "care", "hospital", "patient", "medicine", "surgeon", "psychology", "counselor", "nutrition", "veterinary", "fitness"],
            "Education": ["teacher", "professor", "student", "research", "academic", "school", "university", "tutor", "education", "lecturer", "instructor", "trainer", "coach", "phd", "master", "science", "learning"]
          };

          const targetKeywords = categories[selectedCategory as keyof typeof categories] || [];

          if (targetKeywords.length > 0) {
            categoryMatch = targetKeywords.some(keyword => combinedText.includes(keyword));
          } else if (selectedCategory === "Other") {
            // "Other" implies it didn't match the main categories
            const allKeywords = Object.values(categories).flat();
            const matchesAny = allKeywords.some(keyword => combinedText.includes(keyword));
            categoryMatch = !matchesAny;
          }
        }

        if ((searchTerm && (nameMatch || roleMatch || skillMatch)) || (!searchTerm && categoryMatch)) {
          if (selectedCategory !== "All" && !categoryMatch) continue;
          // Get user info for the portfolio URL
          const owner = await User.findById(resume.userId);

          results.push({
            id: resume.id,
            title: resume.title,
            name: personalInfo.fullName || 'Unknown',
            role: personalInfo.role || '',
            skills: skills.slice(0, 5), // First 5 skills
            template: resume.template,
            color: resume.color,
            viewCount: resume.viewCount || 0,
            moderationStatus: resume.moderationStatus || 'active',
            username: owner?.username,
            url: owner ? `/p/${owner.username}/${resume.id}` : null
          });
        }
      }

      // Sort by view count (most popular first)
      results.sort((a, b) => b.viewCount - a.viewCount);

      res.json({
        results: results.slice(0, 20), // Limit to 20 results
        total: results.length,
        query: q
      });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get top portfolios by view count
  app.get("/api/portfolios/top", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 5;
      const Resume = (await import("../shared/schema")).Resume;
      const User = (await import("../shared/schema")).User;

      // Get public resumes sorted by viewCount
      const topResumes = await Resume.find({ isPublic: true })
        .sort({ viewCount: -1 })
        .limit(limit);

      const results = [];
      for (const resume of topResumes) {
        const data = resume.data || {};
        const personalInfo = data.personalInfo || {};
        const owner = await User.findById(resume.userId);

        results.push({
          id: resume.id,
          title: resume.title,
          name: personalInfo.fullName || 'Unknown',
          role: personalInfo.role || '',
          skills: (data.skills || []).slice(0, 4),
          template: resume.template,
          viewCount: resume.viewCount || 0,
          username: owner?.username,
          url: owner ? `/p/${owner.username}/${resume.id}` : null
        });
      }

      res.json({ portfolios: results });
    } catch (error) {
      console.error("Top portfolios error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Support Routes ==========

  app.post("/api/support", async (req, res) => {
    try {
      const data = insertSupportMessageSchema.parse(req.body);
      console.log("[DEBUG] Parsed support data:", data);
      const message = await storage.createSupportMessage(data);
      res.status(201).json(message);
    } catch (error) {
      console.error("[ERROR] Support message failed:", error);
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get("/api/admin/support", requireAuth, requireAdmin, async (req, res) => {
    try {
      const messages = await storage.getSupportMessages();
      res.json({ messages });
    } catch (error) {
      console.error("List support messages error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Activity Stream Route ==========
  app.get("/api/admin/activity", requireAuth, requireAdmin, async (req, res) => {
    try {
      const logs = await storage.getAnalytics();
      res.json({ logs });
    } catch (error) {
      console.error("List activity logs error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Template Routes ==========

  // Default templates - used for seeding MongoDB if templates don't exist
  const DEFAULT_TEMPLATES = [
    { name: "modern", displayName: "Modern", category: "modern", isPro: false, isActive: true },
    { name: "minimal", displayName: "Minimal", category: "modern", isPro: false, isActive: true },
    { name: "classic", displayName: "Classic", category: "professional", isPro: false, isActive: true },
    { name: "professional", displayName: "Professional", category: "professional", isPro: true, isActive: true },
    { name: "creative", displayName: "Creative", category: "creative", isPro: true, isActive: true },
    { name: "executive", displayName: "Executive", category: "professional", isPro: true, isActive: true },
    { name: "elegant", displayName: "Elegant", category: "modern", isPro: false, isActive: true },
    { name: "bold", displayName: "Bold", category: "creative", isPro: false, isActive: true },
  ];

  // Initialize templates in MongoDB if they don't exist
  async function initializeTemplates() {
    try {
      const existingTemplates = await storage.listTemplates();

      for (const template of DEFAULT_TEMPLATES) {
        const exists = existingTemplates.find(t => t.name === template.name);
        if (!exists) {
          await storage.createTemplate({
            name: template.name,
            displayName: template.displayName,
            category: template.category,
            isActive: template.isActive,
            isPro: template.isPro,
            templateData: {},
          });
          console.log(`✅ Seeded template: ${template.displayName}`);
        }
      }
    } catch (error) {
      console.error("Error initializing templates:", error);
    }
  }

  // Seed templates on startup
  initializeTemplates();

  app.get("/api/templates", async (req, res) => {
    try {
      const activeOnly = req.query.activeOnly === "true";

      // Get templates from MongoDB
      const dbTemplates = await storage.listTemplates(activeOnly);

      // Map to expected format with id field
      const templates = dbTemplates.map(t => ({
        id: t.name, // Use name as id for compatibility
        name: t.name,
        displayName: t.displayName,
        category: t.category,
        isPro: t.isPro,
        isActive: t.isActive,
      }));

      res.json({ templates });
    } catch (error) {
      console.error("List templates error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update template settings (pro status only)
  app.put("/api/templates/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      // Find template by name in MongoDB
      const dbTemplates = await storage.listTemplates();
      const dbTemplate = dbTemplates.find(t => t.name === id);

      if (!dbTemplate) {
        return res.status(404).json({ message: "Template not found" });
      }

      // Update isPro status in MongoDB
      const updateData: any = {};
      if (req.body.isPro !== undefined) {
        updateData.isPro = req.body.isPro;
      }

      const updated = await storage.updateTemplate(dbTemplate.id, updateData);

      res.json({
        template: {
          id: updated?.name,
          name: updated?.name,
          displayName: updated?.displayName,
          category: updated?.category,
          isPro: updated?.isPro,
          isActive: updated?.isActive,
        }
      });
    } catch (error) {
      console.error("Update template error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Toggle template visibility
  app.post("/api/templates/:id/toggle", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      // Find template by name in MongoDB
      const dbTemplates = await storage.listTemplates();
      const dbTemplate = dbTemplates.find(t => t.name === id);

      if (!dbTemplate) {
        return res.status(404).json({ message: "Template not found" });
      }

      // Toggle visibility in MongoDB
      const updated = await storage.updateTemplate(dbTemplate.id, {
        isActive: !dbTemplate.isActive
      });

      res.json({
        template: {
          id: updated?.name,
          name: updated?.name,
          displayName: updated?.displayName,
          category: updated?.category,
          isPro: updated?.isPro,
          isActive: updated?.isActive,
        }
      });
    } catch (error) {
      console.error("Toggle template error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Admin Routes ==========

  app.get("/api/admin/analytics", requireAuth, requireAdmin, async (req, res) => {
    try {
      // Get real counts from the database
      const Resume = (await import("../shared/schema")).Resume;

      const totalResumes = await Resume.countDocuments();
      const totalPortfolios = await Resume.countDocuments({ isPublic: true });

      // Get daily stats for last 7 days
      const dailyStats = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.setHours(0, 0, 0, 0));
        const dayEnd = new Date(date.setHours(23, 59, 59, 999));

        const resumesOnDay = await Resume.countDocuments({
          createdAt: { $gte: dayStart, $lte: dayEnd }
        });

        const publicOnDay = await Resume.countDocuments({
          isPublic: true,
          updatedAt: { $gte: dayStart, $lte: dayEnd }
        });

        dailyStats.push({
          date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          resumes: resumesOnDay,
          portfolios: publicOnDay
        });
      }

      // Also return analytics events if needed
      const analytics = await storage.getAnalytics();

      // Get template usage distribution
      const resumes = await storage.listAllResumes();
      const templateCounts: Record<string, number> = {};
      let totalViews = 0;

      resumes.forEach(r => {
        const template = r.template || 'modern';
        templateCounts[template] = (templateCounts[template] || 0) + 1;
        totalViews += (r.viewCount || 0);
      });

      const templateStats = Object.keys(templateCounts).map(name => ({
        name,
        count: templateCounts[name]
      })).sort((a, b) => b.count - a.count);

      res.json({
        analytics: {
          totalResumes,
          totalPortfolios,
          totalViews,
          dailyStats,
          templateStats,
          events: analytics
        }
      });
    } catch (error) {
      console.error("Get analytics error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const users = await storage.listUsers();
      res.json({ users });
    } catch (error) {
      console.error("List users error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/admin/users/:id/role", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { role, plan } = req.body;

      const updateData: any = {};
      if (role) updateData.role = role;
      if (plan) updateData.plan = plan;

      const user = await storage.updateUser(id, updateData);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ user });
    } catch (error) {
      console.error("Update user role error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin endpoint to downgrade a specific user and unpublish excess portfolios
  app.post("/api/admin/users/:id/downgrade", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      // Get user's resumes and find public ones
      const userResumes = await storage.listResumes(id);
      const publicResumes = userResumes.filter(r => r.isPublic);

      let unpublishedCount = 0;

      // If they have more than 1 public portfolio, unpublish all except the most recently updated one
      if (publicResumes.length > 1) {
        // Sort by updatedAt to keep the most recently updated one
        publicResumes.sort((a, b) =>
          new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
        );

        // Unpublish all but the first (most recent)
        for (let i = 1; i < publicResumes.length; i++) {
          await storage.updateResume(publicResumes[i].id, { isPublic: false });
          unpublishedCount++;
        }
      }

      res.json({
        message: "User downgraded successfully",
        plan: "free",
        unpublishedCount,
      });
    } catch (error) {
      console.error("Admin downgrade error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Portfolio Moderation (Admin) ==========

  app.get("/api/admin/portfolios", requireAuth, requireAdmin, async (req, res) => {
    try {
      const resumes = await storage.listAllResumes();
      const User = (await import("../shared/schema")).User;

      const portfolios = [];
      for (const resume of resumes) {
        const owner = await User.findById(resume.userId);
        const data = resume.data || {};
        const personalInfo = data.personalInfo || {};

        portfolios.push({
          id: resume.id,
          userId: resume.userId,
          username: owner?.username,
          email: owner?.email,
          name: personalInfo.fullName || owner?.name || 'Unknown',
          title: resume.title,
          isPublic: resume.isPublic,
          moderationStatus: resume.moderationStatus || 'active',
          views: resume.viewCount || 0,
          lastUpdated: resume.updatedAt,
          template: resume.template
        });
      }

      res.json({ portfolios });
    } catch (error) {
      console.error("Admin list portfolios error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/admin/portfolios/:id/status", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['active', 'suspended'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updated = await storage.updateResumeStatus(id, status);
      if (!updated) {
        return res.status(404).json({ message: "Portfolio not found" });
      }

      await storage.trackEvent({
        event: "portfolio_moderated",
        metadata: { resumeId: id, status },
      });

      res.json({ portfolio: updated });
    } catch (error) {
      console.error("Admin update portfolio status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ========== Contact/Leads Routes ==========

  // Submit contact from public portfolio (no auth required)
  app.post("/api/contacts/submit", async (req, res) => {
    try {
      const { userId, resumeId, name, email, phone, company, message } = req.body;




      if (!userId || !resumeId || !name || !email || !message) {
        return res.status(400).json({ message: "Required fields missing" });
      }

      // Validate email format
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      // Create the contact
      const contact = await storage.createContact({
        userId,
        resumeId,
        name,
        email,
        phone: phone || undefined,
        company: company || undefined,
        message,
        status: "new",
      });



      // Track the event
      await storage.trackEvent({
        userId,
        event: "contact_received",
        metadata: { contactId: contact.id, resumeId, senderEmail: email },
      });

      // Forward to owner email
      try {
        console.log(`[CONTACT] Attempting to find owner for userId: ${userId} and resumeId: ${resumeId}`);
        const owner = await storage.getUser(userId);
        const resume = await storage.getResume(resumeId);

        console.log(`[CONTACT] Owner found: ${!!owner}, Resume found: ${!!resume}`);
        if (owner) console.log(`[CONTACT] Owner email: ${owner.email}`);

        if (owner && owner.email) {
          console.log(`[CONTACT] Sending email to owner: ${owner.email}`);
          const emailResult = await sendContactNotificationEmail(owner.email, owner.name || owner.username, {
            name,
            email,
            message,
            resumeTitle: resume?.title || "Portfolio"
          });
          console.log(`[CONTACT] Email send result: ${emailResult}`);
        } else {
          console.warn(`[CONTACT] Could not send email: Owner or owner email missing. Owner: ${!!owner}`);
        }
      } catch (emailErr) {
        console.warn("[CONTACT] Failed to send notification email to owner:", emailErr);
      }

      res.json({ message: "Your message has been sent successfully!", contact: { id: contact.id } });
    } catch (error: any) {
      console.error("Contact submit error:", error);
      res.status(500).json({ message: error.message || "Failed to send message" });
    }
  });

  // Get all contacts for the authenticated user
  app.get("/api/contacts", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;

      const contacts = await storage.listContacts(userId);

      res.json({ contacts });
    } catch (error) {
      console.error("Get contacts error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get count of new contacts for badge
  app.get("/api/contacts/count", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const count = await storage.countNewContacts(userId);
      res.json({ count });
    } catch (error) {
      console.error("Get contacts count error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Update contact status
  app.patch("/api/contacts/:id/status", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = (req as any).userId;

      // Verify ownership
      const contact = await storage.getContact(id);
      if (!contact || contact.userId.toString() !== userId) {
        return res.status(404).json({ message: "Contact not found" });
      }

      const validStatuses = ['new', 'read', 'replied', 'archived'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updated = await storage.updateContactStatus(id, status);
      res.json({ contact: updated });
    } catch (error) {
      console.error("Update contact status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete a contact
  app.delete("/api/contacts/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;

      // Verify ownership
      const contact = await storage.getContact(id);
      if (!contact || contact.userId.toString() !== userId) {
        return res.status(404).json({ message: "Contact not found" });
      }

      await storage.deleteContact(id);
      res.json({ message: "Contact deleted successfully" });
    } catch (error) {
      console.error("Delete contact error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}

// Force reload
