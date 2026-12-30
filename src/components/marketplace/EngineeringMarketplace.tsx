
import React, { useState } from 'react';
import {
  MarketplaceListing,
  MarketplaceCategory,
  MarketplaceTransactionType,
  PropertyType,
} from '../../types';

import {
  ShoppingBag,
  Search,
  Plus,
  Star,
  ShieldCheck,
  MapPin,
  Mail,
  Tag,
  Building2,
  Home,
  Truck,
  Users,
  Briefcase,
  Package,
  BedDouble,
  Bath,
  Ruler,
  X,
} from 'lucide-react';

interface EngineeringMarketplaceProps {
  listings: MarketplaceListing[];
  onSaveListing: (listing: MarketplaceListing) => void;
}

const categories: MarketplaceCategory[] = [
  'Equipment',
  'Materials & Supplies',
  'Skilled Workforce',
  'General Workforce',
  'Contractors & Services',
  'Property & Land',
];

const propertyTypes: PropertyType[] = [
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

const categoryIcons: Record<string, React.ReactNode> = {
  Equipment: <Truck className="w-4 h-4" />,
  'Materials & Supplies': <Package className="w-4 h-4" />,
  'Skilled Workforce': <Users className="w-4 h-4" />,
  'General Workforce': <Users className="w-4 h-4" />,
  'Contractors & Services': <Briefcase className="w-4 h-4" />,
  'Property & Land': <Building2 className="w-4 h-4" />,
};

const inputClass =
  'w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500';

const labelClass =
  'block font-bold mb-1 text-slate-700 dark:text-slate-300';

export const EngineeringMarketplace: React.FC<
  EngineeringMarketplaceProps
> = ({ listings, onSaveListing }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  // Common listing fields
  const [title, setTitle] = useState('');
  const [category, setCategory] =
    useState<MarketplaceCategory>('Equipment');

  const [provider, setProvider] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [county, setCounty] = useState('');
  const [town, setTown] = useState('');

  const [priceAmount, setPriceAmount] = useState('');
  const [priceUnit, setPriceUnit] = useState('per day');

  const [transactionType, setTransactionType] =
    useState<MarketplaceTransactionType>('Rent');

  const [availability, setAvailability] = useState('Available');

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [image, setImage] = useState('');

  // Equipment and material details
  const [condition, setCondition] = useState('New');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [deliveryAvailable, setDeliveryAvailable] = useState('Yes');

  // Workforce and contractor details
  const [specialty, setSpecialty] = useState('');
  const [experience, setExperience] = useState('');
  const [teamSize, setTeamSize] = useState('');

  // Property details
  const [propertyType, setPropertyType] =
    useState<PropertyType>('House');

  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [toilets, setToilets] = useState('');
  const [landSize, setLandSize] = useState('');
  const [landSizeUnit, setLandSizeUnit] = useState<
    'Acres' | 'Hectares' | 'Square Metres'
  >('Acres');

  const [floorArea, setFloorArea] = useState('');
  const [furnishing, setFurnishing] = useState<
    'Furnished' | 'Semi-Furnished' | 'Unfurnished'
  >('Unfurnished');

  const [parkingSpaces, setParkingSpaces] = useState('');
  const [titleDeedAvailable, setTitleDeedAvailable] = useState('Yes');
  const [ownershipType, setOwnershipType] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('');
  const [viewingAvailable, setViewingAvailable] = useState('Yes');

  const isProperty = category === 'Property & Land';
  const isEquipment = category === 'Equipment';
  const isMaterials = category === 'Materials & Supplies';
  const isWorkforce =
    category === 'Skilled Workforce' ||
    category === 'General Workforce';

  const isContractor = category === 'Contractors & Services';

  const transactionOptions: MarketplaceTransactionType[] =
    isProperty
      ? ['Sale', 'Rent', 'Lease']
      : isEquipment
        ? ['Sale', 'Rent', 'Hire']
        : isMaterials
          ? ['Sale', 'Supply']
          : ['Service'];

  const resetForm = () => {
    setTitle('');
    setCategory('Equipment');
    setProvider('');
    setDescription('');
    setLocation('');
    setCounty('');
    setTown('');
    setPriceAmount('');
    setPriceUnit('per day');
    setTransactionType('Rent');
    setAvailability('Available');
    setContactEmail('');
    setContactPhone('');
    setImage('');

    setCondition('New');
    setQuantity('');
    setUnit('');
    setDeliveryAvailable('Yes');

    setSpecialty('');
    setExperience('');
    setTeamSize('');

    setPropertyType('House');
    setBedrooms('');
    setBathrooms('');
    setToilets('');
    setLandSize('');
    setLandSizeUnit('Acres');
    setFloorArea('');
    setFurnishing('Unfurnished');
    setParkingSpaces('');
    setTitleDeedAvailable('Yes');
    setOwnershipType('');
    setAgentName('');
    setAgentPhone('');
    setViewingAvailable('Yes');
  };

  const handleCategoryChange = (value: MarketplaceCategory) => {
    setCategory(value);

    if (value === 'Property & Land') {
      setTransactionType('Sale');
    } else if (value === 'Equipment') {
      setTransactionType('Rent');
    } else if (value === 'Materials & Supplies') {
      setTransactionType('Sale');
    } else {
      setTransactionType('Service');
    }
  };

  const filteredListings = listings.filter((listing) => {
    const categoryMatches =
      selectedCategory === 'All' ||
      listing.category === selectedCategory ||
      (selectedCategory === 'Equipment' &&
        listing.category === 'Equipment Rentals') ||
      (selectedCategory === 'Materials & Supplies' &&
        listing.category === 'Material Supply') ||
      (selectedCategory === 'Skilled Workforce' &&
        listing.category === 'Skilled Worker') ||
      (selectedCategory === 'General Workforce' &&
        listing.category === 'Semi-Skilled Worker') ||
      (selectedCategory === 'Contractors & Services' &&
        listing.category === 'Contractor') ||
      (selectedCategory === 'Property & Land' &&
        listing.category === 'Property Sales/Rentals');

    const query = searchTerm.toLowerCase();

    const searchMatches =
      !query ||
      listing.title.toLowerCase().includes(query) ||
      listing.description.toLowerCase().includes(query) ||
      listing.location.toLowerCase().includes(query) ||
      listing.provider.toLowerCase().includes(query) ||
      listing.category.toLowerCase().includes(query);

    return categoryMatches && searchMatches;
  });

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !title.trim() ||
      !provider.trim() ||
      !description.trim() ||
      !contactPhone.trim()
    ) {
      return;
    }

    const numericPrice = Number(priceAmount);

    if (!priceAmount || !Number.isFinite(numericPrice) || numericPrice < 0) {
      return;
    }

    const specs: Record<string, string> = {};

    if (isEquipment) {
      specs.Condition = condition;
    }

    if (isMaterials) {
      specs.Quantity = quantity;
      specs.Unit = unit;
      specs.DeliveryAvailable = deliveryAvailable;
    }

    if (isWorkforce || isContractor) {
      specs.Specialty = specialty;
      specs.Experience = experience;
      specs.TeamSize = teamSize;
    }

    if (isProperty) {
      specs.PropertyType = propertyType;
      specs.OwnershipType = ownershipType;
    }

    const propertyDetails = isProperty
      ? {
        propertyType,
        transactionType,
        bedrooms: bedrooms ? Number(bedrooms) : undefined,
        bathrooms: bathrooms ? Number(bathrooms) : undefined,
        toilets: toilets ? Number(toilets) : undefined,
        landSize: landSize ? Number(landSize) : undefined,
        landSizeUnit,
        floorArea: floorArea ? Number(floorArea) : undefined,
        floorAreaUnit: 'Square Metres' as const,
        furnishing:
          ['House', 'Apartment', 'Maisonette', 'Bungalow'].includes(
            propertyType
          )
            ? furnishing
            : undefined,
        parkingSpaces: parkingSpaces
          ? Number(parkingSpaces)
          : undefined,
        titleDeedAvailable:
          ['Residential Land', 'Commercial Land', 'Agricultural Land'].includes(
            propertyType
          )
            ? titleDeedAvailable === 'Yes'
            : undefined,
        ownershipType: ownershipType || undefined,
        agentName: agentName || undefined,
        agentPhone: agentPhone || undefined,
        viewingAvailable: viewingAvailable === 'Yes',
      }
      : undefined;

    const formattedPrice = `KSh ${numericPrice.toLocaleString('en-KE')} ${priceUnit}`;

    const newListing: MarketplaceListing = {
      id: `mkt-${Date.now()}`,
      title: title.trim(),
      category,
      provider: provider.trim(),

      // Verification must happen through an actual review process.
      verified: false,

      // New listings have no reviews yet.
      rating: 0,
      reviewsCount: 0,

      location: [town, county, location]
        .filter(Boolean)
        .join(', '),

      county: county || undefined,
      town: town || undefined,

      priceRate: formattedPrice,
      currency: 'KES',
      priceAmount: numericPrice,
      priceUnit,

      transactionType,
      propertyDetails,

      availability,
      description: description.trim(),

      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),

      specs,
      image: image.trim(),

      images: image.trim() ? [image.trim()] : [],

      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveListing(newListing);

    setShowNewModal(false);
    resetForm();
  };

  return (
    <div className="space-y-6">

      {/* Marketplace Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
            <ShoppingBag className="w-4 h-4" />
            <span>ENGINEEROS MARKETPLACE</span>
          </div>

          <h2 className="text-xl font-bold">
            Engineering, Construction & Property Marketplace
          </h2>

          <p className="text-xs text-slate-300 mt-1">
            Discover equipment, materials, workforce, contractors,
            residential property, commercial property and land.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Listing
        </button>
      </div>

      {/* Search and Categories */}
      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />

          <input
            type="text"
            placeholder="Search equipment, materials, contractors, houses, apartments, land..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium">

          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${selectedCategory === cat
                ? 'bg-emerald-700 text-white font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              {cat}
            </button>
          ))}

        </div>
      </div>

      {/* Listings Count */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Showing <strong>{filteredListings.length}</strong> listings
        </div>

        <div className="text-xs text-slate-400">
          Kenya Marketplace
        </div>
      </div>

      {/* Listings Grid */}
      {filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {filteredListings.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>

                {/* Listing Image */}
                <div className="relative h-44 bg-slate-800 overflow-hidden">

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <ShoppingBag className="w-12 h-12 opacity-40" />
                    </div>
                  )}

                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900/90 text-white border border-slate-700">
                    {item.category}
                  </span>

                  {item.verified && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1 shadow">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </span>
                  )}

                </div>

                {/* Listing Information */}
                <div className="p-4 space-y-3">

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="truncate pr-2">{item.provider}</span>

                    {item.reviewsCount > 0 && (
                      <span className="flex items-center gap-1 text-amber-500 font-bold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {item.rating} ({item.reviewsCount})
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Location */}
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>

                  {/* Property Details */}
                  {item.propertyDetails && (
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 dark:border-slate-800">

                      {item.propertyDetails.bedrooms !== undefined && (
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <BedDouble className="w-4 h-4 text-emerald-500" />
                          {item.propertyDetails.bedrooms} Beds
                        </div>
                      )}

                      {item.propertyDetails.bathrooms !== undefined && (
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Bath className="w-4 h-4 text-emerald-500" />
                          {item.propertyDetails.bathrooms} Baths
                        </div>
                      )}

                      {item.propertyDetails.landSize !== undefined && (
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Ruler className="w-4 h-4 text-emerald-500" />
                          {item.propertyDetails.landSize} {item.propertyDetails.landSizeUnit}
                        </div>
                      )}

                    </div>
                  )}

                  {/* Transaction Type */}
                  {item.transactionType && (
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-emerald-500" />

                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        {item.transactionType}
                      </span>

                      {item.propertyDetails?.furnishing && (
                        <span className="text-[10px] text-slate-400">
                          • {item.propertyDetails.furnishing}
                        </span>
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* Price and Inquiry */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">

                <div className="min-w-0 pr-2">
                  <span className="text-[10px] text-slate-400 block font-mono">
                    PRICE / RATE
                  </span>

                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                    {item.priceRate}
                  </span>
                </div>

                <a
                  href={`mailto:${encodeURIComponent(item.contactEmail)}?subject=${encodeURIComponent(
                    `Marketplace enquiry: ${item.title}`
                  )}`}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1 shrink-0"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Inquire
                </a>

              </div>
            </div>
          ))}

        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">

          <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-400" />

          <h3 className="font-bold text-sm text-slate-700 dark:text-slate-200">
            No marketplace listings found
          </h3>

          <p className="text-xs text-slate-500 mt-2">
            Try another search or create a new marketplace listing.
          </p>

          <button
            onClick={() => setShowNewModal(true)}
            className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
          >
            Create Listing
          </button>

        </div>
      )}

      {/* Create Listing Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">

          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-5 my-auto">

            <div className="flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10 pb-3">

              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Create Marketplace Listing
                </h3>

                <p className="text-[11px] text-slate-500 mt-1">
                  Publish an item, service, workforce or property.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowNewModal(false);
                  resetForm();
                }}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>

            </div>

            <form
              onSubmit={handleCreateListing}
              className="space-y-4 text-xs"
            >

              {/* Category */}
              <div>
                <label className={labelClass}>Marketplace Category *</label>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">

                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${category === cat
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                        }`}
                    >
                      {categoryIcons[cat]}
                      <span className="font-semibold">{cat}</span>
                    </button>
                  ))}

                </div>
              </div>

              {/* Basic Information */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                <h4 className="font-bold text-slate-800 dark:text-white">
                  Basic Information
                </h4>

                <div>
                  <label className={labelClass}>Listing Title *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a clear listing title"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Provider / Business / Owner Name *
                  </label>

                  <input
                    required
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    placeholder="Name of seller, business or service provider"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Description *</label>

                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the listing, specifications, features and other important information..."
                    className={inputClass}
                  />
                </div>

              </div>

              {/* Transaction and Pricing */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                <h4 className="font-bold text-slate-800 dark:text-white">
                  Transaction & Pricing
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <div>
                    <label className={labelClass}>Transaction Type *</label>

                    <select
                      value={transactionType}
                      onChange={(e) =>
                        setTransactionType(
                          e.target.value as MarketplaceTransactionType
                        )
                      }
                      className={inputClass}
                    >
                      {transactionOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Price (KSh) *</label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={priceAmount}
                      onChange={(e) => setPriceAmount(e.target.value)}
                      placeholder="e.g. 250000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Price Unit</label>

                    <select
                      value={priceUnit}
                      onChange={(e) => setPriceUnit(e.target.value)}
                      className={inputClass}
                    >
                      {(
                        isProperty
                          ? transactionType === 'Sale'
                            ? ['Total Price']
                            : ['per month', 'per year', 'Total Price']
                          : isEquipment
                            ? ['per hour', 'per day', 'per week', 'per month', 'Total Price']
                            : isMaterials
                              ? ['per bag', 'per tonne', 'per kg', 'per metre', 'per m³', 'per piece', 'per trip']
                              : ['per day', 'per shift', 'per week', 'per month', 'per project', 'Negotiable']
                      ).map((unitOption) => (
                        <option key={unitOption} value={unitOption}>
                          {unitOption}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Availability</label>

                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className={inputClass}
                    >
                      <option>Available</option>
                      <option>Available Immediately</option>
                      <option>Available Soon</option>
                      <option>Limited Availability</option>
                      <option>Coming Soon</option>
                      <option>On Request</option>
                    </select>
                  </div>

                </div>

              </div>

              {/* Equipment Fields */}
              {isEquipment && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                  <h4 className="font-bold text-slate-800 dark:text-white">
                    Equipment Details
                  </h4>

                  <div>
                    <label className={labelClass}>Equipment Condition</label>

                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className={inputClass}
                    >
                      <option>New</option>
                      <option>Used - Excellent</option>
                      <option>Used - Good</option>
                      <option>Used - Fair</option>
                      <option>Refurbished</option>
                    </select>
                  </div>

                </div>
              )}

              {/* Material Fields */}
              {isMaterials && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                  <h4 className="font-bold text-slate-800 dark:text-white">
                    Material & Supply Details
                  </h4>

                  <div className="grid grid-cols-2 gap-3">

                    <div>
                      <label className={labelClass}>Available Quantity</label>

                      <input
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="e.g. 500"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Quantity Unit</label>

                      <input
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        placeholder="Bags, tonnes, m³..."
                        className={inputClass}
                      />
                    </div>

                  </div>

                  <div>
                    <label className={labelClass}>Delivery Available?</label>

                    <select
                      value={deliveryAvailable}
                      onChange={(e) => setDeliveryAvailable(e.target.value)}
                      className={inputClass}
                    >
                      <option>Yes</option>
                      <option>No</option>
                      <option>On Request</option>
                    </select>
                  </div>

                </div>
              )}

              {/* Workforce and Contractor Fields */}
              {(isWorkforce || isContractor) && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                  <h4 className="font-bold text-slate-800 dark:text-white">
                    {isContractor
                      ? 'Contractor & Service Details'
                      : 'Workforce Details'}
                  </h4>

                  <div>
                    <label className={labelClass}>
                      {isContractor ? 'Service Specialization' : 'Profession / Trade'}
                    </label>

                    <input
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="e.g. Structural Engineering, Masonry, Surveying..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">

                    <div>
                      <label className={labelClass}>Experience</label>

                      <input
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="e.g. 5 years"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Team Size</label>

                      <input
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                        placeholder="e.g. 8 workers"
                        className={inputClass}
                      />
                    </div>

                  </div>

                </div>
              )}

              {/* Property Fields */}
              {isProperty && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4">

                  <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Home className="w-4 h-4 text-emerald-500" />
                    Property & Land Details
                  </h4>

                  <div>
                    <label className={labelClass}>Property Type *</label>

                    <select
                      value={propertyType}
                      onChange={(e) =>
                        setPropertyType(e.target.value as PropertyType)
                      }
                      className={inputClass}
                    >
                      {propertyTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Residential Property */}
                  {[
                    'House',
                    'Apartment',
                    'Maisonette',
                    'Bungalow',
                  ].includes(propertyType) && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                        <div>
                          <label className={labelClass}>Bedrooms</label>

                          <input
                            type="number"
                            min="0"
                            value={bedrooms}
                            onChange={(e) => setBedrooms(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Bathrooms</label>

                          <input
                            type="number"
                            min="0"
                            value={bathrooms}
                            onChange={(e) => setBathrooms(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Toilets</label>

                          <input
                            type="number"
                            min="0"
                            value={toilets}
                            onChange={(e) => setToilets(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                      </div>
                    )}

                  {/* Land Size */}
                  {[
                    'Residential Land',
                    'Commercial Land',
                    'Agricultural Land',
                    'Mixed-Use Property',
                  ].includes(propertyType) && (
                      <div className="grid grid-cols-2 gap-3">

                        <div>
                          <label className={labelClass}>Land Size</label>

                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={landSize}
                            onChange={(e) => setLandSize(e.target.value)}
                            placeholder="e.g. 0.5"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Land Size Unit</label>

                          <select
                            value={landSizeUnit}
                            onChange={(e) =>
                              setLandSizeUnit(
                                e.target.value as typeof landSizeUnit
                              )
                            }
                            className={inputClass}
                          >
                            <option>Acres</option>
                            <option>Hectares</option>
                            <option>Square Metres</option>
                          </select>
                        </div>

                      </div>
                    )}

                  {/* Commercial and Other Building Details */}
                  {[
                    'Office',
                    'Shop',
                    'Warehouse',
                    'Industrial Property',
                    'Mixed-Use Property',
                    'House',
                    'Apartment',
                    'Maisonette',
                    'Bungalow',
                  ].includes(propertyType) && (
                      <div className="grid grid-cols-2 gap-3">

                        <div>
                          <label className={labelClass}>Floor Area (m²)</label>

                          <input
                            type="number"
                            min="0"
                            value={floorArea}
                            onChange={(e) => setFloorArea(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Parking Spaces</label>

                          <input
                            type="number"
                            min="0"
                            value={parkingSpaces}
                            onChange={(e) => setParkingSpaces(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                      </div>
                    )}

                  {/* Furnishing */}
                  {[
                    'House',
                    'Apartment',
                    'Maisonette',
                    'Bungalow',
                  ].includes(propertyType) && (
                      <div>
                        <label className={labelClass}>Furnishing</label>

                        <select
                          value={furnishing}
                          onChange={(e) =>
                            setFurnishing(
                              e.target.value as typeof furnishing
                            )
                          }
                          className={inputClass}
                        >
                          <option>Unfurnished</option>
                          <option>Semi-Furnished</option>
                          <option>Furnished</option>
                        </select>
                      </div>
                    )}

                  {/* Ownership */}
                  <div className="grid grid-cols-2 gap-3">

                    <div>
                      <label className={labelClass}>Ownership Type</label>

                      <select
                        value={ownershipType}
                        onChange={(e) => setOwnershipType(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select ownership</option>
                        <option>Freehold</option>
                        <option>Leasehold</option>
                        <option>Company Owned</option>
                        <option>Individual Owner</option>
                        <option>Agent Listing</option>
                        <option>Developer Listing</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Title Deed Available?</label>

                      <select
                        value={titleDeedAvailable}
                        onChange={(e) => setTitleDeedAvailable(e.target.value)}
                        className={inputClass}
                      >
                        <option>Yes</option>
                        <option>No</option>
                        <option>Under Processing</option>
                        <option>Not Applicable</option>
                      </select>
                    </div>

                  </div>

                  {/* Agent Details */}
                  <div className="grid grid-cols-2 gap-3">

                    <div>
                      <label className={labelClass}>Agent / Contact Person</label>

                      <input
                        value={agentName}
                        onChange={(e) => setAgentName(e.target.value)}
                        placeholder="Contact person"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Agent Phone</label>

                      <input
                        value={agentPhone}
                        onChange={(e) => setAgentPhone(e.target.value)}
                        placeholder="+254..."
                        className={inputClass}
                      />
                    </div>

                  </div>

                  <div>
                    <label className={labelClass}>Property Viewing Available?</label>

                    <select
                      value={viewingAvailable}
                      onChange={(e) => setViewingAvailable(e.target.value)}
                      className={inputClass}
                    >
                      <option>Yes</option>
                      <option>No</option>
                      <option>By Appointment</option>
                    </select>
                  </div>

                </div>
              )}

              {/* Location */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                <h4 className="font-bold text-slate-800 dark:text-white">
                  Location
                </h4>

                <div className="grid grid-cols-2 gap-3">

                  <div>
                    <label className={labelClass}>County *</label>

                    <input
                      required
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      placeholder="e.g. Nyeri"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Town / Area *</label>

                    <input
                      required
                      value={town}
                      onChange={(e) => setTown(e.target.value)}
                      placeholder="e.g. Karatina"
                      className={inputClass}
                    />
                  </div>

                </div>

                <div>
                  <label className={labelClass}>Street / Estate / Specific Location</label>

                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Near town centre"
                    className={inputClass}
                  />
                </div>

              </div>

              {/* Contact Information */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">

                <h4 className="font-bold text-slate-800 dark:text-white">
                  Contact Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <div>
                    <label className={labelClass}>Phone Number *</label>

                    <input
                      required
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+254..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>

                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="contact@example.com"
                      className={inputClass}
                    />
                  </div>

                </div>

              </div>

              {/* Image */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">

                <label className={labelClass}>
                  Listing Image URL (Optional)
                </label>

                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className={inputClass}
                />

                <p className="text-[10px] text-slate-400 mt-1">
                  Image upload and multiple photo management can be added
                  through Supabase Storage.
                </p>

              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">

                <button
                  type="button"
                  onClick={() => {
                    setShowNewModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Publish Listing
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
