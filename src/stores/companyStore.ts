// src/stores/companyStore.ts

import { create } from 'zustand';

import {
    Company,
    CompanyMember,
    CompanyWorkspace,
    CompanyActivity,
    CompanyMetrics,
} from '../types/company';

import { CompanyRepository } from '../repositories/CompanyRepository';

const companyRepo = new CompanyRepository();

interface CompanyStore {
    companies: Company[];
    activeCompanyId: string | null;
    company: Company | null;
    members: CompanyMember[];
    workspaces: CompanyWorkspace[];
    activity: CompanyActivity[];
    metrics: CompanyMetrics | null;
    loading: boolean;
    error: string | null;

    loadAll: () => Promise<void>;
    loadCompanies: () => Promise<void>;
    loadCompany: (companyId: string) => Promise<void>;
    loadMembers: () => Promise<void>;
    loadWorkspaces: () => Promise<void>;
    loadActivity: () => Promise<void>;
    loadMetrics: () => Promise<void>;

    switchCompany: (companyId: string) => Promise<void>;

    createCompany: (
        company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>
    ) => Promise<void>;

    updateCompany: (company: Company) => Promise<void>;

    addMember: (
        member: Omit<CompanyMember, 'id' | 'companyId'>
    ) => Promise<void>;

    removeMember: (memberId: string) => Promise<void>;

    addActivity: (
        type: CompanyActivity['type'],
        message: string,
        metadata?: Record<string, any>
    ) => Promise<void>;
}

export const useCompanyStore = create<CompanyStore>((set, get) => ({

    companies: [],
    activeCompanyId: null,
    company: null,
    members: [],
    workspaces: [],
    activity: [],
    metrics: null,
    loading: false,
    error: null,

    // ======================================================
    // LOAD ALL COMPANY DATA
    // ======================================================

    loadAll: async () => {
        set({ loading: true, error: null });

        try {
            const companies = await companyRepo.getCompanies();

            let activeCompanyId = localStorage.getItem(
                'engineeros_active_company_v2'
            );

            if (
                !activeCompanyId ||
                !companies.some((company) => company.id === activeCompanyId)
            ) {
                activeCompanyId = companies[0]?.id || null;
            }

            if (!activeCompanyId) {
                localStorage.removeItem('engineeros_active_company_v2');

                set({
                    companies,
                    activeCompanyId: null,
                    company: null,
                    members: [],
                    workspaces: [],
                    activity: [],
                    metrics: null,
                    loading: false,
                    error: null,
                });

                return;
            }

            localStorage.setItem(
                'engineeros_active_company_v2',
                activeCompanyId
            );

            const company = await companyRepo.getCompany(activeCompanyId);

            if (!company) {
                throw new Error('The selected company could not be found.');
            }

            await companyRepo.ensureWorkspace(activeCompanyId);

            const [
                workspaces,
                members,
                activity,
                metrics,
            ] = await Promise.all([
                companyRepo.getWorkspaces(activeCompanyId),
                companyRepo.getMembers(activeCompanyId),
                companyRepo.getActivity(activeCompanyId),
                companyRepo.getMetrics(activeCompanyId),
            ]);

            set({
                companies,
                activeCompanyId,
                company,
                workspaces,
                members,
                activity,
                metrics,
                loading: false,
                error: null,
            });

            console.log('[CompanyStore] Company data loaded from Supabase.');

        } catch (error) {
            console.error('[CompanyStore] loadAll failed:', error);

            set({
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load company data',
            });
        }
    },

    // ======================================================
    // LOAD COMPANIES
    // ======================================================

    loadCompanies: async () => {
        try {
            set({ loading: true, error: null });

            const companies = await companyRepo.getCompanies();

            set({
                companies,
                loading: false,
                error: null,
            });
        } catch (error) {
            set({
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load companies',
            });
        }
    },

    // ======================================================
    // LOAD ONE COMPANY
    // ======================================================

    loadCompany: async (companyId: string) => {
        try {
            set({ loading: true, error: null });

            const company = await companyRepo.getCompany(companyId);

            set({
                company,
                loading: false,
                error: null,
            });
        } catch (error) {
            set({
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load company',
            });
        }
    },

    // ======================================================
    // LOAD MEMBERS
    // ======================================================

    loadMembers: async () => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) {
                set({ members: [] });
                return;
            }

            const members = await companyRepo.getMembers(companyId);

            set({ members, error: null });
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load members',
            });
        }
    },

    // ======================================================
    // LOAD WORKSPACES
    // ======================================================

    loadWorkspaces: async () => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) {
                set({ workspaces: [] });
                return;
            }

            const workspaces = await companyRepo.getWorkspaces(companyId);

            set({ workspaces, error: null });
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load workspaces',
            });
        }
    },

    // ======================================================
    // LOAD ACTIVITY
    // ======================================================

    loadActivity: async () => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) {
                set({ activity: [] });
                return;
            }

            const activity = await companyRepo.getActivity(companyId);

            set({ activity, error: null });
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load activity',
            });
        }
    },

    // ======================================================
    // LOAD METRICS
    // ======================================================

    loadMetrics: async () => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) {
                set({ metrics: null });
                return;
            }

            const metrics = await companyRepo.getMetrics(companyId);

            set({ metrics, error: null });
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to load metrics',
            });
        }
    },

    // ======================================================
    // SWITCH COMPANY
    // ======================================================

    switchCompany: async (companyId: string) => {
        const exists = get().companies.some(
            (company) => company.id === companyId
        );

        if (!exists) {
            set({ error: 'You do not have access to this company.' });
            return;
        }

        set({ loading: true, error: null });

        try {
            const company = await companyRepo.getCompany(companyId);

            if (!company) {
                throw new Error('Company not found or access denied.');
            }

            await companyRepo.ensureWorkspace(companyId);

            const [
                workspaces,
                members,
                activity,
                metrics,
            ] = await Promise.all([
                companyRepo.getWorkspaces(companyId),
                companyRepo.getMembers(companyId),
                companyRepo.getActivity(companyId),
                companyRepo.getMetrics(companyId),
            ]);

            localStorage.setItem(
                'engineeros_active_company_v2',
                companyId
            );

            set({
                activeCompanyId: companyId,
                company,
                workspaces,
                members,
                activity,
                metrics,
                loading: false,
                error: null,
            });

            console.log('[CompanyStore] Switched company:', company.name);

        } catch (error) {
            console.error('[CompanyStore] switchCompany failed:', error);

            set({
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to switch company',
            });
        }
    },

    // ======================================================
    // CREATE COMPANY
    // ======================================================

    createCompany: async (company) => {
        set({ loading: true, error: null });

        try {
            const newCompany = await companyRepo.createCompany(company);

            set((state) => ({
                companies: [...state.companies, newCompany],
            }));

            await get().switchCompany(newCompany.id);

            if (get().error) {
                throw new Error(get().error || 'Company created but could not be opened.');
            }

            console.log('[CompanyStore] Company created:', newCompany.id);

        } catch (error) {
            set({
                loading: false,
                error: error instanceof Error
                    ? error.message
                    : 'Failed to create company',
            });
        }
    },

    // ======================================================
    // UPDATE COMPANY
    // ======================================================

    updateCompany: async (company) => {
        try {
            const updated = await companyRepo.updateCompany(company);

            set((state) => ({
                companies: state.companies.map((item) =>
                    item.id === updated.id ? updated : item
                ),
                company:
                    state.activeCompanyId === updated.id
                        ? updated
                        : state.company,
                error: null,
            }));
        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to update company',
            });
        }
    },

    // ======================================================
    // ADD MEMBER
    // ======================================================

    addMember: async (member) => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) {
                throw new Error('No company is currently selected.');
            }

            const newMember = await companyRepo.addMember(
                companyId,
                member
            );

            set((state) => ({
                members: [...state.members, newMember],
                error: null,
            }));

            await get().loadMetrics();

        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Failed to add member';

            set({ error: message });
            throw error;
        }
    },

    // ======================================================
    // REMOVE MEMBER
    // ======================================================

    removeMember: async (memberId) => {
        try {
            await companyRepo.removeMember(memberId);

            set((state) => ({
                members: state.members.filter(
                    (member) => member.id !== memberId
                ),
                error: null,
            }));

            await get().loadMetrics();

        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to remove member',
            });
        }
    },

    // ======================================================
    // ADD ACTIVITY
    // ======================================================

    addActivity: async (type, message, metadata) => {
        try {
            const companyId = get().activeCompanyId;

            if (!companyId) return;

            const newActivity = await companyRepo.addActivity(
                companyId,
                type,
                message,
                metadata
            );

            set((state) => ({
                activity: [newActivity, ...state.activity],
                error: null,
            }));

        } catch (error) {
            set({
                error: error instanceof Error
                    ? error.message
                    : 'Failed to add activity',
            });
        }
    },
}));