export interface CVData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    role: string;
  };
  summary: string;
  experience: {
    id: string;
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }[];
  education: {
    id: string;
    school: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }[];
  skills: string[];
  projects: {
    id: string;
    name: string;
    description: string;
    link: string;
    technologies: string[];
  }[];
  languages: {
    language: string;
    proficiency: "Native" | "Fluent" | "Intermediate" | "Basic";
  }[];
}

export const INITIAL_DATA: CVData = {
  personalInfo: {
    fullName: "Alex Morgan",
    role: "Senior Product Designer",
    email: "alex.morgan@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "alexmorgan.design",
    linkedin: "linkedin.com/in/alexmorgan",
  },
  summary: "Creative and detail-oriented Product Designer with over 6 years of experience in building user-centric digital products. Proven track record of improving user engagement and streamlining workflows. Adept at collaborating with cross-functional teams to deliver high-quality solutions on time.",
  experience: [
    {
      id: "1",
      company: "TechFlow Inc.",
      role: "Senior UX Designer",
      startDate: "2021-03",
      endDate: "Present",
      current: true,
      description: "Led the redesign of the core platform, resulting in a 25% increase in user retention. Mentored junior designers and established a comprehensive design system.",
    },
    {
      id: "2",
      company: "Creative Studio",
      role: "UI Designer",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description: "Collaborated with clients to create visually stunning websites and mobile apps. Managed multiple projects simultaneously while maintaining high quality standards.",
    },
  ],
  education: [
    {
      id: "1",
      school: "California College of the Arts",
      degree: "Bachelor of Fine Arts",
      field: "Interaction Design",
      startDate: "2014-09",
      endDate: "2018-05",
      current: false,
      description: "Graduated with Honors. Capstone project focused on accessible design for elderly users.",
    },
  ],
  skills: ["Figma", "Adobe Creative Suite", "Prototyping", "User Research", "HTML/CSS", "Agile Methodology", "Design Systems"],
  projects: [
    {
      id: "1",
      name: "E-commerce Mobile App",
      description: "Designed the end-to-end experience for a new fashion retail app. Conducted user testing and iterated based on feedback.",
      link: "behance.net/alexmorgan/fashion-app",
      technologies: ["Figma", "Principle"],
    },
  ],
  languages: [
    { language: "English", proficiency: "Native" },
    { language: "Spanish", proficiency: "Intermediate" },
  ],
};
