
import { create } from 'zustand';

import { ServiceRepository } from '../repositories/ServiceRepository';

import {
    ProfessionalDiscipline,
    ServiceCategory,
    ServiceCatalogItem,
    ServiceDisciplineRequirement,
    CompanyService,
    CompanyServiceMember,
    ServiceAssignmentRole,
    ServiceAssignmentRoleProposal,
    CreateCompanyServiceInput,
    UpdateCompanyServiceInput,
    CreateServiceAssignmentInput,
    UpdateServiceAssignmentInput,
    CreateServiceAssignmentRoleInput,
    UpdateServiceAssignmentRoleInput,
    CreateServiceRoleProposalInput,
    ReviewServiceRoleProposalInput,
} from '../domain/service.types';

import { useCompanyStore } from '../../../stores/companyStore';

const serviceRepo = new ServiceRepository();

interface ServiceStore {
    // Global service data
    disciplines: ProfessionalDiscipline[];
    categories: ServiceCategory[];
    catalog: ServiceCatalogItem[];
    disciplineRequirements: ServiceDisciplineRequirement[];

    // Company-specific service data
    companyServices: CompanyService[];
    serviceMembers: CompanyServiceMember[];
    assignmentRoles: ServiceAssignmentRole[];
    roleProposals: ServiceAssignmentRoleProposal[];
    pendingRoleProposals: ServiceAssignmentRoleProposal[];

    // State
    loading: boolean;
    globalLoading: boolean;
    companyLoading: boolean;
    error: string | null;

    // Actions
    loadGlobalData: () => Promise<void>;
    loadCompanyData: (companyId: string) => Promise<void>;

    createCompanyService: (
        input: CreateCompanyServiceInput
    ) => Promise<CompanyService>;

    updateCompanyService: (
        companyId: string,
        serviceId: string,
        input: UpdateCompanyServiceInput
    ) => Promise<CompanyService>;

    deleteCompanyService: (
        companyId: string,
        serviceId: string
    ) => Promise<void>;

    createServiceAssignment: (
        input: CreateServiceAssignmentInput
    ) => Promise<CompanyServiceMember>;

    updateServiceAssignment: (
        companyId: string,
        assignmentId: string,
        input: UpdateServiceAssignmentInput
    ) => Promise<CompanyServiceMember>;

    deleteServiceAssignment: (companyId: string, assignmentId: string) => Promise<void>;

    // Assignment role management
    createServiceAssignmentRole: (input: CreateServiceAssignmentRoleInput) => Promise<ServiceAssignmentRole>;
    updateServiceAssignmentRole: (companyId: string, roleId: string, input: UpdateServiceAssignmentRoleInput) => Promise<ServiceAssignmentRole>;
    deleteServiceAssignmentRole: (companyId: string, roleId: string) => Promise<void>;

    // Role proposals
    createServiceRoleProposal: (input: CreateServiceRoleProposalInput) => Promise<ServiceAssignmentRoleProposal>;
    reviewServiceRoleProposal: (input: ReviewServiceRoleProposalInput) => Promise<string | null>;

    loadPendingRoleProposals: () => Promise<void>;
    clearCompanyData: () => void;
    clearError: () => void;
}

let companyRequestId = 0;

export const useServiceStore = create<ServiceStore>((set, get) => ({
    // ======================================================
    // INITIAL STATE
    // ======================================================

    disciplines: [],
    categories: [],
    catalog: [],
    disciplineRequirements: [],

    companyServices: [],
    serviceMembers: [],
    assignmentRoles: [],
    roleProposals: [],
    pendingRoleProposals: [],

    loading: false,
    globalLoading: false,
    companyLoading: false,
    error: null,

    // ======================================================
    // LOAD GLOBAL SERVICE DATA
    // ======================================================

    loadGlobalData: async () => {
        set({
            globalLoading: true,
            error: null,
        });

        try {
            const [
                disciplines,
                categories,
                catalog,
                disciplineRequirements,
            ] = await Promise.all([
                serviceRepo.getProfessionalDisciplines(),
                serviceRepo.getServiceCategories(),
                serviceRepo.getServiceCatalog(),
                serviceRepo.getDisciplineRequirements(),
            ]);

            set({
                disciplines,
                categories,
                catalog,
                disciplineRequirements,
                globalLoading: false,
                error: null,
            });
        } catch (error) {
            set({
                globalLoading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load global service data',
            });
        }
    },

    // ======================================================
    // LOAD COMPANY SERVICE DATA
    // ======================================================

    loadCompanyData: async (companyId: string) => {
        if (!companyId) {
            get().clearCompanyData();
            return;
        }

        const requestId = ++companyRequestId;

        set({
            companyLoading: true,
            loading: true,
            error: null,
            companyServices: [],
            serviceMembers: [],
            assignmentRoles: [],
            roleProposals: [],
        });
        try {
            const [
                companyServices,
                serviceMembers,
                assignmentRoles,
                roleProposals,
            ] = await Promise.all([
                serviceRepo.getCompanyServices(companyId),
                serviceRepo.getCompanyServiceMembers(companyId),
                serviceRepo.getServiceAssignmentRoles(companyId),
                serviceRepo.getServiceRoleProposals(companyId),
            ]);

            // Ignore results from an older request or previous company.
            if (
                requestId !== companyRequestId ||
                useCompanyStore.getState().activeCompanyId !== companyId
            ) {
                return;
            }

            set({
                companyServices,
                serviceMembers,
                assignmentRoles,
                roleProposals,
                companyLoading: false,
                loading: false,
                error: null,
            });
        } catch (error) {
            if (
                requestId !== companyRequestId ||
                useCompanyStore.getState().activeCompanyId !== companyId
            ) {
                return;
            }

            set({
                companyLoading: false,
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load company service data',
            });
        }
    },

    // ======================================================
    // CREATE COMPANY SERVICE
    // ======================================================

    createCompanyService: async (input) => {
        set({ error: null });

        try {
            const newService =
                await serviceRepo.createCompanyService(input);

            // Only update the currently active company's data.
            if (
                useCompanyStore.getState().activeCompanyId === input.companyId
            ) {
                set((state) => ({
                    companyServices: [
                        newService,
                        ...state.companyServices,
                    ],
                    error: null,
                }));
            }

            return newService;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to create company service';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // UPDATE COMPANY SERVICE
    // ======================================================

    updateCompanyService: async (companyId, serviceId, input) => {
        set({ error: null });

        try {
            const updatedService =
                await serviceRepo.updateCompanyService(
                    companyId,
                    serviceId,
                    input
                );

            if (
                useCompanyStore.getState().activeCompanyId === companyId
            ) {
                set((state) => ({
                    companyServices: state.companyServices.map((service) =>
                        service.id === serviceId
                            ? updatedService
                            : service
                    ),
                    error: null,
                }));
            }

            return updatedService;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to update company service';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // DELETE COMPANY SERVICE
    // ======================================================

    deleteCompanyService: async (companyId, serviceId) => {
        set({ error: null });

        try {
            await serviceRepo.deleteCompanyService(
                companyId,
                serviceId
            );

            if (
                useCompanyStore.getState().activeCompanyId === companyId
            ) {
                set((state) => ({
                    companyServices: state.companyServices.filter(
                        (service) => service.id !== serviceId
                    ),
                    error: null,
                }));
            }
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to delete company service';

            set({ error: message });
            throw error;

        }
    },

    // ======================================================
    // CREATE SERVICE ASSIGNMENT
    // ======================================================

    createServiceAssignment: async (input) => {
        set({ error: null });

        try {
            const newAssignment =
                await serviceRepo.createServiceAssignment(input);

            if (
                useCompanyStore.getState().activeCompanyId === input.companyId
            ) {
                set((state) => ({
                    serviceMembers: [
                        newAssignment,
                        ...state.serviceMembers,
                    ],
                    error: null,
                }));
            }

            return newAssignment;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to create service assignment';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // UPDATE SERVICE ASSIGNMENT
    // ======================================================

    updateServiceAssignment: async (companyId, assignmentId, input) => {
        set({ error: null });

        try {
            const updatedAssignment =
                await serviceRepo.updateServiceAssignment(
                    companyId,
                    assignmentId,
                    input
                );

            if (
                useCompanyStore.getState().activeCompanyId === companyId
            ) {
                set((state) => ({
                    serviceMembers: state.serviceMembers.map((member) =>
                        member.id === assignmentId
                            ? updatedAssignment
                            : member
                    ),
                    error: null,
                }));
            }

            return updatedAssignment;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to update service assignment';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // DELETE SERVICE ASSIGNMENT
    // ======================================================

    deleteServiceAssignment: async (companyId, assignmentId) => {
        set({ error: null });

        try {
            await serviceRepo.deleteServiceAssignment(
                companyId,
                assignmentId
            );

            if (
                useCompanyStore.getState().activeCompanyId === companyId
            ) {
                set((state) => ({
                    serviceMembers: state.serviceMembers.filter(
                        (member) => member.id !== assignmentId
                    ),
                    error: null,
                }));
            }
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to delete service assignment';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // ASSIGNMENT ROLE MANAGEMENT
    // ======================================================

    createServiceAssignmentRole: async (input) => {
        try {
            const newRole = await serviceRepo.createServiceAssignmentRole(input);

            const activeCompanyId = useCompanyStore.getState().activeCompanyId;

            if (activeCompanyId === input.companyId) {
                set((state) => ({
                    assignmentRoles: [newRole, ...state.assignmentRoles],
                }));
            }

            return newRole;
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to create service assignment role',
            });

            throw error;
        }
    },

    updateServiceAssignmentRole: async (companyId, roleId, input) => {
        try {
            const updatedRole = await serviceRepo.updateServiceAssignmentRole(
                companyId,
                roleId,
                input
            );

            const activeCompanyId = useCompanyStore.getState().activeCompanyId;

            if (activeCompanyId === companyId) {
                set((state) => ({
                    assignmentRoles: state.assignmentRoles.map((role) =>
                        role.id === roleId ? updatedRole : role
                    ),
                }));
            }

            return updatedRole;
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to update service assignment role',
            });

            throw error;
        }
    },

    deleteServiceAssignmentRole: async (companyId, roleId) => {
        try {
            await serviceRepo.deleteServiceAssignmentRole(companyId, roleId);

            const activeCompanyId = useCompanyStore.getState().activeCompanyId;

            if (activeCompanyId === companyId) {
                set((state) => ({
                    assignmentRoles: state.assignmentRoles.filter(
                        (role) => role.id !== roleId
                    ),
                }));
            }
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to delete service assignment role',
            });

            throw error;
        }
    },

    // ======================================================
    // ROLE PROPOSALS
    // ======================================================

    createServiceRoleProposal: async (input) => {
        try {
            const newProposal = await serviceRepo.createServiceRoleProposal(input);

            const activeCompanyId = useCompanyStore.getState().activeCompanyId;

            if (activeCompanyId === input.companyId) {
                set((state) => ({
                    roleProposals: [newProposal, ...state.roleProposals],
                }));
            }

            return newProposal;
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to create service role proposal',
            });

            throw error;
        }
    },

    reviewServiceRoleProposal: async (input) => {
        try {
            const approvedRoleId = await serviceRepo.reviewServiceAssignmentRoleProposal(
                input.proposalId,
                input.decision,
                input.reviewNotes
            );

            // Refresh proposal data after review.
            await get().loadPendingRoleProposals();

            const activeCompanyId = useCompanyStore.getState().activeCompanyId;

            if (activeCompanyId) {
                await get().loadCompanyData(activeCompanyId);
            }

            return approvedRoleId;
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to review service role proposal',
            });

            throw error;
        }
    },

    // ======================================================
    // LOAD PENDING ROLE PROPOSALS

    loadPendingRoleProposals: async () => {
        try {
            const pendingRoleProposals =
                await serviceRepo.getPendingServiceRoleProposals();

            set({
                pendingRoleProposals,
                error: null,
            });
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load pending service role proposals',
            });
        }
    },

    // ======================================================
    // CLEAR COMPANY-SPECIFIC DATA
    // ======================================================

    clearCompanyData: () => {
        companyRequestId++;

        set({
            companyServices: [],
            serviceMembers: [],
            assignmentRoles: [],
            roleProposals: [],
            companyLoading: false,
            loading: false,
            error: null,
        });
    },

    // ======================================================
    // CLEAR ERROR
    // ======================================================

    clearError: () => {
        set({ error: null });
    },
}));