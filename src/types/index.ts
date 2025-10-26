export interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  type: 'Commercial' | 'Residential' | 'Industrial' | 'Multi-Family' | 'Retail' | 'Office';
  status: 'Active' | 'Under Contract' | 'Sold' | 'Off-Market';
  beds?: number;
  baths?: number;
  sqft: number;
  units?: number;
  yearBuilt?: number;
  description: string;
  features: string[];
  images: string[];
  agent: Agent;
  rating?: number;
  verified?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  avatar: string;
  bio: string;
  specialties: string[];
  rating: number;
  reviewCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'agent' | 'buyer' | 'admin';
  avatar: string;
}

export interface FilterOptions {
  priceRange: [number, number];
  propertyType: string[];
  beds: number | null;
  baths: number | null;
  status: string[];
  location: string;
}
