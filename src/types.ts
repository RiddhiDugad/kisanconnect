export interface Post {
  id: string;
  author: string;
  avatar: string;
  role: string;
  location: string;
  time: string;
  content: string;
  likes: number;
  comments: number;
  tags: string[];
  hasLiked?: boolean;
}

export interface B2BProfile {
  id: string;
  name: string;
  category: "wholesaler" | "cold_storage" | "exporter" | "retailer";
  location: string;
  distance: string;
  cropsNeeded: string[];
  contactPerson: string;
  phone: string;
  email: string;
  rating: number;
  description: string;
}

export interface MatchResult {
  matchedId: string;
  reason: string;
}

export interface FarmerProfile {
  name: string;
  cropType: string;
  location: string;
  bio: string;
  yieldSize: string;
  experience: string;
  avatar: string;
}
