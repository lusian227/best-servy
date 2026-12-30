import { supabase } from '../../../lib/supabase';

import {
    ProfessionalDiscipline,
    ServiceCategory,
    ServiceCatalogItem,
    ServiceDisciplineRequirement,
    CompanyService,
    CompanyServiceMember,
    ServiceAssignmentRole,
    ServiceAssignmentRoleProposal,
    UUID,
    CreateCompanyServiceInput,
    UpdateCompanyServiceInput,
    CreateServiceAssignmentInput,
    UpdateServiceAssignmentInput,
    CreateServiceAssignmentRoleInput,
    UpdateServiceAssignmentRoleInput,
    CreateServiceRoleProposalInput,
} from '../domain/service.types';

export class ServiceRepository {

    // ======================================================
    // PROFESSIONAL DISCIPLINES
    // ======================================================

    async getProfessionalDisciplines(): Promise<ProfessionalDiscipline[]> {
        const { data, error } = await supabase
            .from('professional_disciplines')
            .select('*')
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to load professional disciplines: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description || undefined,
            parentId: row.parent_id || undefined,
            isActive: row.is_active,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    // ======================================================
    // SERVICE CATEGORIES
    // ======================================================

    async getServiceCategories(): Promise<ServiceCategory[]> {
        const { data, error } = await supabase
            .from('service_categories')
            .select('*')
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to load service categories: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description || undefined,
            parentId: row.parent_id || undefined,
            isActive: row.is_active,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    // ======================================================
    // GLOBAL SERVICE CATALOGUE
    // ======================================================

    async getServiceCatalog(): Promise<ServiceCatalogItem[]> {
        const { data, error } = await supabase
            .from('service_catalog')
            .select('*')
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to load service catalogue: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            categoryId: row.category_id || undefined,
            name: row.name,
            slug: row.slug,
            description: row.description || undefined,
            isActive: row.is_active,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    // ======================================================
    // SERVICE DISCIPLINE REQUIREMENTS
    // ======================================================

    async getDisciplineRequirements(
        serviceId?: string
    ): Promise<ServiceDisciplineRequirement[]> {
        let query = supabase
            .from('service_discipline_requirements')
            .select('*');

        if (serviceId) {
            query = query.eq('service_id', serviceId);
        }

        const { data, error } = await query.order('created_at', {
            ascending: true,
        });

        if (error) {
            throw new Error(`Failed to load discipline requirements: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            serviceId: row.service_id,
            disciplineId: row.discipline_id,
            requirementType: row.requirement_type,
            createdAt: row.created_at,
        }));
    }

    // ======================================================
    // COMPANY SERVICES
    // ======================================================

    async getCompanyServices(companyId: string): Promise<CompanyService[]> {
        if (!companyId) {
            return [];
        }

        const { data, error } = await supabase
            .from('company_services')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error(`Failed to load company services: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            companyId: row.company_id,
            serviceId: row.service_id,
            customName: row.custom_name || undefined,
            description: row.description || undefined,
            status: row.status,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }


    // ======================================================
    // CREATE COMPANY SERVICE
    // ======================================================

    async createCompanyService(
        input: CreateCompanyServiceInput
    ): Promise<CompanyService> {
        if (!input.companyId || !input.serviceId) {
            throw new Error('Company ID and service ID are required.');
        }

        const { data, error } = await supabase
            .from('company_services')
            .insert({
                company_id: input.companyId,
                service_id: input.serviceId,
                custom_name: input.customName?.trim() || null,
                description: input.description?.trim() || null,
                status: input.status || 'draft',
            })
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to create company service: ${error.message}`);
        }

        return {
            id: data.id,
            companyId: data.company_id,
            serviceId: data.service_id,
            customName: data.custom_name || undefined,
            description: data.description || undefined,
            status: data.status,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
        };
    }

    // ======================================================
    // UPDATE COMPANY SERVICE
    // ======================================================

    async updateCompanyService(
        companyId: string,
        serviceId: string,
        input: UpdateCompanyServiceInput
    ): Promise<CompanyService> {
        if (!companyId || !serviceId) {
            throw new Error('Company ID and service ID are required.');
        }

        const updates: {
            custom_name?: string | null;
            description?: string | null;
            status?: 'draft' | 'active' | 'suspended' | 'archived';
            updated_at: string;
        } = {
            updated_at: new Date().toISOString(),
        };

        if (input.customName !== undefined) {
            updates.custom_name = input.customName.trim() || null;
        }

        if (input.description !== undefined) {
            updates.description = input.description.trim() || null;
        }

        if (input.status !== undefined) {
            updates.status = input.status;
        }

        if (Object.keys(updates).length === 1) {
            throw new Error('No changes supplied for company service.');
        }

        const { data, error } = await supabase
            .from('company_services')
            .update(updates)
            .eq('company_id', companyId)
            .eq('id', serviceId)
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to update company service: ${error.message}`);
        }

        return {
            id: data.id,
            companyId: data.company_id,
            serviceId: data.service_id,
            customName: data.custom_name || undefined,
            description: data.description || undefined,
            status: data.status,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
        };
    }

    // ======================================================
    // DELETE COMPANY SERVICE
    // ======================================================

    async deleteCompanyService(
        companyId: string,
        serviceId: string
    ): Promise<void> {
        if (!companyId || !serviceId) {
            throw new Error('Company ID and service ID are required.');
        }

        const { data, error } = await supabase
            .from('company_services')
            .delete()
            .eq('company_id', companyId)
            .eq('id', serviceId)
            .select('id')
            .maybeSingle();

        if (error) {
            throw new Error(`Failed to delete company service: ${error.message}`);
        }

        if (!data) {
            throw new Error(
                'Company service was not found or could not be deleted.'
            );
        }
    }

    // ======================================================
    // GET COMPANY SERVICE MEMBERS
    // ======================================================

    async getCompanyServiceMembers(
        companyId: string,
        companyServiceId?: string
    ): Promise<CompanyServiceMember[]> {
        if (!companyId) {
            return [];
        }

        let query = supabase
            .from('company_service_members')
            .select('*')
            .eq('company_id', companyId);

        if (companyServiceId) {
            query = query.eq('company_service_id', companyServiceId);
        }

        const { data, error } = await query.order('assigned_at', {
            ascending: false,
        });

        if (error) {
            throw new Error(`Failed to load service members: ${error.message}`);
        }

        return (data || []).map((row) => ({
            id: row.id,
            companyId: row.company_id,
            companyServiceId: row.company_service_id,
            companyMemberId: row.company_member_id,
            assignmentRoleId: row.assignment_role_id || undefined,
            legacyAssignmentRole: row.assignment_role || undefined,
            isActive: row.is_active,
            assignedAt: row.assigned_at,
        }));
    }

    // ======================================================
    // CREATE SERVICE MEMBER ASSIGNMENT
    // ======================================================

    async createServiceAssignment(
        input: CreateServiceAssignmentInput
    ): Promise<CompanyServiceMember> {
        if (
            !input.companyId ||
            !input.companyServiceId ||
            !input.companyMemberId
        ) {
            throw new Error(
                'Company, service and company member IDs are required.'
            );
        }

        const { data, error } = await supabase
            .from('company_service_members')
            .insert({
                company_id: input.companyId,
                company_service_id: input.companyServiceId,
                company_member_id: input.companyMemberId,
                assignment_role_id: input.assignmentRoleId || null,
            })
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to create service assignment: ${error.message}`);
        }

        return {
            id: data.id,
            companyId: data.company_id,
            companyServiceId: data.company_service_id,
            companyMemberId: data.company_member_id,
            assignmentRoleId: data.assignment_role_id || undefined,
            legacyAssignmentRole: data.assignment_role || undefined,
            isActive: data.is_active,
            assignedAt: data.assigned_at,
        };
    }

    // ======================================================
    // UPDATE SERVICE MEMBER ASSIGNMENT
    // ======================================================

    async updateServiceAssignment(
        companyId: string,
        assignmentId: string,
        input: UpdateServiceAssignmentInput
    ): Promise<CompanyServiceMember> {
        if (!companyId || !assignmentId) {
            throw new Error('Company ID and assignment ID are required.');
        }

        const updates: {
            assignment_role_id?: string | null;
            is_active?: boolean;
        } = {};

        if (input.assignmentRoleId !== undefined) {
            updates.assignment_role_id = input.assignmentRoleId || null;
        }

        if (input.isActive !== undefined) {
            updates.is_active = input.isActive;
        }

        if (Object.keys(updates).length === 0) {
            throw new Error('No changes supplied for service assignment.');
        }

        const { data, error } = await supabase
            .from('company_service_members')
            .update(updates)
            .eq('company_id', companyId)
            .eq('id', assignmentId)
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to update service assignment: ${error.message}`);
        }

        return {
            id: data.id,
            companyId: data.company_id,
            companyServiceId: data.company_service_id,
            companyMemberId: data.company_member_id,
            assignmentRoleId: data.assignment_role_id || undefined,
            legacyAssignmentRole: data.assignment_role || undefined,
            isActive: data.is_active,
            assignedAt: data.assigned_at,
        };
    }

    // ======================================================
    // DELETE SERVICE MEMBER ASSIGNMENT
    // ======================================================

    async deleteServiceAssignment(
        companyId: UUID,
        assignmentId: UUID
    ): Promise<void> {
        if (!companyId || !assignmentId) {
            throw new Error('Company ID and assignment ID are required.');
        }

        const { data, error } = await supabase
            .from('company_service_members')
            .delete()
            .eq('company_id', companyId)
            .eq('id', assignmentId)
            .select('id')
            .maybeSingle();

        if (error) {
            throw new Error(
                `Failed to delete service assignment: ${error.message}`
            );
        }

        if (!data) {
            throw new Error(
                'Service assignment was not found or could not be deleted.'
            );
        }
    }


    // ======================================================
    // GET SERVICE ASSIGNMENT ROLES
    // ======================================================

    async getServiceAssignmentRoles(
        companyId: string
    ): Promise<ServiceAssignmentRole[]> {
        if (!companyId) {
            return [];
        }

        const { data, error } = await supabase
            .from('service_assignment_roles')
            .select('*')
            .or(`scope.eq.global,and(scope.eq.company,company_id.eq.${companyId})`)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(
                `Failed to load service assignment roles: ${error.message}`
            );
        }

        return (data || []).map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description || undefined,
            scope: row.scope,
            companyId: row.company_id || undefined,
            isActive: row.is_active,
            createdBy: row.created_by || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    // ======================================================
    // CREATE COMPANY SERVICE ASSIGNMENT ROLE
    // ======================================================

    async createServiceAssignmentRole(
        input: CreateServiceAssignmentRoleInput
    ): Promise<ServiceAssignmentRole> {
        if (!input.companyId || !input.createdBy) {
            throw new Error('Company ID and creator ID are required.');
        }

        const name = input.name.trim();
        const slug = input.slug.trim().toLowerCase();

        if (!name || !slug) {
            throw new Error('Role name and slug are required.');
        }

        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            throw new Error(
                'Role slug must contain lowercase letters, numbers and hyphens only.'
            );
        }

        const { data, error } = await supabase
            .from('service_assignment_roles')
            .insert({
                name,
                slug,
                description: input.description?.trim() || null,
                scope: 'company',
                company_id: input.companyId,
                created_by: input.createdBy,
                is_active: true,
            })
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to create service assignment role: ${error.message}`);
        }

        return {
            id: data.id,
            name: data.name,
            slug: data.slug,
            description: data.description || undefined,
            scope: data.scope,
            companyId: data.company_id || undefined,
            isActive: data.is_active,
            createdBy: data.created_by || undefined,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
        };
    }

    // ======================================================
    // CREATE SERVICE ASSIGNMENT ROLE PROPOSAL
    // ======================================================

    async createServiceRoleProposal(
        input: CreateServiceRoleProposalInput
    ): Promise<ServiceAssignmentRoleProposal> {
        if (!input.companyId || !input.submittedBy) {
            throw new Error('Company ID and submitter ID are required.');
        }

        const proposedName = input.proposedName.trim();
        const proposedSlug = input.proposedSlug.trim().toLowerCase();
        const proposalReason = input.proposalReason.trim();

        if (!proposedName || !proposedSlug || !proposalReason) {
            throw new Error(
                'Proposed role name, slug and reason are required.'
            );
        }

        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(proposedSlug)) {
            throw new Error(
                'Proposed role slug must contain lowercase letters, numbers and hyphens only.'
            );
        }

        const { data, error } = await supabase
            .from('service_assignment_role_proposals')
            .insert({
                company_id: input.companyId,
                proposed_name: proposedName,
                proposed_slug: proposedSlug,
                proposed_description:
                    input.proposedDescription?.trim() || null,
                proposal_reason: proposalReason,
                submitted_by: input.submittedBy,
            })
            .select('*')
            .single();

        if (error) {
            throw new Error(
                `Failed to submit service role proposal: ${error.message}`
            );
        }

        return {
            id: data.id,
            companyId: data.company_id,
            proposedName: data.proposed_name,
            proposedSlug: data.proposed_slug,
            proposedDescription:
                data.proposed_description || undefined,
            proposalReason: data.proposal_reason,
            submittedBy: data.submitted_by,
            status: data.status,
            reviewedBy: data.reviewed_by || undefined,
            reviewedAt: data.reviewed_at || undefined,
            reviewNotes: data.review_notes || undefined,
            approvedRoleId: data.approved_role_id || undefined,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
        };
    }

    // ======================================================
    // GET COMPANY SERVICE ROLE PROPOSALS
    // ======================================================

    async getServiceRoleProposals(
        companyId: string
    ): Promise<ServiceAssignmentRoleProposal[]> {
        if (!companyId) {
            return [];
        }

        const { data, error } = await supabase
            .from('service_assignment_role_proposals')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error(
                `Failed to load service role proposals: ${error.message}`
            );
        }

        return (data || []).map((row) => ({
            id: row.id,
            companyId: row.company_id,
            proposedName: row.proposed_name,
            proposedSlug: row.proposed_slug,
            proposedDescription: row.proposed_description || undefined,
            proposalReason: row.proposal_reason,
            submittedBy: row.submitted_by,
            status: row.status,
            reviewedBy: row.reviewed_by || undefined,
            reviewedAt: row.reviewed_at || undefined,
            reviewNotes: row.review_notes || undefined,
            approvedRoleId: row.approved_role_id || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    // ======================================================
    // UPDATE SERVICE ASSIGNMENT ROLE
    // ======================================================

    async updateServiceAssignmentRole(
        companyId: string,
        roleId: string,
        input: UpdateServiceAssignmentRoleInput
    ): Promise<ServiceAssignmentRole> {
        if (!companyId || !roleId) {
            throw new Error('Company ID and role ID are required.');
        }

        const updates: {
            name?: string;
            slug?: string;
            description?: string | null;
            is_active?: boolean;
            updated_at: string;
        } = {
            updated_at: new Date().toISOString(),
        };

        if (input.name !== undefined) {
            const name = input.name.trim();

            if (!name) {
                throw new Error('Role name cannot be empty.');
            }

            updates.name = name;
        }

        if (input.slug !== undefined) {
            const slug = input.slug.trim().toLowerCase();

            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
                throw new Error('Role slug must contain lowercase letters, numbers and hyphens only.');
            }

            updates.slug = slug;
        }

        if (input.description !== undefined) {
            updates.description = input.description.trim() || null;
        }

        if (input.isActive !== undefined) {
            updates.is_active = input.isActive;
        }

        if (Object.keys(updates).length === 1) {
            throw new Error('No changes supplied for service assignment role.');
        }

        const { data, error } = await supabase
            .from('service_assignment_roles')
            .update(updates)
            .eq('scope', 'company')
            .eq('company_id', companyId)
            .eq('id', roleId)
            .select('*')
            .single();

        if (error) {
            throw new Error(`Failed to update service assignment role: ${error.message}`);
        }

        return {
            id: data.id,
            name: data.name,
            slug: data.slug,
            description: data.description || undefined,
            scope: data.scope,
            companyId: data.company_id || undefined,
            isActive: data.is_active,
            createdBy: data.created_by || undefined,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
        };
    }

    // ======================================================
    // DELETE SERVICE ASSIGNMENT ROLE
    // ======================================================

    async deleteServiceAssignmentRole(
        companyId: string,
        roleId: string
    ): Promise<void> {
        if (!companyId || !roleId) {
            throw new Error('Company ID and role ID are required.');
        }

        const { data, error } = await supabase
            .from('service_assignment_roles')
            .delete()
            .eq('scope', 'company')
            .eq('company_id', companyId)
            .eq('id', roleId)
            .select('id')
            .maybeSingle();

        if (error) {
            throw new Error(
                `Failed to delete service assignment role: ${error.message}`
            );
        }

        if (!data) {
            throw new Error(
                'Service assignment role was not found or could not be deleted.'
            );
        }
    }

    // ======================================================
    // GET PENDING SERVICE ROLE PROPOSALS
    // ======================================================

    async getPendingServiceRoleProposals():
        Promise<ServiceAssignmentRoleProposal[]> {

        const { data, error } = await supabase
            .from('service_assignment_role_proposals')
            .select('*')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            throw new Error(
                `Failed to load pending service role proposals: ${error.message}`
            );
        }

        return (data || []).map((row) => ({
            id: row.id,
            companyId: row.company_id,
            proposedName: row.proposed_name,
            proposedSlug: row.proposed_slug,
            proposedDescription: row.proposed_description || undefined,
            proposalReason: row.proposal_reason,
            submittedBy: row.submitted_by,
            status: row.status,
            reviewedBy: row.reviewed_by || undefined,
            reviewedAt: row.reviewed_at || undefined,
            reviewNotes: row.review_notes || undefined,
            approvedRoleId: row.approved_role_id || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }
    // ======================================================
    // REVIEW SERVICE ASSIGNMENT ROLE PROPOSAL
    // ======================================================

    async reviewServiceAssignmentRoleProposal(
        proposalId: string,
        decision: 'approved' | 'rejected',
        reviewNotes?: string
    ): Promise<string | null> {
        if (!proposalId) {
            throw new Error('Proposal ID is required.');
        }

        if (decision === 'rejected' && !reviewNotes?.trim()) {
            throw new Error(
                'Review notes are required when rejecting a proposal.'
            );
        }

        const { data, error } = await supabase.rpc(
            'review_service_assignment_role_proposal',
            {
                p_proposal_id: proposalId,
                p_decision: decision,
                p_review_notes: reviewNotes?.trim() || null,
            }
        );

        if (error) {
            throw new Error(
                `Failed to review service role proposal: ${error.message}`
            );
        }

        return data;
    }
}

