
import { useEffect, useMemo, useState } from 'react';
import {
    Briefcase,
    Plus,
    Search,
    CheckCircle2,
    Loader2,
    Building2,
    Users,
    UserPlus,
    Trash2,
    X,
} from 'lucide-react';

import { useServiceStore } from '../store/serviceStore';
import { useCompanyStore } from '../../../stores/companyStore';

const ServicesPage = () => {

    console.log('[ServicesPage] Catalogue diagnostic:', {
        catalogCount: useServiceStore.getState().catalog.length,
        categoryCount: useServiceStore.getState().categories.length,
        globalLoading: useServiceStore.getState().globalLoading,
        catalogueRecords: useServiceStore.getState().catalog,
    });

    const {
        activeCompanyId,
        members,
        loadMembers,
    } = useCompanyStore();

    const {
        companyServices,
        catalog,
        categories,
        companyLoading,
        globalLoading,
        error,
        createCompanyService,
        clearError,
        serviceMembers,
        assignmentRoles,
        createServiceAssignment,
        updateServiceAssignment,
        deleteServiceAssignment,
    } = useServiceStore();

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [addingServiceId, setAddingServiceId] = useState<string | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);

    const [openTeamServiceId, setOpenTeamServiceId] = useState<string | null>(null);
    const [selectedMemberId, setSelectedMemberId] = useState('');
    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [assignmentSaving, setAssignmentSaving] = useState(false);
    const [assignmentError, setAssignmentError] = useState<string | null>(null);

    const addedServiceIds = useMemo(
        () => new Set(companyServices.map((service) => service.serviceId)),
        [companyServices]
    );

    const availableServices = useMemo(() => {
        return catalog.filter((service) => {
            const matchesSearch =
                service.name.toLowerCase().includes(search.toLowerCase()) ||
                (service.description || '')
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesCategory =
                selectedCategory === 'all' ||
                service.categoryId === selectedCategory;

            return service.isActive && matchesSearch && matchesCategory;
        });
    }, [catalog, search, selectedCategory]);

    useEffect(() => {
        if (activeCompanyId) {
            void loadMembers();
        }
    }, [activeCompanyId, loadMembers]);

    const getCategoryName = (categoryId?: string) => {
        return categories.find(
            (category) => category.id === categoryId
        )?.name || 'General service';
    };

    const handleAddService = async (serviceId: string) => {
        if (!activeCompanyId) return;

        setAddingServiceId(serviceId);
        setLocalError(null);
        clearError();

        try {
            await createCompanyService({
                companyId: activeCompanyId,
                serviceId,
                status: 'active',
            });
        } catch (err) {
            setLocalError(
                err instanceof Error
                    ? err.message
                    : 'Unable to add this service.'
            );
        } finally {
            setAddingServiceId(null);
        }
    };

    const getServiceAssignments = (serviceId: string) =>
        serviceMembers.filter(
            (assignment) => assignment.companyServiceId === serviceId
        );

    const getAssignmentRoleName = (roleId?: string) =>
        assignmentRoles.find((role) => role.id === roleId)?.name ||
        'Role not assigned';

    const handleAddTeamMember = async (companyServiceId: string) => {
        if (!activeCompanyId || !selectedMemberId || !selectedRoleId) {
            setAssignmentError('Select a workforce member and assignment role.');
            return;
        }

        setAssignmentSaving(true);
        setAssignmentError(null);

        try {
            const existingAssignment = serviceMembers.find(
                (assignment) =>
                    assignment.companyServiceId === companyServiceId &&
                    assignment.companyMemberId === selectedMemberId
            );

            if (existingAssignment) {
                await updateServiceAssignment(
                    activeCompanyId,
                    existingAssignment.id,
                    {
                        assignmentRoleId: selectedRoleId,
                        isActive: true,
                    }
                );
            } else {
                await createServiceAssignment({
                    companyId: activeCompanyId,
                    companyServiceId,
                    companyMemberId: selectedMemberId,
                    assignmentRoleId: selectedRoleId,
                });
            }

            setSelectedMemberId('');
            setSelectedRoleId('');
        } catch (err) {
            setAssignmentError(
                err instanceof Error ? err.message : 'Unable to assign member.'
            );
        } finally {
            setAssignmentSaving(false);
        }
    };

    const handleToggleAssignment = async (
        assignmentId: string,
        isActive: boolean
    ) => {
        if (!activeCompanyId) return;

        try {
            await updateServiceAssignment(
                activeCompanyId,
                assignmentId,
                { isActive: !isActive }
            );
        } catch (err) {
            setAssignmentError(
                err instanceof Error ? err.message : 'Unable to update assignment.'
            );
        }
    };

    const handleRemoveAssignment = async (assignmentId: string) => {
        if (!activeCompanyId) return;

        if (!window.confirm('Remove this member from the service team?')) {
            return;
        }

        try {
            await deleteServiceAssignment(activeCompanyId, assignmentId);
        } catch (err) {
            setAssignmentError(
                err instanceof Error ? err.message : 'Unable to remove assignment.'
            );
        }
    };

    if (!activeCompanyId) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Company Services
                </h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">
                    Select an active company to manage its services.
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 p-4 md:p-6">

            {/* PAGE HEADER */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <Briefcase className="text-blue-600" size={24} />
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                            Company Services
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Manage your company's professional services and offerings.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 bg-white dark:bg-slate-900">
                    <Building2 size={18} className="text-blue-500" />
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                        {companyServices.length} selected services
                    </span>
                </div>
            </div>

            {/* ERROR MESSAGE */}
            {(error || localError) && (
                <div className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-900 p-4 text-sm text-red-700 dark:text-red-300">
                    {localError || error}
                </div>
            )}

            {/* COMPANY SERVICES */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Your Company's Services
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Services currently registered under this company.
                    </p>
                </div>

                {companyLoading ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center">
                        <Loader2 className="animate-spin mx-auto mb-3 text-blue-500" />
                        <p className="text-sm text-slate-500">
                            Loading company services...
                        </p>
                    </div>
                ) : companyServices.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
                        <Briefcase
                            size={32}
                            className="mx-auto mb-3 text-slate-400"
                        />

                        <h3 className="font-semibold text-slate-900 dark:text-white">
                            No services added yet
                        </h3>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            Browse the global catalogue below and add the
                            services your company provides.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {companyServices.map((service) => {
                            const catalogueItem = catalog.find(
                                (item) => item.id === service.serviceId
                            );

                            return (
                                <div
                                    key={service.id}
                                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                                >
                                    <div className="flex justify-between items-start gap-3">
                                        <h3 className="font-semibold text-slate-900 dark:text-white">
                                            {service.customName ||
                                                catalogueItem?.name ||
                                                'Unknown service'}
                                        </h3>

                                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 capitalize">
                                            {service.status}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                                        {service.description ||
                                            catalogueItem?.description ||
                                            'No description provided.'}
                                    </p>

                                    <p className="mt-4 text-xs text-slate-400">
                                        Added: {new Date(
                                            service.createdAt
                                        ).toLocaleDateString()}
                                    </p>

                                    <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-4">

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                                <Users size={17} />

                                                <span>
                                                    {getServiceAssignments(service.id).filter(
                                                        (assignment) => assignment.isActive
                                                    ).length} active team members
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOpenTeamServiceId(
                                                        openTeamServiceId === service.id ? null : service.id
                                                    );
                                                    setAssignmentError(null);
                                                }}
                                                className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
                                            >
                                                {openTeamServiceId === service.id ? (
                                                    <>
                                                        <X size={16} />
                                                        Close Team
                                                    </>
                                                ) : (
                                                    <>
                                                        <Users size={16} />
                                                        Manage Team
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {openTeamServiceId === service.id && (
                                            <div className="mt-5 space-y-4">

                                                {assignmentError && (
                                                    <p className="text-sm text-red-600 dark:text-red-400">
                                                        {assignmentError}
                                                    </p>
                                                )}

                                                {/* ADD TEAM MEMBER */}
                                                <div className="space-y-3">

                                                    <select
                                                        value={selectedMemberId}
                                                        onChange={(event) =>
                                                            setSelectedMemberId(event.target.value)
                                                        }
                                                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-800 dark:text-white"
                                                    >
                                                        <option value="">Select workforce member</option>

                                                        {members
                                                            .filter((member) => {
                                                                const existing = getServiceAssignments(service.id)
                                                                    .find(
                                                                        (assignment) =>
                                                                            assignment.companyMemberId === member.id &&
                                                                            assignment.isActive
                                                                    );

                                                                return !existing;
                                                            })
                                                            .map((member) => (
                                                                <option key={member.id} value={member.id}>
                                                                    {member.name || member.email || 'Unnamed member'}
                                                                </option>
                                                            ))}
                                                    </select>

                                                    <select
                                                        value={selectedRoleId}
                                                        onChange={(event) =>
                                                            setSelectedRoleId(event.target.value)
                                                        }
                                                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-800 dark:text-white"
                                                    >
                                                        <option value="">Select service assignment role</option>

                                                        {assignmentRoles.map((role) => (
                                                            <option key={role.id} value={role.id}>
                                                                {role.name}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            assignmentSaving ||
                                                            !selectedMemberId ||
                                                            !selectedRoleId
                                                        }
                                                        onClick={() => handleAddTeamMember(service.id)}
                                                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-2.5 text-sm font-medium text-white"
                                                    >
                                                        {assignmentSaving ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <UserPlus size={16} />
                                                        )}

                                                        Assign to Service
                                                    </button>
                                                </div>

                                                {/* EXISTING TEAM MEMBERS */}
                                                <div className="space-y-3">

                                                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white">
                                                        Assigned Workforce
                                                    </h4>

                                                    {getServiceAssignments(service.id).length === 0 ? (
                                                        <p className="text-sm text-slate-500">
                                                            No team members assigned yet.
                                                        </p>
                                                    ) : (
                                                        getServiceAssignments(service.id).map((assignment) => {
                                                            const member = members.find(
                                                                (item) =>
                                                                    item.id === assignment.companyMemberId
                                                            );

                                                            return (
                                                                <div
                                                                    key={assignment.id}
                                                                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2"
                                                                >
                                                                    <div className="flex justify-between gap-3">

                                                                        <div>
                                                                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                                                                                {member?.name || member?.email || 'Unknown member'}
                                                                            </p>

                                                                            <p className="text-xs text-slate-500 mt-1">
                                                                                {member?.primaryWorkforceCategory ||
                                                                                    member?.workforceCategories?.join(', ') ||
                                                                                    member?.title ||
                                                                                    'Workforce category not specified'}
                                                                            </p>
                                                                        </div>

                                                                        <span className={`text-xs h-fit px-2 py-1 rounded-full ${assignment.isActive
                                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                                                            }`}>
                                                                            {assignment.isActive ? 'Active' : 'Inactive'}
                                                                        </span>
                                                                    </div>

                                                                    <select
                                                                        value={assignment.assignmentRoleId || ''}
                                                                        onChange={(event) =>
                                                                            updateServiceAssignment(
                                                                                activeCompanyId,
                                                                                assignment.id,
                                                                                {
                                                                                    assignmentRoleId: event.target.value,
                                                                                }
                                                                            )
                                                                        }
                                                                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2 text-xs text-slate-800 dark:text-white"
                                                                    >
                                                                        <option value="">
                                                                            Select assignment role
                                                                        </option>

                                                                        {assignmentRoles.map((role) => (
                                                                            <option key={role.id} value={role.id}>
                                                                                {role.name}
                                                                            </option>
                                                                        ))}
                                                                    </select>

                                                                    <div className="flex items-center justify-between">

                                                                        <span className="text-xs text-slate-500">
                                                                            {getAssignmentRoleName(
                                                                                assignment.assignmentRoleId
                                                                            )}
                                                                        </span>

                                                                        <div className="flex gap-3">

                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleToggleAssignment(
                                                                                        assignment.id,
                                                                                        assignment.isActive
                                                                                    )
                                                                                }
                                                                                className="text-xs text-blue-600 dark:text-blue-400"
                                                                            >
                                                                                {assignment.isActive
                                                                                    ? 'Deactivate'
                                                                                    : 'Reactivate'}
                                                                            </button>

                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleRemoveAssignment(
                                                                                        assignment.id
                                                                                    )
                                                                                }
                                                                                className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                                                                            >
                                                                                <Trash2 size={13} />
                                                                                Remove
                                                                            </button>

                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* GLOBAL SERVICE CATALOGUE */}
            <section className="space-y-5">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Available Services
                        </h2>

                        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            Global Catalogue
                        </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Select professional services that your company offers.
                    </p>
                </div>

                {/* SEARCH AND FILTERS */}
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search professional services..."
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-10 pr-4 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <select
                        value={selectedCategory}
                        onChange={(event) =>
                            setSelectedCategory(event.target.value)
                        }
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 outline-none"
                    >
                        <option value="all">All categories</option>

                        {categories
                            .filter((category) => category.isActive)
                            .map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                    </select>
                </div>

                {/* CATALOGUE CONTENT */}
                {globalLoading ? (
                    <div className="p-8 text-center">
                        <Loader2 className="animate-spin mx-auto mb-3 text-blue-500" />
                        <p className="text-sm text-slate-500">
                            Loading service catalogue...
                        </p>
                    </div>
                ) : availableServices.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            No matching services found.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {availableServices.map((service) => {
                            const alreadyAdded = addedServiceIds.has(service.id);
                            const isAdding = addingServiceId === service.id;

                            return (
                                <div
                                    key={service.id}
                                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col"
                                >
                                    <div className="flex-1">
                                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                            {getCategoryName(service.categoryId)}
                                        </p>

                                        <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">
                                            {service.name}
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                            {service.description ||
                                                'Professional service available in the EngineerOS catalogue.'}
                                        </p>
                                    </div>

                                    <div className="mt-5">
                                        {alreadyAdded ? (
                                            <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                                <CheckCircle2 size={17} />
                                                Added to company
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={addingServiceId !== null}
                                                onClick={() =>
                                                    handleAddService(service.id)
                                                }
                                                className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 text-sm font-medium text-white transition-colors"
                                            >
                                                {isAdding ? (
                                                    <>
                                                        <Loader2
                                                            size={16}
                                                            className="animate-spin"
                                                        />
                                                        Adding...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus size={17} />
                                                        Add Service
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
};

export default ServicesPage;
