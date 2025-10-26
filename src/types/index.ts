export interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  type?: 'commercial' | 'residential' | 'industrial' | 'multi-family' | 'retail' | 'office';
  status: 'active' | 'under_contract' | 'sold' | 'off_market' | 'new_listing' | 'verified' | 'under_offer';
  beds?: number;
  baths?: number;
  sqft?: number;
  units?: number;
  yearBuilt?: number;
  description?: string;
  features?: string[];
  images?: string[];
  image: string;
  agent?: Agent;
  rating: number;
  verified?: boolean;
}

export interface PropertiesData {
  properties: Property[];
  totalProperties: number;
  filters: {
    priceRange: {
      min: number;
      max: number;
    };
    propertyTypes: string[];
    bedsOptions: string[];
    bathsOptions: string[];
  };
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
