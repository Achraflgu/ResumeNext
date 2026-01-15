// CV Data Types
export interface PersonalInfo {
  fullName: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin?: string;
  github?: string;
  photo?: string; // Base64 encoded image
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  link: string;
  technologies: string[];
}

export interface Language {
  id: string;
  name: string;
  proficiency: "Native" | "Fluent" | "Intermediate" | "Basic";
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  description?: string;
  thumbnail?: string;
  link?: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
  languages: Language[];
  gallery?: GalleryItem[];
}

export const INITIAL_DATA: CVData = {
  personalInfo: {
    fullName: "John Doe",
    role: "Software Engineer",
    email: "john.doe@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "johndoe.com",
  },
  summary: "Experienced software engineer with expertise in full-stack development...",
  experience: [
    {
      id: "1",
      company: "Tech Corp",
      role: "Senior Developer",
      startDate: "2020-01",
      endDate: "Present",
      current: true,
      description: "Led development of key features...",
    },
  ],
  education: [
    {
      id: "1",
      school: "University of Technology",
      degree: "Bachelor's Degree",
      field: "Computer Science",
      startDate: "2015-09",
      endDate: "2019-05",
      current: false,
      description: "",
    },
  ],
  skills: ["JavaScript", "React", "Node.js", "Python", "SQL"],
  projects: [
    {
      id: "1",
      name: "E-commerce Platform",
      description: "Built a scalable e-commerce solution...",
      link: "github.com/johndoe/ecommerce",
      technologies: ["React", "Node.js", "MongoDB"],
    },
  ],
  languages: [
    { id: "1", name: "English", proficiency: "Native" },
    { id: "2", name: "Spanish", proficiency: "Intermediate" },
  ],
};

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ResumeData {
  id: string;
  userId: string;
  title: string;
  data: CVData;
  template: string;
  color: string;
  isPublic: boolean;
  completion: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioData {
  id: string;
  userId: string;
  data: {
    about: string;
    socialLinks: {
      github?: string;
      linkedin?: string;
      twitter?: string;
      website?: string;
    };
    projects: Project[];
    contact: {
      email: string;
      phone?: string;
    };
  };
  theme: string;
  primaryColor: string;
  secondaryColor: string;
  isPublic: boolean;
}

export interface TemplateData {
  id: string;
  name: string;
  displayName: string;
  category: string;
  description: string;
  previewImage?: string;
  isActive: boolean;
}

export interface UserData {
  id: string;
  username: string;
  email: string;
  name?: string;
  role: string;
  plan?: string;
  publicResumeId?: string;
  createdAt: string;
  updatedAt?: string;
}
