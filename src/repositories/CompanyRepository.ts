// src/repositories/CompanyRepository.ts

import { supabase } from '../lib/supabase';

import {
  Company,
  CompanyMember,
  CompanyWorkspace,
  CompanyActivity,
  CompanyMetrics,
} from '../types/company';

import {
  getProjects,
  getDecisions,
} from '../lib/storage';

import { RecordService } from '../modules/records/services/RecordService';

import {
  ProjectItem,
  DecisionItem,
} from '../types';

export class CompanyRepository {
  private recordService = new RecordService();

  // ==========================================================
  // AUTHENTICATED USER
  // ==========================================================

  private async getCurrentUserId(): Promise<string> {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      throw new Error(
        error?.message || 'You must be signed in to access company data.'
      );
    }

    return data.user.id;
  }

  // ==========================================================
  // COMPANIES
  // ==========================================================

  async getCompanies(): Promise<Company[]> {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to load companies: ${error.message}`);
    }

    return (data || []).map((row) => this.mapCompany(row));
  }

  async getCompany(companyId: string): Promise<Company | null> {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', companyId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load company: ${error.message}`);
    }

    return data ? this.mapCompany(data) : null;
  }

  async createCompany(
    company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Company> {
    const userId = await this.getCurrentUserId();

    const { data, error } = await supabase
      .from('companies')
      .insert({
        owner_id: userId,
        name: company.name,
        description: company.description || null,
        industry: company.industry || null,
        email: company.email || null,
        phone: company.phone || null,
        address: company.address || null,
        logo_url: company.logo || null,
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to create company: ${error.message}`);
    }

    return this.mapCompany(data);
  }

  async updateCompany(company: Company): Promise<Company> {
    const { data, error } = await supabase
      .from('companies')
      .update({
        name: company.name,
        description: company.description || null,
        industry: company.industry || null,
        email: company.email || null,
        phone: company.phone || null,
        address: company.address || null,
        logo_url: company.logo || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', company.id)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to update company: ${error.message}`);
    }

    return this.mapCompany(data);
  }

  async getCompaniesByUser(_userId?: string): Promise<Company[]> {
    // RLS determines which companies the authenticated user can see.
    return this.getCompanies();
  }

  // ==========================================================
  // COMPANY MEMBERS
  // ==========================================================

  async getMembers(companyId: string): Promise<CompanyMember[]> {
    const { data, error } = await supabase
      .from('company_members')
      .select('*')
      .eq('company_id', companyId)
      .order('joined_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to load company members: ${error.message}`);
    }

    const members = data || [];

    if (members.length === 0) {
      return [];
    }

    // Only authenticated members have user profile IDs.
    const userIds = [
      ...new Set(
        members
          .map((member) => member.user_id)
          .filter((id): id is string => Boolean(id))
      ),
    ];

    let profileMap = new Map<string, any>();

    if (userIds.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from('user_profiles')
        .select('id, name, email, department, role')
        .in('id', userIds);

      if (profileError) {
        throw new Error(
          `Failed to load member profiles: ${profileError.message}`
        );
      }

      profileMap = new Map(
        (profiles || []).map((profile) => [profile.id, profile])
      );
    }

    return members.map((member) => {
      const profile = member.user_id
        ? profileMap.get(member.user_id)
        : undefined;

      return {
        id: member.id,
        companyId: member.company_id,
        userId: member.user_id || undefined,

        // Prefer profile information, with database fallback.
        name: profile?.name || member.name || undefined,
        email: profile?.email || member.email || undefined,
        title: member.title || undefined,
        department: profile?.department || member.department || undefined,

        // Company access role.
        role: member.role as CompanyMember['role'],

        // Workforce classification.
        workforceCategories: Array.isArray(member.workforce_categories)
          ? member.workforce_categories
          : [],

        primaryWorkforceCategory:
          member.primary_workforce_category || undefined,

        joinedAt: member.joined_at,
      };
    });
  }

  async addMember(
    companyId: string,
    member: Omit<CompanyMember, 'id' | 'companyId'>
  ): Promise<CompanyMember> {
    if (!['manager', 'engineer', 'viewer'].includes(member.role)) {
      throw new Error(
        'Choose manager, engineer, or viewer as the company access role.'
      );
    }

    const name = member.name?.trim();
    const email = member.email?.trim().toLowerCase();

    // A person without an EngineerOS account must have a name and email.
    if (!member.userId && (!name || !email)) {
      throw new Error(
        'Name and email are required for a pending workforce member.'
      );
    }

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    const currentUserId = authData.user?.id;

    const { data: delegation, error: delegationError } = await supabase
      .from('company_member_delegations')
      .select('company_id, user_id, can_add_members, is_active')
      .eq('company_id', companyId)
      .eq('user_id', currentUserId || '')
      .maybeSingle();

    console.log('[ADD MEMBER DIAGNOSTIC]', {
      companyId,
      currentUserId,
      authError: authError?.message,
      delegation,
      delegationError: delegationError?.message,
    });

    const { data, error } = await supabase
      .from('company_members')
      .insert({
        company_id: companyId,
        user_id: member.userId || null,
        name: name || null,
        email: email || null,
        title: member.title || null,
        department: member.department || null,
        role: member.role,
        workforce_categories: member.workforceCategories || [],
        primary_workforce_category:
          member.primaryWorkforceCategory || null,
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to add company member: ${error.message}`);
    }

    return {
      id: data.id,
      companyId: data.company_id,
      userId: data.user_id || undefined,
      name: data.name || undefined,
      email: data.email || undefined,
      title: data.title || undefined,
      department: data.department || undefined,
      role: data.role as CompanyMember['role'],
      workforceCategories: Array.isArray(data.workforce_categories)
        ? data.workforce_categories
        : [],
      primaryWorkforceCategory:
        data.primary_workforce_category || undefined,
      joinedAt: data.joined_at,
    };
  }

  async removeMember(memberId: string): Promise<void> {
    const { error } = await supabase
      .from('company_members')
      .delete()
      .eq('id', memberId);

    if (error) {
      throw new Error(`Failed to remove company member: ${error.message}`);
    }
  }

  // ==========================================================
  // WORKSPACES
  // ==========================================================

  async getWorkspaces(
    companyId: string
  ): Promise<CompanyWorkspace[]> {
    if (!companyId) return [];

    const { data, error } = await supabase
      .from('workspaces')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to load workspaces: ${error.message}`);
    }

    return (data || []).map((row) => this.mapWorkspace(row));
  }

  async createWorkspace(
    workspace: Omit<CompanyWorkspace, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<CompanyWorkspace> {
    if (!workspace.companyId) {
      throw new Error('companyId is required to create a workspace.');
    }

    const { data, error } = await supabase
      .from('workspaces')
      .insert({
        company_id: workspace.companyId,
        name: workspace.name,
        description: workspace.description || null,
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to create workspace: ${error.message}`);
    }

    return this.mapWorkspace(data);
  }

  async ensureWorkspace(companyId: string): Promise<CompanyWorkspace> {
    const workspaces = await this.getWorkspaces(companyId);

    if (workspaces.length > 0) {
      return workspaces[0];
    }

    return this.createWorkspace({
      companyId,
      name: 'Main Workspace',
      description: 'Default workspace for this company',
    });
  }

  // ==========================================================
  // COMPANY ACTIVITY
  // ==========================================================

  async getActivity(companyId: string): Promise<CompanyActivity[]> {
    const { data, error } = await supabase
      .from('company_activity')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to load company activity: ${error.message}`);
    }

    return (data || []).map((row) => this.mapActivity(row));
  }

  async addActivity(
    companyId: string,
    type: CompanyActivity['type'],
    message: string,
    metadata?: Record<string, any>
  ): Promise<CompanyActivity> {
    const userId = await this.getCurrentUserId();

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('name')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      throw new Error(`Failed to load activity user profile: ${profileError.message}`);
    }

    const { data, error } = await supabase
      .from('company_activity')
      .insert({
        company_id: companyId,
        type,
        description: message,
        message,
        user_id: userId,
        user_name: profile?.name || 'User',
        metadata: metadata || {},
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to add company activity: ${error.message}`);
    }

    return this.mapActivity(data);
  }

  // ==========================================================
  // METRICS
  // ==========================================================

  async getMetrics(companyId: string): Promise<CompanyMetrics> {
    const [
      members,
      workspaces,
      activity,
    ] = await Promise.all([
      this.getMembers(companyId),
      this.getWorkspaces(companyId),
      this.getActivity(companyId),
    ]);

    // Projects and decisions remain on their existing storage
    // until their own cloud migration is completed.
    const allProjects: ProjectItem[] = getProjects();

    const companyProjects = allProjects.filter(
      (project) => project.companyId === companyId
    );

    const allDecisions: DecisionItem[] = getDecisions();

    const companyDecisions = allDecisions.filter(
      (decision) => decision.companyId === companyId
    );

    let totalRecords = 0;

    if (workspaces.length > 0) {
      const recordResults = await Promise.all(
        workspaces.map((workspace) =>
          this.recordService.getByWorkspace(workspace.id)
        )
      );

      totalRecords = recordResults.reduce(
        (total, records) => total + records.length,
        0
      );
    }

    const activeProjects = companyProjects.filter(
      (project) =>
        project.status !== 'Completed' &&
        project.status !== 'Delayed'
    );

    const completionRate =
      companyProjects.length > 0
        ? Math.round(
          (companyProjects.filter(
            (project) => project.status === 'Completed'
          ).length /
            companyProjects.length) *
          100
        )
        : 0;

    return {
      totalWorkspaces: workspaces.length,
      totalProjects: companyProjects.length,
      totalMembers: members.length,
      totalRecords,
      totalDecisions: companyDecisions.length,
      activeProjects: activeProjects.length,
      completionRate,
      recentActivity: activity.slice(0, 10),
    };
  }

  // ==========================================================
  // DATABASE MAPPERS
  // ==========================================================

  private mapCompany(row: any): Company {
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description || undefined,
      industry: row.industry || undefined,
      logo: row.logo_url || undefined,
      email: row.email || undefined,
      phone: row.phone || undefined,
      address: row.address || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapWorkspace(row: any): CompanyWorkspace {
    return {
      id: row.id,
      companyId: row.company_id,
      name: row.name,
      description: row.description || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapActivity(row: any): CompanyActivity {
    return {
      id: row.id,
      companyId: row.company_id,
      type: row.type,
      description: row.description || undefined,
      message: row.message || undefined,
      timestamp: row.created_at,
      userId: row.user_id || undefined,
      userName: row.user_name || undefined,
      metadata: row.metadata || {},
    };
  }
}