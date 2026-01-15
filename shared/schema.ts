import mongoose, { Document, Schema } from "mongoose";
import { z } from "zod";

// User Schema
export interface IUser extends Document {
  id: string;
  username: string;
  email: string;
  password?: string;
  googleId?: string;
  githubId?: string;
  name?: string;
  role: string;
  plan: string; // 'free' | 'pro'
  publicResumeId?: mongoose.Types.ObjectId; // The resume set as public portfolio
  resetToken?: string;
  resetTokenExpiry?: Date;
  isEmailVerified: boolean;
  verificationToken?: string;
  verificationTokenExpiry?: Date;
  refreshToken?: string; // For persistent sessions
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false },
    googleId: { type: String, index: true },
    githubId: { type: String, index: true },
    name: { type: String },
    role: { type: String, default: "user" }, // 'user' | 'admin'
    plan: { type: String, default: "free" }, // 'free' | 'pro'
    publicResumeId: { type: Schema.Types.ObjectId, ref: "Resume" },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date },
    isEmailVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationTokenExpiry: { type: Date },
    refreshToken: { type: String },
  },
  { timestamps: true }
);

// Virtual for id
userSchema.virtual('id').get(function () {
  return this._id.toString();
});

// Ensure virtuals are included in JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

export const User = mongoose.model<IUser>("User", userSchema);

// Gallery Item Schema (part of CV data)
export interface IGalleryItem {
  id: string;
  url: string;
  title: string;
  description?: string;
  thumbnail?: string;
  link?: string;
}

// Resume Schema
export interface IResume extends Document {
  id: string;
  userId: mongoose.Types.ObjectId;
  title: string;
  data: any; // CV data object
  template: string;
  color: string;
  isPublic: boolean;
  completion: number;
  viewCount: number; // Track portfolio views
  secretToken?: string; // For private sharing via secret link
  moderationStatus: 'active' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    data: { type: Schema.Types.Mixed, default: {} },
    template: { type: String, default: "modern" },
    color: { type: String, default: "#2563EB" },
    isPublic: { type: Boolean, default: false },
    completion: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    secretToken: { type: String, unique: true, sparse: true },
    moderationStatus: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  { timestamps: true }
);

resumeSchema.virtual('id').get(function () {
  return this._id.toString();
});

resumeSchema.set('toJSON', { virtuals: true });
resumeSchema.set('toObject', { virtuals: true });
resumeSchema.index({ userId: 1, updatedAt: -1 });
resumeSchema.index({ secretToken: 1 });

export const Resume = mongoose.model<IResume>("Resume", resumeSchema);

// Portfolio Schema
export interface IPortfolio extends Document {
  id: string;
  userId: mongoose.Types.ObjectId;
  data: any;
  theme: string;
  primaryColor: string;
  secondaryColor: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const portfolioSchema = new Schema<IPortfolio>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    data: { type: Schema.Types.Mixed, default: {} },
    theme: { type: String, default: "default" },
    primaryColor: { type: String, default: "#2563EB" },
    secondaryColor: { type: String, default: "#10B981" },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

portfolioSchema.virtual('id').get(function () {
  return this._id.toString();
});

portfolioSchema.set('toJSON', { virtuals: true });
portfolioSchema.set('toObject', { virtuals: true });

export const Portfolio = mongoose.model<IPortfolio>("Portfolio", portfolioSchema);

// Template Schema
export interface ITemplate extends Document {
  id: string;
  name: string;
  displayName: string;
  category: string;
  description?: string;
  previewImage?: string;
  templateData: any;
  isActive: boolean;
  isPro: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<ITemplate>(
  {
    name: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    category: { type: String, default: "professional" },
    description: { type: String },
    previewImage: { type: String },
    templateData: { type: Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true },
    isPro: { type: Boolean, default: false },
  },
  { timestamps: true }
);

templateSchema.virtual('id').get(function () {
  return this._id.toString();
});

templateSchema.set('toJSON', { virtuals: true });
templateSchema.set('toObject', { virtuals: true });

export const Template = mongoose.model<ITemplate>("Template", templateSchema);

// Analytics Schema
export interface IAnalytics extends Document {
  id: string;
  userId?: mongoose.Types.ObjectId;
  event: string;
  metadata: any;
  timestamp: Date;
}

const analyticsSchema = new Schema<IAnalytics>({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  event: { type: String, required: true },
  metadata: { type: Schema.Types.Mixed, default: {} },
  timestamp: { type: Date, default: Date.now },
});

analyticsSchema.virtual('id').get(function () {
  return this._id.toString();
});

analyticsSchema.set('toJSON', { virtuals: true });
analyticsSchema.set('toObject', { virtuals: true });
analyticsSchema.index({ userId: 1, timestamp: -1 });

export const Analytics = mongoose.model<IAnalytics>("Analytics", analyticsSchema);

// Zod validation schemas
export const insertUserSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

export const insertResumeSchema = z.object({
  userId: z.string(),
  title: z.string(),
  data: z.any().optional(),
  template: z.string().optional(),
  color: z.string().optional(),
  isPublic: z.boolean().optional(),
  completion: z.number().optional(),
  viewCount: z.number().optional(),
  secretToken: z.string().optional(),
  moderationStatus: z.enum(['active', 'suspended']).optional(),
});

export const insertPortfolioSchema = z.object({
  userId: z.string(),
  data: z.any().optional(),
  theme: z.string().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  isPublic: z.boolean().optional(),
});

export const insertTemplateSchema = z.object({
  name: z.string(),
  displayName: z.string(),
  category: z.string().optional(),
  description: z.string().optional(),
  previewImage: z.string().optional(),
  templateData: z.any().optional(),
  isActive: z.boolean().optional(),
  isPro: z.boolean().optional(),
});

export const insertAnalyticsSchema = z.object({
  userId: z.string().optional(),
  event: z.string(),
  metadata: z.any().optional(),
});

// Contact Schema - For leads from public portfolio
export interface IContact extends Document {
  id: string;
  userId: mongoose.Types.ObjectId; // Owner of the portfolio
  resumeId: mongoose.Types.ObjectId; // Which resume was viewed
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
  status: string; // 'new' | 'read' | 'replied' | 'archived'
  createdAt: Date;
  updatedAt: Date;
}

const contactSchema = new Schema<IContact>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    company: { type: String },
    message: { type: String, required: true },
    status: { type: String, default: "new" },
  },
  { timestamps: true }
);

contactSchema.virtual('id').get(function () {
  return this._id.toString();
});

contactSchema.set('toJSON', { virtuals: true });
contactSchema.set('toObject', { virtuals: true });
contactSchema.index({ userId: 1, createdAt: -1 });

export const Contact = mongoose.model<IContact>("Contact", contactSchema);

export const insertContactSchema = z.object({
  userId: z.string(),
  resumeId: z.string(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  message: z.string().min(10),
  status: z.string().optional(),
});


// Support Message Schema - For internal support tickets
export interface ISupportMessage extends Document {
  id: string;
  userId?: mongoose.Types.ObjectId; // Optional, for logged-in users
  email: string;
  subject: string;
  message: string;
  status: string; // 'new' | 'replied' | 'archived'
  createdAt: Date;
  updatedAt: Date;
}

const supportMessageSchema = new Schema<ISupportMessage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, default: "new" },
  },
  { timestamps: true }
);

supportMessageSchema.virtual('id').get(function () {
  return this._id.toString();
});

supportMessageSchema.set('toJSON', { virtuals: true });
supportMessageSchema.set('toObject', { virtuals: true });
supportMessageSchema.index({ createdAt: -1 });

export const SupportMessage = mongoose.model<ISupportMessage>("SupportMessage", supportMessageSchema);

export const insertSupportMessageSchema = z.object({
  userId: z.string().optional(),
  email: z.string().email(),
  subject: z.string().min(2),
  message: z.string().min(10),
  status: z.string().optional(),
});

export type InsertSupportMessage = z.infer<typeof insertSupportMessageSchema>;

// TypeScript types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SafeUser = Omit<IUser, "password">;

export type InsertResume = z.infer<typeof insertResumeSchema>;
export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type InsertContact = z.infer<typeof insertContactSchema>;


