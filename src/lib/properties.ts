import { PropertiesData } from '@/types'

// Nota: En Next.js 13+, la importación directa de JSON puede causar problemas en el cliente
// Usaremos una función que simula la carga de datos
const propertiesData: PropertiesData = {
  "properties": [
    {
      "id": "1",
      "title": "123 Market Street",
      "address": "123 Market Street",
      "city": "San Francisco",
      "state": "CA",
      "zipCode": "94103",
      "price": 1250000,
      "beds": 3,
      "baths": 2,
      "sqft": 5280,
      "rating": 4.8,
      "status": "new_listing",
      "type": "commercial",
      "agent": {
        "id": "a1",
        "name": "Alexandria Thompson",
        "title": "Senior Commercial Real Estate Broker",
        "company": "Apex Realty",
        "email": "alexandria@apexrealty.com",
        "phone": "(305) 555-0123",
        "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
        "bio": "Especializada en propiedades comerciales e industriales de alto valor en el área tri-estatal.",
        "specialties": ["Commercial", "Luxury Residential", "Industrial Properties"],
        "rating": 4.8,
        "reviewCount": 124
      },
      "description": "Discover an exceptional investment opportunity in the heart of San Francisco's bustling financial district. This prime commercial space at 123 Market Street offers over 5,000 sq. ft. of versatile office and retail potential. Featuring modern amenities, high foot traffic, and unparalleled access to public transportation, this property is ideal for a flagship store, corporate headquarters, or a high-end professional services firm. The interior boasts an open floor plan, high ceilings, and large windows that flood the space with natural light, creating an inviting and productive environment.",
      "features": ["Central HVAC", "On-site Parking", "Elevator Access", "24/7 Security", "Fiber Optic Internet", "Conference Rooms", "Full Kitchenette", "Private Balcony", "High-Visibility Frontage"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuB8Xh9HKw8jWCLuOUw1RaRdUyG3EUShH3rw1pUCyO2DY75WmtEx4bcHrRxORr1Zi9fW63Acu-SC7OjlVa6v7mbFmwOr-T2Gm97xZMdHqz5M1Fbkwx7Yzpi6WCnvTLvkETURTm45_UZt6KnjkiMCLpptDR18gxxG5qA2ARXkzfeeOYLzCwRjF75VI6fcE52nVASW5cOiJ9Mw7wb28_BcMyj0UgQPf-2vtk1wgG4q9h-r4wDuI7rTLSl5jywKZFMBQUm_oZ6KZcKj48c",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuB8Xh9HKw8jWCLuOUw1RaRdUyG3EUShH3rw1pUCyO2DY75WmtEx4bcHrRxORr1Zi9fW63Acu-SC7OjlVa6v7mbFmwOr-T2Gm97xZMdHqz5M1Fbkwx7Yzpi6WCnvTLvkETURTm45_UZt6KnjkiMCLpptDR18gxxG5qA2ARXkzfeeOYLzCwRjF75VI6fcE52nVASW5cOiJ9Mw7wb28_BcMyj0UgQPf-2vtk1wgG4q9h-r4wDuI7rTLSl5jywKZFMBQUm_oZ6KZcKj48c",
        "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=300&fit=crop",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400&h=300&fit=crop",
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&h=300&fit=crop",
        "https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=400&h=300&fit=crop"
      ]
    },
    {
      "id": "2",
      "title": "456 Oak Avenue",
      "address": "456 Oak Avenue",
      "city": "Palo Alto",
      "state": "CA",
      "zipCode": "94301",
      "price": 2800000,
      "beds": 5,
      "baths": 4,
      "sqft": 3500,
      "rating": 4.9,
      "status": "verified",
      "type": "residential",
      "agent": {
        "id": "a2",
        "name": "Michael Brown",
        "title": "Commercial Property Specialist",
        "company": "Urban Realty Group",
        "email": "mbrown@urbanrealty.com",
        "phone": "(212) 555-0456",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        "bio": "Experto en bienes raíces comerciales con más de 15 años de experiencia.",
        "specialties": ["Commercial", "Office", "Retail"],
        "rating": 4.9,
        "reviewCount": 89
      },
      "description": "Elegant residential property in prestigious Palo Alto neighborhood. This stunning 5-bedroom home features premium finishes, spacious living areas, and a beautifully landscaped garden. Perfect for families seeking luxury and comfort in Silicon Valley's most desirable community.",
      "features": ["Pool", "Gym", "Security", "Ocean View", "Prime Location", "Modern Design"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCb_P53TRcSqYj0TKmf00DkVSLO_zGeGp4DOu2wk_6aGiJkikJAhVJ1O5yQ0_XZjP1O8R6-vA25wKd10iZNB5iQPojWoPY_LDIs9APJhpvKjO7pRfdjPsoyh8uZ4aL2mB6iUyZcV_ZvFvYWGHaAScGXd3z6PTMmOh37JuIL1FOKmMazJ4tFkWaiPpBsv3nTr6I7nlWToqQxdnOBIzna48CoTZQXVOX3M2Zw0g0Nm6voaLLwLF_QHS8DchxwcLfMxA7OZDb5rJOKNYw",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCb_P53TRcSqYj0TKmf00DkVSLO_zGeGp4DOu2wk_6aGiJkikJAhVJ1O5yQ0_XZjP1O8R6-vA25wKd10iZNB5iQPojWoPY_LDIs9APJhpvKjO7pRfdjPsoyh8uZ4aL2mB6iUyZcV_ZvFvYWGHaAScGXd3z6PTMmOh37JuIL1FOKmMazJ4tFkWaiPpBsv3nTr6I7nlWToqQxdnOBIzna48CoTZQXVOX3M2Zw0g0Nm6voaLLwLF_QHS8DchxwcLfMxA7OZDb5rJOKNYw",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&h=300&fit=crop"
      ]
    },
    {
      "id": "3",
      "title": "789 Ocean Boulevard",
      "address": "789 Ocean Boulevard",
      "city": "Miami",
      "state": "FL",
      "zipCode": "33139",
      "price": 4500000,
      "beds": 6,
      "baths": 7,
      "sqft": 6200,
      "rating": 4.7,
      "status": "under_offer",
      "type": "residential",
      "agent": {
        "id": "a3",
        "name": "Sarah Green",
        "title": "Industrial Property Expert",
        "company": "Commercial Partners",
        "email": "sgreen@commercialpartners.com",
        "phone": "(713) 555-0789",
        "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
        "bio": "Especializada en propiedades industriales y de almacén a gran escala.",
        "specialties": ["Industrial", "Warehouse", "Distribution"],
        "rating": 4.7,
        "reviewCount": 67
      },
      "description": "Luxurious oceanfront property in exclusive Miami Beach. This architectural masterpiece features panoramic ocean views, private beach access, and resort-style amenities. Perfect for discerning buyers seeking the ultimate South Florida lifestyle.",
      "features": ["Pool", "Gym", "Security", "Ocean View", "Prime Location", "High Traffic", "Modern Design"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuB8JAi7zLZijVGs3oyv9k8PvA5AsUHFyjwQkFU1_t3fYokfAwkV6p0_c9mN-D4X6MQT5B3c5StBPOdbW5kFG8gv_avknJIN-4ord8sGs8amhnvgyjRCsKYPpYJDK2UG1Cen6NQ-KKlZtg59YPlxrD9jJRGB1rr648J87BgQjqF3dWWT0xkIA2C7bobAg9Trhn8lPCgvY7SMLO_tzvX3xGU5rvqGq-0_kvPQHoi8KYsXsQFqiY0Aks6WZNbVveN826HcqG_DdXj-A_I",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuB8JAi7zLZijVGs3oyv9k8PvA5AsUHFyjwQkFU1_t3fYokfAwkV6p0_c9mN-D4X6MQT5B3c5StBPOdbW5kFG8gv_avknJIN-4ord8sGs8amhnvgyjRCsKYPpYJDK2UG1Cen6NQ-KKlZtg59YPlxrD9jJRGB1rr648J87BgQjqF3dWWT0xkIA2C7bobAg9Trhn8lPCgvY7SMLO_tzvX3xGU5rvqGq-0_kvPQHoi8KYsXsQFqiY0Aks6WZNbVveN826HcqG_DdXj-A_I",
        "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=400&h=300&fit=crop"
      ]
    },
    {
      "id": "4",
      "title": "101 Skyline Drive",
      "address": "101 Skyline Drive",
      "city": "Austin",
      "state": "TX",
      "zipCode": "78746",
      "price": 3100000,
      "beds": 4,
      "baths": 5,
      "sqft": 4200,
      "rating": 4.9,
      "status": "active",
      "type": "residential",
      "agent": {
        "id": "a1",
        "name": "Alexandria Thompson",
        "title": "Senior Commercial Real Estate Broker",
        "company": "Apex Realty",
        "email": "alexandria@apexrealty.com",
        "phone": "(305) 555-0123",
        "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
        "bio": "Especializada en propiedades comerciales e industriales de alto valor en el área tri-estatal.",
        "specialties": ["Commercial", "Luxury Residential", "Industrial Properties"],
        "rating": 4.8,
        "reviewCount": 124
      },
      "description": "Contemporary masterpiece in Austin's prestigious hills. This architectural gem offers breathtaking city views, premium finishes, and an open-concept design perfect for modern living. Features include a gourmet kitchen, spa-like bathrooms, and seamless indoor-outdoor living spaces.",
      "features": ["Pool", "Gym", "Security", "Prime Location", "Modern Design", "High Ceilings", "Loading Docks"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDD8nTKcCPIZdcflkZpJG_idF2PE6EwYNzAelFJqjXbiKICpy6Dswarrydln-LrVkgWZVzoJww-aIgbKuBtfGCWmxUJDZ2wY9XuYgkamAopXedkyMEg9nbp7PJdu8gqs3f6XyYCZtGTrPMZqqlAL2FyBlxI09zrgEFtza_ZIkxUGAzEhjbji63dmAKsxPlvsdxfTHDg0ics-ZusavWkm2SRAQdhxBB5Hr5jBibsRws9AkVidN-_E_tUw50sZ80ikFMn8EVmcYDZraY",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDD8nTKcCPIZdcflkZpJG_idF2PE6EwYNzAelFJqjXbiKICpy6Dswarrydln-LrVkgWZVzoJww-aIgbKuBtfGCWmxUJDZ2wY9XuYgkamAopXedkyMEg9nbp7PJdu8gqs3f6XyYCZtGTrPMZqqlAL2FyBlxI09zrgEFtza_ZIkxUGAzEhjbji63dmAKsxPlvsdxfTHDg0ics-ZusavWkm2SRAQdhxBB5Hr5jBibsRws9AkVidN-_E_tUw50sZ80ikFMn8EVmcYDZraY",
        "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=400&h=300&fit=crop"
      ]
    },
    {
      "id": "5",
      "title": "222 Commerce Plaza",
      "address": "222 Commerce Plaza",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "price": 8750000,
      "beds": 0,
      "baths": 0,
      "sqft": 15000,
      "rating": 4.6,
      "status": "verified",
      "type": "commercial",
      "agent": {
        "id": "a2",
        "name": "Michael Brown",
        "title": "Commercial Property Specialist",
        "company": "Urban Realty Group",
        "email": "mbrown@urbanrealty.com",
        "phone": "(212) 555-0456",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        "bio": "Experto en bienes raíces comerciales con más de 15 años de experiencia.",
        "specialties": ["Commercial", "Office", "Retail"],
        "rating": 4.9,
        "reviewCount": 89
      },
      "description": "Prime Manhattan commercial real estate opportunity. This versatile space in the heart of Midtown offers exceptional visibility and accessibility. Perfect for retail, office, or mixed-use development with high foot traffic and excellent transportation links.",
      "features": ["Prime Location", "High Traffic", "Modern Design", "Loading Docks", "High Ceilings", "Office Space", "Secure Parking"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuA5nG9baWkQQCghDd6FDOXRgNGHe0D3xFUmHIKObYkRhpph4HQuyOcqyRnTSLeuTjdvUtXlmK-IRyk0h0jNA1GwneNfdRNHY40larbmYD4NtHdjm61VCuZMBaR-jFJhAgPrwNrotxAG0Cd-VVqnJXOZU6m6ogtKbRLovruBWsynW1PA2ffabfYf320Z9381cd2a_VO7H_riJiOk71FeTTa38RtsqkvtH9HJA-5ewvrUXajNg0jTKBo9MX4sk0nIl4zy4LWpqTI1vsM",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuA5nG9baWkQQCghDd6FDOXRgNGHe0D3xFUmHIKObYkRhpph4HQuyOcqyRnTSLeuTjdvUtXlmK-IRyk0h0jNA1GwneNfdRNHY40larbmYD4NtHdjm61VCuZMBaR-jFJhAgPrwNrotxAG0Cd-VVqnJXOZU6m6ogtKbRLovruBWsynW1PA2ffabfYf320Z9381cd2a_VO7H_riJiOk71FeTTa38RtsqkvtH9HJA-5ewvrUXajNg0jTKBo9MX4sk0nIl4zy4LWpqTI1vsM"
      ]
    },
    {
      "id": "6",
      "title": "333 Pacific Coast Hwy",
      "address": "333 Pacific Coast Hwy",
      "city": "Malibu",
      "state": "CA",
      "zipCode": "90265",
      "price": 6200000,
      "beds": 5,
      "baths": 6,
      "sqft": 4800,
      "rating": 5.0,
      "status": "active",
      "type": "residential",
      "agent": {
        "id": "a3",
        "name": "Sarah Green",
        "title": "Industrial Property Expert",
        "company": "Commercial Partners",
        "email": "sgreen@commercialpartners.com",
        "phone": "(713) 555-0789",
        "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
        "bio": "Especializada en propiedades industriales y de almacén a gran escala.",
        "specialties": ["Industrial", "Warehouse", "Distribution"],
        "rating": 4.7,
        "reviewCount": 67
      },
      "description": "Spectacular Malibu oceanfront estate with panoramic Pacific views. This architectural masterpiece features luxury finishes, private beach access, and resort-style amenities. The perfect blend of sophistication and coastal living in one of California's most exclusive communities.",
      "features": ["Pool", "Gym", "Security", "Ocean View", "Prime Location", "Modern Design", "High Ceilings", "Private Balcony"],
      "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuD9GFHOAfbfIes7LWe5eOWvR82mKVpEcjxphuzQFzNr003-o8N7U8ubsam3voscWgWBiki35jgySYlxcUP7PYoZmNxSllbaOu54Td7eqo7UpZkntGLspDfYQUE5vZBh3By6_NrD6hFjZltjsVGHb8BK0srag8Y4gxihJ7gLdg8hW_vJrUj1bTHHH4QC_VHhA2FukaZbv0i-lt7RxVo4kLqOGtPPoaPNf6gr2XTDoXrnPivNIQ07yrkvPeLLWzF0oRJSVTeTMImgQ_0",
      "images": [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuD9GFHOAfbfIes7LWe5eOWvR82mKVpEcjxphuzQFzNr003-o8N7U8ubsam3voscWgWBiki35jgySYlxcUP7PYoZmNxSllbaOu54Td7eqo7UpZkntGLspDfYQUE5vZBh3By6_NrD6hFjZltjsVGHb8BK0srag8Y4gxihJ7gLdg8hW_vJrUj1bTHHH4QC_VHhA2FukaZbv0i-lt7RxVo4kLqOGtPPoaPNf6gr2XTDoXrnPivNIQ07yrkvPeLLWzF0oRJSVTeTMImgQ_0",
        "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=400&h=300&fit=crop"
      ]
    }
  ],
  "totalProperties": 2412,
  "filters": {
    "priceRange": {
      "min": 500000,
      "max": 3000000
    },
    "propertyTypes": [
      "commercial",
      "residential", 
      "industrial",
      "multi-family",
      "retail",
      "office"
    ],
    "bedsOptions": [
      "Any",
      "1+",
      "2+",
      "3+",
      "4+"
    ],
    "bathsOptions": [
      "Any",
      "1+",
      "2+",
      "3+",
      "4+"
    ]
  }
}

export async function getPropertiesData(): Promise<PropertiesData> {
  // Simular una carga asíncrona para mantener consistencia con Next.js
  return new Promise((resolve) => {
    setTimeout(() => resolve(propertiesData), 0)
  })
}

export function getProperties() {
  return propertiesData.properties
}

export function getPropertyById(id: string) {
  return propertiesData.properties.find(property => property.id === id)
}

export function getTotalProperties() {
  return propertiesData.totalProperties
}

export function getFilters() {
  return propertiesData.filters
}

// Funciones para agentes
export function getAgentById(id: string) {
  // Buscar el agente en todas las propiedades
  for (const property of propertiesData.properties) {
    if (property.agent && property.agent.id === id) {
      return property.agent
    }
  }
  return null
}

export function getPropertiesByAgentId(agentId: string) {
  return propertiesData.properties.filter(property => 
    property.agent && property.agent.id === agentId
  )
}
