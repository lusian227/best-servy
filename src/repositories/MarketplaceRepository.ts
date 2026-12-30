
import { supabase } from '../lib/supabase';
import { MarketplaceListing } from '../types';

interface MarketplaceDatabaseRow {
    id: string;
    title: string;
    category: string;
    provider: string;
    verified: boolean;
    rating: number;
    reviews_count: number;
    location: string;
    county: string | null;
    town: string | null;
    price_rate: string;
    currency: string;
    price_amount: number | null;
    price_unit: string | null;
    transaction_type: string | null;
    property_details: Record<string, unknown>;
    availability: string;
    description: string;
    contact_email: string;
    contact_phone: string;
    instagram_url: string | null;
    tiktok_url: string | null;
    facebook_url: string | null;
    whatsapp_number: string | null;
    specs: Record<string, string> | null;
    image_url: string | null;
    images: string[];
    is_active: boolean;
    created_at: string;
    updated_at: string;
    seller_id: string | null;
    company_id: string | null;
}

function mapListing(row: MarketplaceDatabaseRow): MarketplaceListing {
    return {
        id: row.id,
        title: row.title,
        category: row.category,
        provider: row.provider,
        verified: row.verified,
        rating: Number(row.rating),
        reviewsCount: row.reviews_count,
        location: row.location,
        county: row.county ?? undefined,
        town: row.town ?? undefined,
        priceRate: row.price_rate,
        currency: row.currency,
        priceAmount: row.price_amount ?? undefined,
        priceUnit: row.price_unit ?? undefined,
        transactionType: row.transaction_type as MarketplaceListing['transactionType'],
        propertyDetails: row.property_details as unknown as MarketplaceListing['propertyDetails'],
        availability: row.availability,
        description: row.description,
        contactEmail: row.contact_email,
        contactPhone: row.contact_phone,
        instagramUrl: row.instagram_url ?? undefined,
        tiktokUrl: row.tiktok_url ?? undefined,
        facebookUrl: row.facebook_url ?? undefined,
        whatsappNumber: row.whatsapp_number ?? undefined,
        specs: row.specs ?? {},
        image: row.image_url ?? row.images?.[0] ?? '',
        images: row.images ?? [],
        isActive: row.is_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        sellerId: row.seller_id ?? undefined,
        companyId: row.company_id ?? undefined,
    };
}

export async function getMarketplaceListings(): Promise<MarketplaceListing[]> {
    const { data, error } = await supabase
        .from('marketplace_listings')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        throw new Error(`Failed to load marketplace listings: ${error.message}`);
    }

    return (data ?? []).map((row) =>
        mapListing(row as unknown as MarketplaceDatabaseRow)
    );
}

export async function createMarketplaceListing(
    listing: MarketplaceListing
): Promise<MarketplaceListing> {
    const { data, error } = await supabase
        .from('marketplace_listings')
        .insert({
            title: listing.title,
            category: listing.category,
            provider: listing.provider,
            location: listing.location,
            county: listing.county ?? null,
            town: listing.town ?? null,
            price_rate: listing.priceRate,
            currency: listing.currency ?? 'KES',
            price_amount: listing.priceAmount ?? null,
            price_unit: listing.priceUnit ?? null,
            transaction_type: listing.transactionType ?? null,
            property_details: listing.propertyDetails ?? {},
            availability: listing.availability,
            description: listing.description,
            contact_email: listing.contactEmail,
            contact_phone: listing.contactPhone,
            instagram_url: listing.instagramUrl ?? null,
            tiktok_url: listing.tiktokUrl ?? null,
            facebook_url: listing.facebookUrl ?? null,
            whatsapp_number: listing.whatsappNumber ?? null,
            specs: listing.specs ?? {},
            image_url: listing.images?.[0] ?? listing.image ?? null,
            images: listing.images ?? (listing.image ? [listing.image] : []),
            is_active: listing.isActive ?? true,
            seller_id: listing.sellerId ?? null,
            company_id: listing.companyId ?? null,
        })
        .select('*')
        .single();

    if (error) {
        throw new Error(`Failed to create marketplace listing: ${error.message}`);
    }

    return mapListing(data as unknown as MarketplaceDatabaseRow);
}
