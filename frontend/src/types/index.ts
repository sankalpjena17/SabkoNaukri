export enum Role {
  CANDIDATE = "CANDIDATE",
  RECRUITER = "RECRUITER",
  ADMIN = "ADMIN",
}

export type JobType = "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "CONTRACT";

export type ApplicationStatus = "PENDING" | "SHORTLISTED" | "REJECTED" | "ACCEPTED";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  phoneNumber?: string | null;
  bio?: string | null;
  location?: string | null;
  resumeUrl?: string | null;
  profileCompletion?: number | null;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateSummary {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  bio?: string | null;
  location?: string | null;
  resumeUrl?: string | null;
  profileCompletion?: number | null;
}

export interface Company {
  id: number;
  name: string;
  description?: string | null;
  industry?: string | null;
  location?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  size?: string | null;
}

export interface Job {
  id: number;
  title: string;
  description?: string | null;
  company?: Company | null;
  location?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  experienceMin?: number | null;
  experienceMax?: number | null;
  jobType?: JobType | null;
  status?: string | null;
  postedDate?: string | null;
  deadline?: string | null;
  requiredSkills?: string | null;
}

export interface Application {
  id: number;
  job: Job;
  status: ApplicationStatus;
  appliedDate: string;
  updatedAt?: string | null;
  coverLetter?: string | null;
  resumeUrl?: string | null;
  candidate?: CandidateSummary | null;
}

export interface ChatMessage {
  id: number;
  senderId?: number | null;
  senderName?: string | null;
  senderRole?: string | null;
  message: string;
  createdAt: string;
  mine: boolean;
}

export interface ChatThread {
  applicationId: number;
  jobId?: number | null;
  jobTitle?: string | null;
  companyName?: string | null;
  candidateId?: number | null;
  candidateName?: string | null;
  recruiterId?: number | null;
  recruiterName?: string | null;
  messages: ChatMessage[];
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
}

export type NotificationType = "APPLICATION_SUBMITTED" | "APPLICATION_STATUS_UPDATED" | "CHAT_MESSAGE";

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actorId?: number | null;
  actorName?: string | null;
  applicationId?: number | null;
  jobId?: number | null;
  jobTitle?: string | null;
}
