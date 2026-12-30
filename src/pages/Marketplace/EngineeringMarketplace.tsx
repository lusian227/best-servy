// src/pages/Marketplace/EngineeringMarketplace.tsx

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Filter,
  MapPin,
  Star,
  Mail,
  Phone,
  Briefcase,
  X,
  Plus,
  Package,
  HardHat,
  Building2,
  Tractor,
  Instagram,
  Facebook,
  MessageCircle,
  Music2,
  Info,
} from 'lucide-react';

import type {
  MarketplaceListing,
  MarketplaceCategory,
  MarketplaceTransactionType,
  PropertyType,
  PropertyDetails,
} from '../../types';

import {
  uploadMarketplaceImages,
  deleteMarketplaceImage,
} from '../../services/marketplaceImageService';

import { CreateRequestModal } from '../../modules/procurement/components/CreateRequestModal';

import type { ProcurementCategory } from '../../modules/procurement/domain';

interface EngineeringMarketplaceProps {
  listings?: MarketplaceListing[];
  onSaveListing?: (listing: MarketplaceListing) => Promise<void>;
  currentUserId: string;
  companies: import('../../types/company').Company[];
  activeCompanyId: string | null;
}

const CATEGORIES: MarketplaceCategory[] = [
  'Equipment',
  'Materials & Supplies',
  'Skilled Workforce',
  'General Workforce',
  'Contractors & Services',
  'Property & Land',
];

const COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet',
  'Embu', 'Garissa', 'Homa Bay', 'Isiolo', 'Kajiado',
  'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga',
  'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia',
  'Lamu', 'Machakos', 'Makueni', 'Mandera', 'Marsabit',
  'Meru', 'Migori', 'Mombasa', "Murang'a", 'Nairobi',
  'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua',
  'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River',
  'Tharaka-Nithi', 'Trans Nzoia', 'Turkana', 'Uasin Gishu',
  'Vihiga', 'Wajir', 'West Pokot',
];

const PROPERTY_TYPES: PropertyType[] = [
  'House',
  'Apartment',
  'Maisonette',
  'Bungalow',
  'Office',
  'Shop',
  'Warehouse',
  'Industrial Property',
  'Residential Land',
  'Commercial Land',
  'Agricultural Land',
  'Mixed-Use Property',
  'Other',
];

const TRANSACTION_TYPES: MarketplaceTransactionType[] = [
  'Sale',
  'Rent',
  'Lease',
  'Hire',
  'Supply',
  'Service',
];

const EMPTY_FORM = {
  title: '',
  category: 'Equipment' as MarketplaceCategory,
  provider: '',
  transactionType: 'Sale' as MarketplaceTransactionType,
  priceAmount: '',
  priceUnit: 'Item',
  county: 'Nairobi',
  town: '',
  description: '',
  availability: 'Available Now',
  contactEmail: '',
  contactPhone: '',

  // Social and direct contact details
  instagramUrl: '',
  tiktokUrl: '',
  facebookUrl: '',
  whatsappNumber: '',

  image: '',

  // EQUIPMENT
  equipmentType: '',
  make: '',
  model: '',
  condition: 'Good',
  capacity: '',
  equipmentSpecifications: '',

  // MATERIALS & SUPPLIES
  materialType: '',
  brand: '',
  materialGrade: '',
  quantity: '',
  quantityUnit: 'Tonnes',
  bulkPricing: '',
  deliveryAvailable: false,

  // SKILLED WORKFORCE
  profession: '',
  qualifications: '',
  experienceYears: '',
  certifications: '',
  specialisation: '',
  professionalRate: '',

  // GENERAL WORKFORCE
  workerType: '',
  numberOfWorkers: '',
  workerSkills: '',
  workerExperience: '',
  workerRateType: 'Daily',

  // CONTRACTORS & SERVICES
  serviceType: '',
  companyName: '',
  serviceSpecialisation: '',
  yearsInBusiness: '',
  projectPortfolio: '',

  // PROPERTY & LAND
  propertyType: 'House' as PropertyType,
  bedrooms: '',
  bathrooms: '',
  landSize: '',
  landSizeUnit: 'Acres' as 'Acres' | 'Hectares' | 'Square Metres',
  floorArea: '',
  floorAreaUnit: 'Square Metres' as 'Square Metres' | 'Square Feet',
  furnishing: 'Unfurnished' as
    | 'Furnished'
    | 'Semi-Furnished'
    | 'Unfurnished',
  parkingSpaces: '',
  titleDeedAvailable: false,
};

const buildSocialProfileUrl = (
  value: string,
  platform: 'instagram' | 'tiktok' | 'facebook'
): string => {
  const input = value.trim();
  if (!input) return '';
  if (/^https?:\/\//i.test(input)) return input;

  const username = input.replace(/^@+/, '').trim();
  if (!username) return '';

  switch (platform) {
    case 'instagram':
      return `https://www.instagram.com/${username}`;
    case 'tiktok':
      return `https://www.tiktok.com/@${username}`;
    case 'facebook':
      return `https://www.facebook.com/${username}`;
  }
};

const buildGmailComposeUrl = (email: string): string =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email.trim())}`;

const buildWhatsappUrl = (value: string): string => {
  const digits = value.replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : '';
};

const buildTelUrl = (phone: string): string =>
  `tel:${phone.replace(/[^\d+]/g, '')}`;

const formatSocialHandle = (value?: string): string => {
  if (!value) return '';
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
};

const compact = (specs: Record<string, string>): Record<string, string> => {
  const cleaned: Record<string, string> = {};

  for (const [key, value] of Object.entries(specs)) {
    if (value !== undefined && value !== null && value.trim() !== '') {
      cleaned[key] = value.trim();
    }
  }

  return cleaned;
};

const buildSpecs = (form: typeof EMPTY_FORM): Record<string, string> => {
  const base: Record<string, string> = {
    County: form.county,
    Town: form.town.trim(),
    Transaction: form.transactionType,
  };

  switch (form.category) {
    case 'Equipment':
      return {
        ...base,
        'Equipment Type': form.equipmentType,
        Make: form.make,
        Model: form.model,
        Condition: form.condition,
        Capacity: form.capacity,
        Specifications: form.equipmentSpecifications,
      };

    case 'Materials & Supplies':
      return {
        ...base,
        'Material Type': form.materialType,
        Brand: form.brand,
        Grade: form.materialGrade,
        Quantity: form.quantity,
        'Quantity Unit': form.quantityUnit,
        'Bulk Pricing': form.bulkPricing,
        'Delivery Available': String(form.deliveryAvailable),
      };

    case 'Skilled Workforce':
      return {
        ...base,
        Profession: form.profession,
        Qualifications: form.qualifications,
        'Experience (Years)': form.experienceYears,
        Certifications: form.certifications,
        Specialisation: form.specialisation,
        'Professional Rate': form.professionalRate,
      };

    case 'General Workforce':
      return {
        ...base,
        'Worker Type': form.workerType,
        'Number of Workers': form.numberOfWorkers,
        Skills: form.workerSkills,
        Experience: form.workerExperience,
        'Rate Type': form.workerRateType,
      };

    case 'Contractors & Services':
      return {
        ...base,
        'Service Type': form.serviceType,
        'Company Name': form.companyName,
        Specialisation: form.serviceSpecialisation,
        'Years in Business': form.yearsInBusiness,
        Portfolio: form.projectPortfolio,
      };

    case 'Property & Land':
      return compact(base);

    default:
      return compact(base);
  }
};

// ============================================================
// MAP MARKETPLACE CATEGORY → PROCUREMENT CATEGORY
// ============================================================

const mapCategoryToProcurement = (
  category: MarketplaceCategory | string
): ProcurementCategory => {
  switch (category) {
    case 'Equipment':
    case 'Equipment Rentals':
      return 'equipment';

    case 'Materials & Supplies':
    case 'Material Supply':
      return 'material';

    case 'Skilled Workforce':
    case 'Skilled Worker':
    case 'General Workforce':
    case 'Semi-Skilled Worker':
      return 'professional';

    case 'Contractors & Services':
    case 'Contractor':
    case 'Property & Land':
    case 'Property Sales/Rentals':
      return 'service';

    default:
      return 'service';
  }
};

const EngineeringMarketplace: React.FC<EngineeringMarketplaceProps> = ({
  listings: propListings = [],
  onSaveListing,
  currentUserId,
  companies,
  activeCompanyId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null);

  // Separate state for the procurement modal so it is fully
  // independent of the Contact modal.
  const [selectedProcurementListing, setSelectedProcurementListing] =
    useState<MarketplaceListing | null>(null);

  const [isProcurementModalOpen, setIsProcurementModalOpen] =
    useState(false);

  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  // ============================================================
  // SELLER COMPANY SELECTION
  // ============================================================

  const [sellerCompanyId, setSellerCompanyId] = useState<string>(
    activeCompanyId ?? ''
  );

  useEffect(() => {
    // Only seed the seller company once (when empty).
    // After that, the user's manual choice must not be overridden
    // by unrelated active-company changes.
    if (!sellerCompanyId && activeCompanyId) {
      setSellerCompanyId(activeCompanyId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCompanyId]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        URL.revokeObjectURL(preview);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================================
  // LISTINGS
  // ============================================================

  const allListings = propListings.filter(
    listing => listing.isActive !== false
  );

  const categories = useMemo(() => {
    return [
      'all',
      ...CATEGORIES,
      ...Array.from(
        new Set(
          allListings
            .map(listing => listing.category)
            .filter(category => !CATEGORIES.includes(category as MarketplaceCategory))
        )
      ),
    ];
  }, [allListings]);

  const filteredListings = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return allListings.filter(listing => {
      const matchesSearch =
        listing.title.toLowerCase().includes(search) ||
        listing.provider.toLowerCase().includes(search) ||
        listing.description?.toLowerCase().includes(search) ||
        listing.location?.toLowerCase().includes(search) ||
        listing.category.toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === 'all' ||
        listing.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [allListings, searchTerm, categoryFilter]);

  // ============================================================
  // FORM HANDLERS
  // ============================================================

  const handleImageSelection = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);

    if (selectedImages.length + files.length > 8) {
      setFormError('You can upload a maximum of 8 images.');
      e.target.value = '';
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setFormError('Only JPG, PNG and WebP images are allowed.');
        e.target.value = '';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFormError(`${file.name} exceeds the 5 MB image limit.`);
        e.target.value = '';
        return;
      }
    }

    setFormError('');

    setSelectedImages(previous => [...previous, ...files]);

    setImagePreviews(previous => [
      ...previous,
      ...files.map(file => URL.createObjectURL(file)),
    ]);

    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);

    setSelectedImages(previous =>
      previous.filter((_, i) => i !== index)
    );

    setImagePreviews(previous =>
      previous.filter((_, i) => i !== index)
    );
  };

  const updateForm = (
    field: keyof typeof EMPTY_FORM,
    value: string | boolean
  ) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const closePostModal = () => {
    setIsPostModalOpen(false);
    setForm(EMPTY_FORM);
    setFormError('');

    // Reset seller company back to the active company.
    setSellerCompanyId(activeCompanyId ?? '');

    imagePreviews.forEach(preview => {
      URL.revokeObjectURL(preview);
    });

    setSelectedImages([]);
    setImagePreviews([]);
  };


  const handleSubmitListing = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setFormError('');

    if (!onSaveListing) {
      setFormError(
        'Listing submission is not connected. Please check the marketplace store connection.'
      );
      return;
    }

    if (!sellerCompanyId) {
      setFormError('Please select the company you are listing for.');
      return;
    }

    if (
      !form.title.trim() ||
      !form.provider.trim() ||
      !form.priceAmount ||
      !form.town.trim() ||
      !form.description.trim() ||
      !form.contactPhone.trim()
    ) {
      setFormError('Please complete all required fields.');
      return;
    }


    // Validate category-specific required fields.
    switch (form.category) {
      case 'Equipment':
        if (!form.equipmentType.trim()) {
          setFormError('Please enter the equipment type.');
          return;
        }
        break;

      case 'Materials & Supplies':
        if (!form.materialType.trim() || !form.quantity.trim()) {
          setFormError('Please enter the material type and quantity.');
          return;
        }

        if (Number(form.quantity) <= 0 || !Number.isFinite(Number(form.quantity))) {
          setFormError('Please enter a valid material quantity greater than zero.');
          return;
        }
        break;

      case 'Skilled Workforce':
        if (!form.profession.trim() || !form.experienceYears.trim()) {
          setFormError('Please enter the profession and years of experience.');
          return;
        }

        if (
          !Number.isFinite(Number(form.experienceYears)) ||
          Number(form.experienceYears) < 0
        ) {
          setFormError('Please enter valid years of professional experience.');
          return;
        }
        break;

      case 'General Workforce':
        if (!form.workerType.trim() || !form.numberOfWorkers.trim()) {
          setFormError('Please enter the worker type and number of workers.');
          return;
        }

        if (
          !Number.isInteger(Number(form.numberOfWorkers)) ||
          Number(form.numberOfWorkers) < 1
        ) {
          setFormError('Please enter a valid number of workers.');
          return;
        }
        break;

      case 'Contractors & Services':
        if (!form.serviceType.trim()) {
          setFormError('Please enter the contractor service type.');
          return;
        }
        break;

      case 'Property & Land':
        if (!form.propertyType) {
          setFormError('Please select a property type.');
          return;
        }
        break;
    }


    const priceAmount = Number(form.priceAmount);

    if (!Number.isFinite(priceAmount) || priceAmount < 0) {
      setFormError('Please enter a valid price.');
      return;
    }

    if (
      form.category === 'Property & Land' &&
      !form.propertyType
    ) {
      setFormError('Please select a property type.');
      return;
    }

    setIsSubmitting(true);

    let uploadedUrls: string[] = [];

    try {
      // Upload selected images to Supabase Storage.
      if (selectedImages.length > 0) {
        uploadedUrls = await uploadMarketplaceImages(selectedImages);
      }

      const location = `${form.town.trim()}, ${form.county}, Kenya`;

      let propertyDetails: PropertyDetails | undefined;

      if (form.category === 'Property & Land') {
        propertyDetails = {
          propertyType: form.propertyType,
          transactionType: form.transactionType,

          bedrooms: form.bedrooms
            ? Number(form.bedrooms)
            : undefined,

          bathrooms: form.bathrooms
            ? Number(form.bathrooms)
            : undefined,

          landSize: form.landSize
            ? Number(form.landSize)
            : undefined,

          landSizeUnit: form.landSizeUnit,

          floorArea: form.floorArea
            ? Number(form.floorArea)
            : undefined,

          floorAreaUnit: form.floorAreaUnit,

          furnishing: form.furnishing,

          parkingSpaces: form.parkingSpaces
            ? Number(form.parkingSpaces)
            : undefined,

          titleDeedAvailable: form.titleDeedAvailable,
        };
      }

      console.log('[MARKETPLACE OWNERSHIP DIAGNOSTIC]', {
        currentUserId,
        activeCompanyId,
        sellerCompanyId,
        selectedCompany: companies.find(
          (company) => company.id === sellerCompanyId
        ),
      });

      const newListing: MarketplaceListing = {
        id:
          typeof crypto !== 'undefined' &&
            typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `marketplace-${Date.now()}`,

        title: form.title.trim(),
        category: form.category,
        provider: form.provider.trim(),

        // Ownership — recorded from the authenticated user and the
        // company they selected in the form. The backend must still
        // verify the seller is allowed to publish for this company.
        sellerId: currentUserId || undefined,
        companyId: sellerCompanyId || undefined,

        // New listings must never be automatically verified.
        verified: false,

        rating: 0,
        reviewsCount: 0,

        location,
        county: form.county,
        town: form.town.trim(),

        priceAmount,
        currency: 'KES',
        priceUnit: form.priceUnit,
        priceRate: `KSh ${priceAmount.toLocaleString('en-KE')} / ${form.priceUnit}`,

        transactionType: form.transactionType,
        propertyDetails,

        availability: form.availability,
        description: form.description.trim(),

        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),

        instagramUrl: buildSocialProfileUrl(form.instagramUrl, 'instagram'),
        tiktokUrl: buildSocialProfileUrl(form.tiktokUrl, 'tiktok'),
        facebookUrl: buildSocialProfileUrl(form.facebookUrl, 'facebook'),
        whatsappNumber: form.whatsappNumber.trim(),

        specs: buildSpecs(form),

        image: uploadedUrls[0] ?? '',
        images: uploadedUrls,

        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Wait for Supabase database insertion to complete.
      await onSaveListing(newListing);

      closePostModal();
    } catch (error) {
      console.error('Marketplace listing submission failed:', error);



      // If database saving fails, remove images already uploaded.
      for (const imageUrl of uploadedUrls) {
        try {
          await deleteMarketplaceImage(imageUrl);
        } catch (cleanupError) {
          console.error(
            'Failed to clean up uploaded marketplace image:',
            cleanupError
          );
        }
      }

      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to submit listing. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================================
  // CONTACT HANDLER
  // ============================================================

  const handleContact = (listing: MarketplaceListing) => {
    setSelectedListing(listing);
    setIsContactModalOpen(true);
  };

  // ============================================================
  // PROCUREMENT HANDLER
  // ============================================================

  const handleRequestProcurement = (listing: MarketplaceListing) => {
    setSelectedProcurementListing(listing);
    setIsProcurementModalOpen(true);
  };

  const closeProcurementModal = () => {
    setIsProcurementModalOpen(false);
    setSelectedProcurementListing(null);
  };

  // ============================================================
  // CATEGORY ICON
  // ============================================================

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Equipment':
        return <Tractor size={16} />;

      case 'Materials & Supplies':
        return <Package size={16} />;

      case 'Skilled Workforce':
      case 'General Workforce':
        return <HardHat size={16} />;

      case 'Property & Land':
        return <Building2 size={16} />;

      default:
        return <Briefcase size={16} />;
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Engineering Marketplace
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Connect with equipment suppliers, workers, contractors,
            material suppliers and property providers.
          </p>
        </div>

        <button
          onClick={() => setIsPostModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition text-sm font-medium flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Post Listing
        </button>
      </div>

      {/* CATEGORY OVERVIEW */}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {CATEGORIES.map(category => (
          <button
            key={category}
            onClick={() => setCategoryFilter(
              categoryFilter === category ? 'all' : category
            )}
            className={`p-3 rounded-xl border text-left transition ${categoryFilter === category
              ? 'border-emerald-500 bg-emerald-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500'
              }`}
          >
            <div className="text-emerald-500 mb-2">
              {getCategoryIcon(category)}
            </div>

            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {category}
            </p>
          </button>
        ))}
      </div>

      {/* SEARCH AND FILTER */}

      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[200px] relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />

          <input
            type="text"
            placeholder="Search listings, providers or locations..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* RESULTS COUNT */}

      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Showing {filteredListings.length} of {allListings.length} listings
        </span>

        {categoryFilter !== 'all' && (
          <button
            onClick={() => setCategoryFilter('all')}
            className="text-emerald-500 hover:underline"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* LISTINGS */}

      {filteredListings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <Package className="mx-auto mb-4 text-slate-400" size={42} />

          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            No listings found
          </h3>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Try another search or be the first to post a listing.
          </p>

          <button
            onClick={() => setIsPostModalOpen(true)}
            className="mt-5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm"
          >
            Post the First Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredListings.map(listing => (
            <div
              key={listing.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-emerald-500 transition"
            >
              {listing.image && (
                <div className="h-40 overflow-hidden">
                  <img
                    src={listing.image}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {listing.title}
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {listing.provider}
                    </p>
                  </div>

                  {listing.verified && (
                    <span className="shrink-0 px-2 py-1 bg-emerald-500/10 text-emerald-500 text-xs rounded-full">
                      Verified
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs rounded-lg">
                    {listing.category}
                  </span>

                  {listing.transactionType && (
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs rounded-lg">
                      {listing.transactionType}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin size={14} />
                  {listing.location}
                </div>

                {listing.rating > 0 && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <Star
                      size={14}
                      className="text-amber-400 fill-amber-400"
                    />
                    {listing.rating} ({listing.reviewsCount} reviews)
                  </div>
                )}

                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                  {listing.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="font-bold text-emerald-500">
                    {listing.priceRate}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleRequestProcurement(listing)}
                      className="text-sm text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
                    >
                      <Package size={14} />
                      Procure
                    </button>

                    <button
                      onClick={() => handleContact(listing)}
                      className="text-sm text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
                    >
                      <Mail size={14} />
                      Contact
                    </button>
                  </div>
                </div>


                {listing.availability && (
                  <p className="mt-2 text-xs text-slate-400">
                    {listing.availability}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          CONTACT MODAL
      ======================================================== */}

      {isContactModalOpen && selectedListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Contact Provider
              </h3>

              <button
                onClick={() => {
                  setIsContactModalOpen(false);
                  setSelectedListing(null);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <h4 className="font-semibold text-slate-900 dark:text-white">
              {selectedListing.title}
            </h4>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              {selectedListing.provider}
            </p>

            <div className="mt-5 space-y-2">
              {selectedListing.contactEmail && (
                <a
                  href={buildGmailComposeUrl(selectedListing.contactEmail)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <Mail size={18} />
                  <span className="truncate">{selectedListing.contactEmail}</span>
                </a>
              )}

              {selectedListing.contactPhone && (
                <a
                  href={buildTelUrl(selectedListing.contactPhone)}
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <Phone size={18} />
                  <span>{selectedListing.contactPhone}</span>
                </a>
              )}

              {selectedListing.whatsappNumber && (
                <a
                  href={buildWhatsappUrl(selectedListing.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <MessageCircle size={18} />
                  <span>WhatsApp ({selectedListing.whatsappNumber})</span>
                </a>
              )}

              {selectedListing.instagramUrl && (
                <a
                  href={buildSocialProfileUrl(selectedListing.instagramUrl, 'instagram')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <Instagram size={18} />
                  <span>Instagram ({formatSocialHandle(selectedListing.instagramUrl)})</span>
                </a>
              )}

              {selectedListing.tiktokUrl && (
                <a
                  href={buildSocialProfileUrl(selectedListing.tiktokUrl, 'tiktok')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <Music2 size={18} />
                  <span>TikTok ({formatSocialHandle(selectedListing.tiktokUrl)})</span>
                </a>
              )}

              {selectedListing.facebookUrl && (
                <a
                  href={buildSocialProfileUrl(selectedListing.facebookUrl, 'facebook')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-emerald-600 dark:text-emerald-400 hover:underline px-3 py-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition"
                >
                  <Facebook size={18} />
                  <span>Facebook ({formatSocialHandle(selectedListing.facebookUrl)})</span>
                </a>
              )}
            </div>

            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
              <Info size={15} className="mt-0.5 shrink-0 text-emerald-500" />
              <span>
                All contact options above are clickable. Email opens Gmail compose in a new tab; social links and WhatsApp open in new tabs; phone numbers dial directly.
              </span>
            </div>

            <button
              onClick={() => {
                setIsContactModalOpen(false);
                setSelectedListing(null);
              }}
              className="mt-6 w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          POST LISTING MODAL
      ======================================================== */}

      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Post a Marketplace Listing
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Advertise your product, service, workforce or property.
                </p>
              </div>

              <button
                onClick={closePostModal}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmitListing} className="p-5 space-y-5">

              {/* CATEGORY */}

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Listing Category *
                </label>

                <select
                  required
                  value={form.category}
                  onChange={e => {
                    updateForm(
                      'category',
                      e.target.value as MarketplaceCategory
                    );
                  }}
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  {CATEGORIES.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* SELLER COMPANY */}

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Listing As (Company) *
                </label>

                <select
                  required
                  value={sellerCompanyId}
                  onChange={e => setSellerCompanyId(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="" disabled>
                    Select the company you are listing for
                  </option>

                  {companies.map(company => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                      {company.id === activeCompanyId ? ' (Active)' : ''}
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Listings are published under the selected company.
                  You must be authorized to post for that company.
                </p>
              </div>

              {/* TITLE AND PROVIDER */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Listing Title *
                  </label>

                  <input
                    required
                    value={form.title}
                    onChange={e => updateForm('title', e.target.value)}
                    placeholder="e.g. CAT 320 Excavator"
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Provider / Business Name *
                  </label>

                  <input
                    required
                    value={form.provider}
                    onChange={e => updateForm('provider', e.target.value)}
                    placeholder="Your name or company"
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* TRANSACTION AND PRICE */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Transaction *
                  </label>

                  <select
                    value={form.transactionType}
                    onChange={e => updateForm(
                      'transactionType',
                      e.target.value as MarketplaceTransactionType
                    )}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    {TRANSACTION_TYPES.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Price (KSh) *
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.priceAmount}
                    onChange={e => updateForm('priceAmount', e.target.value)}
                    placeholder="e.g. 25000"
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Price Unit
                  </label>

                  <select
                    value={form.priceUnit}
                    onChange={e => updateForm('priceUnit', e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    {[
                      'Item',
                      'Day',
                      'Hour',
                      'Week',
                      'Month',
                      'Bag',
                      'Tonne',
                      'Trip',
                      'Metre',
                      'Square Metre',
                      'Acre',
                      'Job',
                      'Person / Day',
                      'Negotiable',
                    ].map(unit => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* LOCATION */}

              <div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">
                  Location
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                      County *
                    </label>

                    <select
                      value={form.county}
                      onChange={e => updateForm('county', e.target.value)}
                      className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      {COUNTIES.map(county => (
                        <option key={county} value={county}>
                          {county}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                      Town / Area *
                    </label>

                    <input
                      required
                      value={form.town}
                      onChange={e => updateForm('town', e.target.value)}
                      placeholder="e.g. Karatina"
                      className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>


              {/* EQUIPMENT DETAILS */}

              {form.category === 'Equipment' && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Equipment Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Equipment Type *
                      </label>
                      <input
                        required
                        value={form.equipmentType}
                        onChange={e => updateForm('equipmentType', e.target.value)}
                        placeholder="e.g. Excavator, Concrete Mixer"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Condition *
                      </label>
                      <select
                        value={form.condition}
                        onChange={e => updateForm('condition', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>New</option>
                        <option>Excellent</option>
                        <option>Good</option>
                        <option>Fair</option>
                        <option>Needs Repair</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Make / Manufacturer
                      </label>
                      <input
                        value={form.make}
                        onChange={e => updateForm('make', e.target.value)}
                        placeholder="e.g. Caterpillar, JCB"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Model
                      </label>
                      <input
                        value={form.model}
                        onChange={e => updateForm('model', e.target.value)}
                        placeholder="Equipment model"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Capacity
                      </label>
                      <input
                        value={form.capacity}
                        onChange={e => updateForm('capacity', e.target.value)}
                        placeholder="e.g. 20 tonnes, 500 litres, 3 m³"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Technical Specifications
                      </label>
                      <textarea
                        rows={3}
                        value={form.equipmentSpecifications}
                        onChange={e => updateForm('equipmentSpecifications', e.target.value)}
                        placeholder="Describe power, dimensions, operating requirements, attachments, etc."
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MATERIALS & SUPPLIES DETAILS */}

              {form.category === 'Materials & Supplies' && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Materials & Supplies Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Material Type *
                      </label>
                      <input
                        required
                        value={form.materialType}
                        onChange={e => updateForm('materialType', e.target.value)}
                        placeholder="e.g. Cement, Ballast, Steel"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Brand / Manufacturer
                      </label>
                      <input
                        value={form.brand}
                        onChange={e => updateForm('brand', e.target.value)}
                        placeholder="e.g. Bamburi, Devki"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Grade / Specification
                      </label>
                      <input
                        value={form.materialGrade}
                        onChange={e => updateForm('materialGrade', e.target.value)}
                        placeholder="e.g. C25, Y12, Class 20"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Quantity *
                      </label>
                      <input
                        required
                        type="number"
                        min="0"
                        value={form.quantity}
                        onChange={e => updateForm('quantity', e.target.value)}
                        placeholder="e.g. 100"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Quantity Unit
                      </label>
                      <select
                        value={form.quantityUnit}
                        onChange={e => updateForm('quantityUnit', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>Tonnes</option>
                        <option>Kg</option>
                        <option>Bags</option>
                        <option>Pieces</option>
                        <option>Metres</option>
                        <option>Litres</option>
                        <option>Cubic Metres</option>
                        <option>Loads</option>
                        <option>Units</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Bulk Pricing
                      </label>
                      <input
                        value={form.bulkPricing}
                        onChange={e => updateForm('bulkPricing', e.target.value)}
                        placeholder="e.g. Discounts for 100+ bags"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={form.deliveryAvailable}
                          onChange={e => updateForm('deliveryAvailable', e.target.checked)}
                          className="w-4 h-4"
                        />
                        Delivery available
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* PROPERTY DETAILS */}

              {form.category === 'Property & Land' && (

                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Property Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Property Type *
                      </label>

                      <select
                        value={form.propertyType}
                        onChange={e => updateForm(
                          'propertyType',
                          e.target.value as PropertyType
                        )}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        {PROPERTY_TYPES.map(type => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Furnishing
                      </label>

                      <select
                        value={form.furnishing}
                        onChange={e => updateForm(
                          'furnishing',
                          e.target.value as typeof form.furnishing
                        )}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>Unfurnished</option>
                        <option>Semi-Furnished</option>
                        <option>Furnished</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm mb-2 text-slate-700 dark:text-slate-300">
                        Bedrooms
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={form.bedrooms}
                        onChange={e => updateForm('bedrooms', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm mb-2 text-slate-700 dark:text-slate-300">
                        Bathrooms
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={form.bathrooms}
                        onChange={e => updateForm('bathrooms', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm mb-2 text-slate-700 dark:text-slate-300">
                        Parking Spaces
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={form.parkingSpaces}
                        onChange={e => updateForm('parkingSpaces', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-2 text-slate-700 dark:text-slate-300">
                        Land Size
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={form.landSize}
                        onChange={e => updateForm('landSize', e.target.value)}
                        placeholder="e.g. 0.5"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />

                      <select
                        value={form.landSizeUnit}
                        onChange={e => updateForm(
                          'landSizeUnit',
                          e.target.value as typeof form.landSizeUnit
                        )}
                        className="w-full mt-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>Acres</option>
                        <option>Hectares</option>
                        <option>Square Metres</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm mb-2 text-slate-700 dark:text-slate-300">
                        Floor Area
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={form.floorArea}
                        onChange={e => updateForm('floorArea', e.target.value)}
                        placeholder="e.g. 120"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />

                      <select
                        value={form.floorAreaUnit}
                        onChange={e => updateForm(
                          'floorAreaUnit',
                          e.target.value as typeof form.floorAreaUnit
                        )}
                        className="w-full mt-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>Square Metres</option>
                        <option>Square Feet</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.titleDeedAvailable}
                      onChange={e => updateForm(
                        'titleDeedAvailable',
                        e.target.checked
                      )}
                      className="accent-emerald-600"
                    />
                    Title deed available
                  </label>
                </div>
              )}
              {/* SKILLED WORKFORCE DETAILS */}

              {form.category === 'Skilled Workforce' && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Professional Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Profession *
                      </label>
                      <input
                        required
                        value={form.profession}
                        onChange={e => updateForm('profession', e.target.value)}
                        placeholder="e.g. Civil Engineer, Surveyor"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Experience (Years) *
                      </label>
                      <input
                        required
                        type="number"
                        min="0"
                        value={form.experienceYears}
                        onChange={e => updateForm('experienceYears', e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Qualifications
                      </label>
                      <input
                        value={form.qualifications}
                        onChange={e => updateForm('qualifications', e.target.value)}
                        placeholder="e.g. BSc Civil Engineering, Diploma in Surveying"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Certifications / Licences
                      </label>
                      <textarea
                        rows={2}
                        value={form.certifications}
                        onChange={e => updateForm('certifications', e.target.value)}
                        placeholder="List relevant professional registrations, licences and certifications."
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Specialisation
                      </label>
                      <input
                        value={form.specialisation}
                        onChange={e => updateForm('specialisation', e.target.value)}
                        placeholder="e.g. Structural design, Quantity surveying"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Professional Rate
                      </label>
                      <input
                        value={form.professionalRate}
                        onChange={e => updateForm('professionalRate', e.target.value)}
                        placeholder="e.g. KSh 5,000 per day or KSh 80,000 per month"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* GENERAL WORKFORCE DETAILS */}

              {form.category === 'General Workforce' && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Workforce Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Worker Type *
                      </label>
                      <input
                        required
                        value={form.workerType}
                        onChange={e => updateForm('workerType', e.target.value)}
                        placeholder="e.g. Mason, Carpenter, Labourer"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Number of Workers *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={form.numberOfWorkers}
                        onChange={e => updateForm('numberOfWorkers', e.target.value)}
                        placeholder="e.g. 10"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Skills
                      </label>
                      <textarea
                        rows={2}
                        value={form.workerSkills}
                        onChange={e => updateForm('workerSkills', e.target.value)}
                        placeholder="Describe the workers' practical skills and abilities."
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Experience
                      </label>
                      <input
                        value={form.workerExperience}
                        onChange={e => updateForm('workerExperience', e.target.value)}
                        placeholder="e.g. 3 years"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Payment Rate Type
                      </label>
                      <select
                        value={form.workerRateType}
                        onChange={e => updateForm('workerRateType', e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option>Daily</option>
                        <option>Weekly</option>
                        <option>Monthly</option>
                        <option>Contract</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* CONTRACTORS & SERVICES DETAILS */}

              {form.category === 'Contractors & Services' && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Contractor / Service Provider Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Service Type *
                      </label>
                      <input
                        required
                        value={form.serviceType}
                        onChange={e => updateForm('serviceType', e.target.value)}
                        placeholder="e.g. Building, Road Construction"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Company / Business Name
                      </label>
                      <input
                        value={form.companyName}
                        onChange={e => updateForm('companyName', e.target.value)}
                        placeholder="Registered business name"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Years in Business
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.yearsInBusiness}
                        onChange={e => updateForm('yearsInBusiness', e.target.value)}
                        placeholder="e.g. 8"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Specialisation
                      </label>
                      <textarea
                        rows={2}
                        value={form.serviceSpecialisation}
                        onChange={e => updateForm('serviceSpecialisation', e.target.value)}
                        placeholder="Describe the services, areas of expertise and capabilities."
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Project Portfolio / Previous Work
                      </label>
                      <textarea
                        rows={3}
                        value={form.projectPortfolio}
                        onChange={e => updateForm('projectPortfolio', e.target.value)}
                        placeholder="Describe previous projects, clients, project sizes and completed work."
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* DESCRIPTION */}

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Description *
                </label>

                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={e => updateForm('description', e.target.value)}
                  placeholder="Describe the product, service, equipment, workforce or property..."
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white resize-y"
                />
              </div>

              {/* AVAILABILITY */}

              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Availability
                </label>

                <select
                  value={form.availability}
                  onChange={e => updateForm('availability', e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option>Available Now</option>
                  <option>Available Next Week</option>
                  <option>Available Next Month</option>
                  <option>Made to Order</option>
                  <option>Contact for Availability</option>
                </select>
              </div>

              {/* CONTACT DETAILS */}

              <div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">
                  Contact Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                      Email
                    </label>

                    <input
                      type="email"
                      value={form.contactEmail}
                      onChange={e => updateForm('contactEmail', e.target.value)}
                      placeholder="your@email.com"
                      className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                      Phone Number *
                    </label>

                    <input
                      required
                      type="tel"
                      value={form.contactPhone}
                      onChange={e => updateForm('contactPhone', e.target.value)}
                      placeholder="+254 7XX XXX XXX"
                      className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* SOCIAL MEDIA CONTACTS */}
                <div className="mt-5">
                  <h5 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">
                    Social Media & Direct Contact
                  </h5>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    Optional. Enter your usernames only (e.g. @username). EngineerOS will automatically create your clickable profile links.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {/* Instagram */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Instagram Username
                      </label>
                      <input
                        type="text"
                        value={form.instagramUrl}
                        onChange={e => updateForm('instagramUrl', e.target.value)}
                        placeholder="@username"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* TikTok */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        TikTok Username
                      </label>
                      <input
                        type="text"
                        value={form.tiktokUrl}
                        onChange={e => updateForm('tiktokUrl', e.target.value)}
                        placeholder="@username"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* Facebook */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        Facebook Username or Page Name
                      </label>
                      <input
                        type="text"
                        value={form.facebookUrl}
                        onChange={e => updateForm('facebookUrl', e.target.value)}
                        placeholder="username or page name"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* WhatsApp */}
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={form.whatsappNumber}
                        onChange={e => updateForm('whatsappNumber', e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>

                  </div>
                </div>
              </div>

              {/* IMAGE UPLOAD */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Listing Images (Maximum 8)
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageSelection}
                  disabled={selectedImages.length >= 8}
                  className="block w-full text-sm text-gray-600 dark:text-gray-300"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Upload JPG, PNG or WebP images. Maximum 5 MB per image.
                </p>

                {imagePreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={preview} className="relative">
                        <img
                          src={preview}
                          alt={`Listing preview ${index + 1}`}
                          className="h-28 w-full rounded-lg object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* VERIFICATION NOTICE */}

              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  New listings are submitted as unverified. Verification
                  can be granted after the appropriate review.
                </p>
              </div>

              {/* ERROR */}

              {formError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-500">
                  {formError}
                </div>
              )}

              {/* BUTTONS */}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={closePostModal}
                  className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg font-medium"
                >
                  {isSubmitting ? 'Submitting...' : 'Publish Listing'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          PROCUREMENT MODAL
      ======================================================== */}

      <CreateRequestModal
        isOpen={isProcurementModalOpen}
        prefill={
          selectedProcurementListing
            ? {
              title: selectedProcurementListing.title,
              description:
                selectedProcurementListing.description ?? undefined,
              category: mapCategoryToProcurement(
                selectedProcurementListing.category
              ),
              deliveryLocation:
                selectedProcurementListing.location ?? undefined,
              budget: undefined,
              currency:
                selectedProcurementListing.currency ?? 'KES',
              supplierCompanyId:
                selectedProcurementListing.companyId ?? undefined,
            }
            : undefined
        }
        onClose={closeProcurementModal}
      />
    </div>
  );
};

export default EngineeringMarketplace;  