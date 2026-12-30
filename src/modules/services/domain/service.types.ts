
/**
 * EngineerOS — Services Domain Types
 *
 * Global service catalogue, company offerings,
 * professional disciplines and service assignments.
 */

// ======================================================
// SHARED TYPES
// ======================================================

export type UUID = string;


// ======================================================
// PROFESSIONAL DISCIPLINES
// ======================================================

export interface ProfessionalDiscipline {
    id: UUID;
    name: string;
    slug: string;
    description?: string;
    parentId?: UUID;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// SERVICE CATEGORIES
// ======================================================

export interface ServiceCategory {
    id: UUID;
    name: string;
    slug: string;
    description?: string;
    parentId?: UUID;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// GLOBAL SERVICE CATALOGUE
// ======================================================

export interface ServiceCatalogItem {
    id: UUID;
    categoryId?: UUID;
    name: string;
    slug: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// SERVICE DISCIPLINE REQUIREMENTS
// ======================================================

export type DisciplineRequirementType =
    | 'required'
    | 'recommended'
    | 'related';

export interface ServiceDisciplineRequirement {
    id: UUID;
    serviceId: UUID;
    disciplineId: UUID;
    requirementType: DisciplineRequirementType;
    createdAt: string;
}

// ======================================================
// COMPANY SERVICES
// ======================================================

export type CompanyServiceStatus =
    | 'draft'
    | 'active'
    | 'suspended'
    | 'archived';

export interface CompanyService {
    id: UUID;
    companyId: UUID;
    serviceId: UUID;
    customName?: string;
    description?: string;
    status: CompanyServiceStatus;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// SERVICE ASSIGNMENT ROLES
// ======================================================

export type ServiceAssignmentRoleScope =
    | 'global'
    | 'company';

export interface ServiceAssignmentRole {
    id: UUID;
    name: string;
    slug: string;
    description?: string;
    scope: ServiceAssignmentRoleScope;
    companyId?: UUID;
    isActive: boolean;
    createdBy?: UUID;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// COMPANY SERVICE MEMBERS
// ======================================================

export interface CompanyServiceMember {
    id: UUID;
    companyId: UUID;
    companyServiceId: UUID;
    companyMemberId: UUID;
    assignmentRoleId?: UUID;
    assignmentRole?: ServiceAssignmentRole;
    legacyAssignmentRole?: string;
    isActive: boolean;
    assignedAt: string;
}

// ======================================================
// ROLE PROPOSALS
// ======================================================

export type ServiceAssignmentRoleProposalStatus =
    | 'pending'
    | 'approved'
    | 'rejected';

export interface ServiceAssignmentRoleProposal {
    id: UUID;
    companyId: UUID;
    proposedName: string;
    proposedSlug: string;
    proposedDescription?: string;
    proposalReason: string;
    submittedBy: UUID;
    status: ServiceAssignmentRoleProposalStatus;
    reviewedBy?: UUID;
    reviewedAt?: string;
    reviewNotes?: string;
    approvedRoleId?: UUID;
    createdAt: string;
    updatedAt: string;
}

// ======================================================
// INPUT TYPES
// ======================================================

export interface CreateCompanyServiceInput {
    companyId: UUID;
    serviceId: UUID;
    customName?: string;
    description?: string;
    status?: CompanyServiceStatus;
}

export interface UpdateCompanyServiceInput {
    customName?: string;
    description?: string;
    status?: CompanyServiceStatus;
}

export interface CreateServiceAssignmentInput {
    companyId: UUID;
    companyServiceId: UUID;
    companyMemberId: UUID;
    assignmentRoleId?: UUID;
}

export interface UpdateServiceAssignmentInput {
    assignmentRoleId?: UUID;
    isActive?: boolean;
}

export interface CreateServiceRoleProposalInput {
    companyId: UUID;
    proposedName: string;
    proposedSlug: string;
    proposedDescription?: string;
    proposalReason: string;
    submittedBy: UUID;
}

// ======================================================
// SERVICE ASSIGNMENT ROLE INPUTS
// ======================================================

export interface CreateServiceAssignmentRoleInput {
    companyId: UUID;
    name: string;
    slug: string;
    description?: string;
    createdBy: UUID;
}

export interface UpdateServiceAssignmentRoleInput {
    name?: string;
    slug?: string;
    description?: string;
    isActive?: boolean;
}

export interface ReviewServiceRoleProposalInput {
    proposalId: UUID;
    decision: 'approved' | 'rejected';
    reviewNotes?: string;
}