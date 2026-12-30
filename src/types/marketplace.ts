
export type MarketplaceCategory =
    | 'Equipment'
    | 'Materials & Supplies'
    | 'Skilled Workforce'
    | 'General Workforce'
    | 'Contractors & Services'
    | 'Property & Land'
    // Legacy categories retained for existing components and mock data
    | 'Equipment Rentals'
    | 'Material Supply'
    | 'Skilled Worker'
    | 'Semi-Skilled Worker'
    | 'Contractor'
    | 'Property Sales/Rentals';

export type MarketplaceTransactionType =
    | 'Sale'
    | 'Rent'
    | 'Lease'
    | 'Hire'
    | 'Supply'
    | 'Service';

export type PropertyType =
    | 'House'
    | 'Apartment'
    | 'Maisonette'
    | 'Bungalow'
    | 'Office'
    | 'Shop'
    | 'Warehouse'
    | 'Industrial Property'
    | 'Residential Land'
    | 'Commercial Land'
    | 'Agricultural Land'
    | 'Mixed-Use Property'
    | 'Other';

export interface PropertyDetails {
    propertyType: PropertyType;
    transactionType: MarketplaceTransactionType;
    bedrooms?: number;
    bathrooms?: number;
    toilets?: number;
    landSize?: number;
    landSizeUnit?: 'Acres' | 'Hectares' | 'Square Metres';
    floorArea?: number;
    floorAreaUnit?: 'Square Metres' | 'Square Feet';
    furnishing?: 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
    parkingSpaces?: number;
    titleDeedAvailable?: boolean;
    ownershipType?: string;
    agentName?: string;
    agentPhone?: string;
    viewingAvailable?: boolean;
}

export interface MarketplaceListing {
    id: string;
    title: string;
    category: MarketplaceCategory | string;

    provider: string;
    verified: boolean;

    rating: number;
    reviewsCount: number;

    location: string;
    county?: string;
    town?: string;
    priceRate: string;
    currency?: string;
    priceAmount?: number;
    priceUnit?: string;

    transactionType?: MarketplaceTransactionType;
    propertyDetails?: PropertyDetails;

    availability: string;
    description: string;

    contactEmail: string;
    contactPhone: string;

    // Social and direct contact links
    instagramUrl?: string;
    tiktokUrl?: string;
    facebookUrl?: string;
    whatsappNumber?: string;

    specs: Record<string, string>;
    image: string;
    images?: string[];

    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;

    // Ownership — the authenticated seller and the company
    // the listing is published under. The database must still
    // verify the seller is authorized to publish for this company.
    sellerId?: string;
    companyId?: string;
}
