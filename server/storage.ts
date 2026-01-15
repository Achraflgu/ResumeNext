import {
  type IUser,
  type IResume,
  type IPortfolio,
  type ITemplate,
  type IAnalytics,
  type IContact,
  type InsertUser,
  type InsertResume,
  type InsertPortfolio,
  type InsertTemplate,
  type InsertAnalytics,

  type InsertContact,
  type InsertSupportMessage,
  type ISupportMessage,
  User,
  Resume,
  Portfolio,
  Template,
  Analytics,
  Contact,
  SupportMessage
} from "../shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<IUser | null>;
  getUserByUsername(username: string): Promise<IUser | null>;
  getUserByEmail(email: string): Promise<IUser | null>;
  getUserByResetToken(token: string): Promise<IUser | null>;
  getUserByVerificationToken(token: string): Promise<IUser | null>;
  getUserByGoogleId(googleId: string): Promise<IUser | null>;
  getUserByGithubId(githubId: string): Promise<IUser | null>;
  listUsers(): Promise<IUser[]>;
  createUser(user: any): Promise<IUser>;
  updateUser(id: string, data: Partial<IUser>): Promise<IUser | null>;
  togglePublicResume(userId: string, resumeId: string, makePublic: boolean): Promise<IResume | null>;
  setPrimaryPublicResume(userId: string, resumeId: string | null): Promise<IUser | null>;
  getPublicResume(username: string): Promise<IResume | null>;

  // Resume operations
  getResume(id: string): Promise<IResume | null>;
  listResumes(userId: string): Promise<IResume[]>;
  createResume(resume: InsertResume): Promise<IResume>;
  updateResume(id: string, data: Partial<IResume>): Promise<IResume | null>;
  deleteResume(id: string): Promise<boolean>;
  duplicateResume(id: string, userId: string): Promise<IResume | null>;
  listAllPortfolios(): Promise<IResume[]>;
  listAllResumes(): Promise<IResume[]>;
  updateResumeStatus(id: string, status: string): Promise<IResume | null>;

  // Portfolio operations
  getPortfolio(userId: string): Promise<IPortfolio | null>;
  getPortfolioById(id: string): Promise<IPortfolio | null>;
  createOrUpdatePortfolio(portfolio: InsertPortfolio): Promise<IPortfolio>;

  // Template operations
  listTemplates(activeOnly?: boolean): Promise<ITemplate[]>;
  getTemplate(id: string): Promise<ITemplate | null>;
  createTemplate(template: InsertTemplate): Promise<ITemplate>;
  updateTemplate(id: string, data: Partial<ITemplate>): Promise<ITemplate | null>;
  toggleTemplate(id: string): Promise<ITemplate | null>;

  // Analytics operations
  trackEvent(event: InsertAnalytics): Promise<IAnalytics>;
  getAnalytics(userId?: string): Promise<IAnalytics[]>;

  // Contact operations
  createContact(contact: InsertContact): Promise<IContact>;
  listContacts(userId: string): Promise<IContact[]>;
  getContact(id: string): Promise<IContact | null>;
  updateContactStatus(id: string, status: string): Promise<IContact | null>;
  deleteContact(id: string): Promise<boolean>;
  countNewContacts(userId: string): Promise<number>;

  // Support operations
  createSupportMessage(message: InsertSupportMessage): Promise<ISupportMessage>;
  getSupportMessages(status?: string): Promise<ISupportMessage[]>;
}

export class MongoStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<IUser | null> {
    return await User.findById(id);
  }

  async getUserByUsername(username: string): Promise<IUser | null> {
    return await User.findOne({ username });
  }

  async getUserByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email });
  }

  async getUserByResetToken(token: string): Promise<IUser | null> {
    return await User.findOne({ resetToken: token });
  }

  async getUserByVerificationToken(token: string): Promise<IUser | null> {
    return await User.findOne({ verificationToken: token });
  }

  async getUserByGoogleId(googleId: string): Promise<IUser | null> {
    return await User.findOne({ googleId });
  }

  async getUserByGithubId(githubId: string): Promise<IUser | null> {
    return await User.findOne({ githubId });
  }

  async listUsers(): Promise<IUser[]> {
    return await User.find().sort({ createdAt: -1 }).select('-password');
  }

  async createUser(insertUser: any): Promise<IUser> {
    const user = new User(insertUser);
    return await user.save();
  }

  async updateUser(id: string, data: Partial<IUser>): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, data, { new: true });
  }

  // Toggle a resume's public status (Pro users can have multiple public resumes)
  async togglePublicResume(userId: string, resumeId: string, makePublic: boolean): Promise<IResume | null> {
    // Validate that the resume belongs to the user
    const resume = await this.getResume(resumeId);
    if (!resume || resume.userId.toString() !== userId) {
      throw new Error("Resume not found or doesn't belong to user");
    }

    // Update the resume's isPublic flag
    return await this.updateResume(resumeId, { isPublic: makePublic });
  }

  // Set one resume as the primary public portfolio (shown at /p/username)
  async setPrimaryPublicResume(userId: string, resumeId: string | null): Promise<IUser | null> {
    if (resumeId) {
      const resume = await this.getResume(resumeId);
      if (!resume || resume.userId.toString() !== userId) {
        throw new Error("Resume not found or doesn't belong to user");
      }
      // Also ensure the resume is marked as public
      await this.updateResume(resumeId, { isPublic: true });
    }

    return await User.findByIdAndUpdate(
      userId,
      { publicResumeId: resumeId },
      { new: true }
    );
  }

  async getPublicResume(username: string): Promise<IResume | null> {
    console.log("[DEBUG] getPublicResume called for username:", username);
    const user = await this.getUserByUsername(username);
    console.log("[DEBUG] User found:", user ? { id: user.id, username: user.username, publicResumeId: user.publicResumeId } : null);

    if (!user || !user.publicResumeId) {
      console.log("[DEBUG] No user or no publicResumeId set");
      return null;
    }

    const resume = await this.getResume(user.publicResumeId.toString());
    console.log("[DEBUG] Resume found:", resume ? { id: resume.id, isPublic: resume.isPublic, title: resume.title } : null);

    // Only return if the resume is marked as public
    if (resume && resume.isPublic) {
      return resume;
    }
    console.log("[DEBUG] Resume not public or not found");
    return null;
  }

  // Resume operations
  async getResume(id: string): Promise<IResume | null> {
    return await Resume.findById(id);
  }

  async listResumes(userId: string): Promise<IResume[]> {
    console.log("[STORAGE] listResumes called with userId:", userId, "type:", typeof userId);
    const resumes = await Resume.find({ userId }).sort({ updatedAt: -1 });
    console.log("[STORAGE] Found resumes:", resumes.map(r => ({ id: r.id, userId: r.userId?.toString(), title: r.title })));
    return resumes;
  }

  async createResume(resume: InsertResume): Promise<IResume> {
    const newResume = new Resume(resume);
    return await newResume.save();
  }

  async updateResume(id: string, data: Partial<IResume>): Promise<IResume | null> {
    return await Resume.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteResume(id: string): Promise<boolean> {
    const result = await Resume.findByIdAndDelete(id);
    return result !== null;
  }

  async duplicateResume(id: string, userId: string): Promise<IResume | null> {
    const original = await this.getResume(id);
    if (!original || original.userId.toString() !== userId) return null;

    const duplicateData = {
      userId: userId, // Use the string userId directly
      title: `${original.title} (Copy)`,
      data: original.data,
      template: original.template,
      color: original.color,
      isPublic: original.isPublic,
      completion: original.completion,
    };

    return await this.createResume(duplicateData as any); // Type cast to bypass strict checking
  }

  async listAllPortfolios(): Promise<IResume[]> {
    return await Resume.find({ isPublic: true }).sort({ updatedAt: -1 });
  }

  async listAllResumes(): Promise<IResume[]> {
    return await Resume.find().sort({ updatedAt: -1 });
  }

  async updateResumeStatus(id: string, status: string): Promise<IResume | null> {
    return await Resume.findByIdAndUpdate(id, { moderationStatus: status }, { new: true });
  }

  // Portfolio operations
  async getPortfolio(userId: string): Promise<IPortfolio | null> {
    return await Portfolio.findOne({ userId });
  }

  async getPortfolioById(id: string): Promise<IPortfolio | null> {
    return await Portfolio.findById(id);
  }

  async createOrUpdatePortfolio(portfolio: InsertPortfolio): Promise<IPortfolio> {
    const existing = await this.getPortfolio(portfolio.userId);

    if (existing) {
      return await Portfolio.findByIdAndUpdate(existing._id, portfolio, { new: true }) as IPortfolio;
    } else {
      const newPortfolio = new Portfolio(portfolio);
      return await newPortfolio.save();
    }
  }

  // Template operations
  async listTemplates(activeOnly = false): Promise<ITemplate[]> {
    const query = activeOnly ? { isActive: true } : {};
    return await Template.find(query).sort({ createdAt: -1 });
  }

  async getTemplate(id: string): Promise<ITemplate | null> {
    return await Template.findById(id);
  }

  async createTemplate(template: InsertTemplate): Promise<ITemplate> {
    const newTemplate = new Template(template);
    return await newTemplate.save();
  }

  async updateTemplate(id: string, data: Partial<ITemplate>): Promise<ITemplate | null> {
    return await Template.findByIdAndUpdate(id, data, { new: true });
  }

  async toggleTemplate(id: string): Promise<ITemplate | null> {
    const template = await this.getTemplate(id);
    if (!template) return null;

    return await this.updateTemplate(id, { isActive: !template.isActive });
  }

  // Analytics operations
  async trackEvent(event: InsertAnalytics): Promise<IAnalytics> {
    const mongoose = (await import('mongoose')).default;
    const data = { ...event };

    // Ensure userId is a proper ObjectId if provided as a string
    if (data.userId && typeof data.userId === 'string' && mongoose.Types.ObjectId.isValid(data.userId)) {
      data.userId = new mongoose.Types.ObjectId(data.userId) as any;
    }

    const analyticsEvent = new Analytics(data);
    return await analyticsEvent.save();
  }

  async getAnalytics(filterUserId?: string): Promise<IAnalytics[]> {
    const query = filterUserId ? { userId: filterUserId } : {};

    // Fetch logs
    const results = await Analytics.find(query)
      .sort({ timestamp: -1 })
      .limit(100);

    // Get all unique user IDs and convert to ObjectId for the query
    const mongoose = (await import('mongoose')).default;
    const validUserIds = results
      .filter(l => l.userId && mongoose.Types.ObjectId.isValid(l.userId.toString()))
      .map(l => new mongoose.Types.ObjectId(l.userId!.toString()));

    const users = await User.find({ _id: { $in: validUserIds } }).select('email username');
    const userMap = new Map(users.map(u => [u._id.toString(), u]));

    console.log(`[STORAGE] Activity Stream: Found ${results.length} logs. ${validUserIds.length} unique users. ${users.length} found in DB.`);

    const populatedResults = results.map(log => {
      const logObj = log.toObject();
      const uId = logObj.userId?.toString();

      if (uId && userMap.has(uId)) {
        const user = userMap.get(uId)!;
        (logObj as any).userId = {
          _id: user._id,
          email: user.email,
          username: user.username
        };
      } else if (logObj.userId) {
        console.warn(`[STORAGE] Could not find user with ID ${uId} in database for activity log ${log._id}`);
      }
      return logObj;
    });

    return populatedResults as any;
  }

  // Contact operations
  async createContact(contact: InsertContact): Promise<IContact> {
    const newContact = new Contact(contact);
    return await newContact.save();
  }

  async listContacts(userId: string): Promise<IContact[]> {
    // Try to match userId as both string and ObjectId
    const mongoose = (await import('mongoose')).default;
    try {
      const objectId = new mongoose.Types.ObjectId(userId);
      return await Contact.find({ userId: objectId }).sort({ createdAt: -1 });
    } catch (e) {
      // If conversion fails, try string query
      return await Contact.find({ userId }).sort({ createdAt: -1 });
    }
  }

  async getContact(id: string): Promise<IContact | null> {
    return await Contact.findById(id);
  }

  async updateContactStatus(id: string, status: string): Promise<IContact | null> {
    return await Contact.findByIdAndUpdate(id, { status }, { new: true });
  }

  async deleteContact(id: string): Promise<boolean> {
    const result = await Contact.findByIdAndDelete(id);
    return !!result;
  }

  async countNewContacts(userId: string): Promise<number> {
    // Try to match userId as ObjectId
    const mongoose = (await import('mongoose')).default;
    try {
      const objectId = new mongoose.Types.ObjectId(userId);
      return await Contact.countDocuments({ userId: objectId, status: 'new' });
    } catch (e) {
      return await Contact.countDocuments({ userId, status: 'new' });
    }
  }

  // Support operations
  async createSupportMessage(message: InsertSupportMessage): Promise<ISupportMessage> {
    const newSupportMessage = new SupportMessage(message);
    return await newSupportMessage.save();
  }

  async getSupportMessages(status?: string): Promise<ISupportMessage[]> {
    const query = status ? { status } : {};
    const results = await SupportMessage.find(query).sort({ createdAt: -1 });

    // Get all unique user IDs and convert to ObjectId for the query
    const mongoose = (await import('mongoose')).default;
    const validUserIds = Array.from(new Set(
      results
        .filter(m => m.userId && mongoose.Types.ObjectId.isValid(m.userId.toString()))
        .map(m => m.userId!.toString())
    )).map(id => new mongoose.Types.ObjectId(id));

    const users = await User.find({ _id: { $in: validUserIds } }).select('email username');
    const userMap = new Map(users.map(u => [u._id.toString(), u]));

    const populatedResults = results.map(msg => {
      const msgObj = msg.toObject();
      const uId = msgObj.userId?.toString();

      if (uId && userMap.has(uId)) {
        const user = userMap.get(uId)!;
        (msgObj as any).userId = {
          _id: user._id,
          email: user.email,
          username: user.username
        };
      }
      return msgObj;
    });

    return populatedResults as any;
  }
}

export const storage = new MongoStorage();
