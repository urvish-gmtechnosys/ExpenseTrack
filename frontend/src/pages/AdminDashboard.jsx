
import { useCallback, useEffect, useState } from "react";
import {
    FileBarChart,
    Download,
    Info,
    Loader2,
    LogOut,
    Users,
    Pencil,
    Trash2,
    X,
    ShieldCheck,
    UserRound,
    CalendarDays,
    Mail,
    Hash,
    Search,
    ChevronLeft,
    ChevronRight,
    UserRoundGroup
} from "lucide-react";

import adminService from "../services/adminService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedUser, setSelectedUser] = useState(null);
    const [deleteUser, setDeleteUser] = useState(null);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        fullName: "",
        role: "USER"
    });


    const [emailSearch, setEmailSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);



    const [selectedRole, setSelectedRole] = useState("ALL");
    const [selectedFormat, setSelectedFormat] = useState("PDF");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [exportLoading, setExportLoading] = useState(false);

    const [stats, setStats] = useState({
        totalUsers: 0,
        activeAdmins: 0,
        normalUsers: 0
    });

    const [statsLoading, setStatsLoading] = useState(false);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);

            const response = await adminService.getAllUsers({
                page,
                size: pageSize,
                email: emailSearch.trim(),
                role: roleFilter || undefined
            });

            const data = response.data ?? response;

            setUsers(data.content ?? []);
            setTotalElements(data.totalElements ?? 0);
            setTotalPages(data.totalPages ?? 0);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load users"
            );
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, emailSearch, roleFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchUsers]);


    useEffect(() => {
        fetchUsers();
    }, []);

    // Open edit modal
    const handleEdit = (item) => {
        setSelectedUser(item);

        setFormData({
            fullName: item.fullName || "",
            role: item.role || "USER"
        });
    };

    useEffect(() => {
        fetchUserStats();
    }, []);

    const fetchUserStats = async () => {
        try {
            setStatsLoading(true);

            const response = await adminService.getUserStats();

            setStats({
                totalUsers: response.data.totalUsers,
                activeAdmins: response.data.activeAdmins,
                normalUsers: response.data.normalUsers
            });

        } catch (error) {
            toast.error("Error fetching user statistics:", error);
        } finally {
            setStatsLoading(false);
        }
    };
    // Update form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Update user
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!selectedUser) return;

        if (!formData.fullName.trim()) {
            toast.error("Full name is required");
            return;
        }

        try {
            setSaving(true);

            await adminService.updateUser(selectedUser.id, {
                fullName: formData.fullName.trim(),
                role: formData.role
            });

            toast.success("User updated successfully");

            setSelectedUser(null);

            await fetchUsers();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update user"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete user
    const handleDelete = async () => {
        if (!deleteUser) return;

        try {
            setDeleting(true);

            await adminService.deleteUser(deleteUser.id);

            toast.success("User deleted successfully");

            setDeleteUser(null);

            await fetchUsers();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete user"
            );
        } finally {
            setDeleting(false);
        }
    };



    const handleExportUsers = async () => {
        try {
            const response = await adminService.exportUsers({
                role: selectedRole,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
                format: selectedFormat
            });

            const blob = new Blob(
                [response.data],
                {
                    type:
                        selectedFormat === "PDF"
                            ? "application/pdf"
                            : selectedFormat === "CSV"
                                ? "text/csv"
                                : "application/xml"
                }
            );

            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `users_report.${selectedFormat.toLowerCase()}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success("Report downloaded successfully");

        } catch (error) {
            toast.error("Failed to export users");
        }
    };

    const isCurrentUser = (userId) =>
        Number(user?.id) === Number(userId);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString();
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="rounded-xl bg-indigo-600 p-2 text-white">
                                <ShieldCheck size={22} />
                            </div>

                            <h1 className="text-2xl font-bold text-slate-900">
                                Admin Dashboard
                            </h1>
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                            Welcome, {user?.fullName || "Admin"}
                        </p>
                    </div>

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </header>

                {/* Stats */}
                {/* Stats */}
                <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                    {/* Total Users */}
                    <div className="group relative overflow-hidden rounded-2xl border border-indigo-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-indigo-50 transition-transform duration-500 group-hover:scale-150" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">
                                    Total Registered Users
                                </p>

                                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
                                    {statsLoading ? 0 : stats.totalUsers}
                                </h2>

                                <p className="mt-2 text-xs font-medium text-indigo-600">
                                    <span className="inline-flex items-center gap-1">
                                        <Users size={13} />
                                        All registered accounts
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600 shadow-sm">
                                <Users size={27} />
                            </div>
                        </div>
                    </div>

                    {/* Active Admins */}
                    <div className="group relative overflow-hidden rounded-2xl border border-emerald-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-500 group-hover:scale-150" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">
                                    Active Admins
                                </p>

                                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
                                    {statsLoading ? 0 : stats.activeAdmins}
                                </h2>

                                <p className="mt-2 text-xs font-medium text-emerald-600">
                                    <span className="inline-flex items-center gap-1">
                                        <ShieldCheck size={13} />
                                        Administrative accounts
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600 shadow-sm">
                                <ShieldCheck size={27} />
                            </div>
                        </div>
                    </div>

                    {/* Normal Users */}
                    <div className="group relative overflow-hidden rounded-2xl border border-orange-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-orange-50 transition-transform duration-500 group-hover:scale-150" />

                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">
                                    Normal Users
                                </p>

                                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
                                    {statsLoading ? 0 : stats.normalUsers}
                                </h2>

                                <p className="mt-2 text-xs font-medium text-orange-600">
                                    <span className="inline-flex items-center gap-1">
                                        <UserRoundGroup size={13} />
                                        Standard user accounts
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-2xl bg-orange-100 p-4 text-orange-600 shadow-sm">
                                <UserRoundGroup size={27} />
                            </div>
                        </div>
                    </div>

                </div>

                {/* User Filter On Table */}
                <div className="border-b border-slate-100 p-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Registered Users
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage user accounts, roles and access.
                            </p>
                        </div>

                        <button
                            onClick={fetchUsers}
                            disabled={loading}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Refresh
                        </button>

                    </div>

                    {/* Search and Filters */}
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">

                        {/* Email Search */}
                        <div className="relative flex-1">

                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={emailSearch}
                                onChange={(e) => {
                                    setEmailSearch(e.target.value);
                                    setPage(0);
                                }}
                                placeholder="Search users by email..."
                                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                        </div>

                        {/* Role Filter */}
                        <select
                            value={roleFilter}
                            onChange={(e) => {
                                setRoleFilter(e.target.value);
                                setPage(0);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        >
                            <option value="">All Roles</option>
                            <option value="USER">Users</option>
                            <option value="ADMIN">Admins</option>
                        </select>

                        {/* Page Size */}
                        <select
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setPage(0);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        >
                            <option value={10}>10 per page</option>
                            <option value={20}>20 per page</option>
                            <option value={50}>50 per page</option>
                            <option value={100}>100 per page</option>
                        </select>

                        {/* CLEAR BTN */}
                        <button
                            onClick={() => {
                                setEmailSearch("");
                                setRoleFilter("");
                            }}
                            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                        >
                            Clear
                        </button>

                    </div>

                    <div className="mt-4 text-sm text-slate-500">
                        Showing {users.length} of {totalElements} matching users
                    </div>

                </div>


                {/* Users Table */}
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-12 text-center text-slate-500">
                            Loading users...
                        </div>
                    ) : users.length === 0 ? (
                        <div className="p-12 text-center">
                            <Users
                                className="mx-auto mb-3 text-slate-300"
                                size={35}
                            />
                            <p className="font-medium text-slate-600">
                                No users found
                            </p>
                        </div>
                    ) : (
                        <table className="w-full min-w-[850px] text-left text-sm">

                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">ID</th>
                                    <th className="px-5 py-4">Full Name</th>
                                    <th className="px-5 py-4">Email</th>
                                    <th className="px-5 py-4">Role</th>
                                    <th className="px-5 py-4">Created At</th>
                                    <th className="px-5 py-4 text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-slate-100 transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-4 font-medium text-slate-500">
                                            #{item.id}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                            {item.fullName}

                                            {isCurrentUser(item.id) && (
                                                <span className="ml-2 rounded-full bg-indigo-50 px-2 py-1 text-xs text-indigo-600">
                                                    You
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {item.email}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${item.role === "ADMIN"
                                                    ? "bg-purple-50 text-purple-700"
                                                    : "bg-blue-50 text-blue-700"
                                                    }`}
                                            >
                                                {item.role}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {formatDate(item.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-2">

                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    disabled={isCurrentUser(item.id)}
                                                    title="Edit user"
                                                    className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => setDeleteUser(item)}
                                                    disabled={isCurrentUser(item.id)}
                                                    title="Delete user"
                                                    className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    )}
                </div>


                {/* Pagination */}
                {!loading && totalElements > 0 && (
                    <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-sm text-slate-500">
                            Page {page + 1} of {totalPages}
                        </p>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">

                            <button
                                onClick={() => setPage((prev) => prev - 1)}
                                disabled={page === 0}
                                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={17} />
                                Previous
                            </button>

                            <span className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
                                {page + 1}
                            </span>

                            <button
                                onClick={() => setPage((prev) => prev + 1)}
                                disabled={page >= totalPages - 1}
                                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={17} />
                            </button>

                        </div>

                    </div>
                )}

                {/* EXPORT USERS */}
                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">

                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 px-6 py-5">

                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FileBarChart size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Export User Report
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Filter users and download reports in your preferred format.
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                            Admin Only
                        </span>
                    </div>

                    {/* Filters */}
                    <div className="p-6">

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                            {/* Role */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    User Type
                                </label>

                                <select
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                >
                                    <option value="ALL">All Users</option>
                                    <option value="USER">Only Users</option>
                                    <option value="ADMIN">Only Admins</option>
                                </select>
                            </div>

                            {/* From Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    From Date
                                </label>

                                <input
                                    type="date"
                                    value={fromDate}
                                    max={toDate || undefined}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                />
                            </div>

                            {/* To Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    To Date
                                </label>

                                <input
                                    type="date"
                                    value={toDate}
                                    min={fromDate || undefined}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                />
                            </div>

                            {/* Format */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Export Format
                                </label>

                                <select
                                    value={selectedFormat}
                                    onChange={(e) => setSelectedFormat(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                                >
                                    <option value="PDF">PDF Document</option>
                                    <option value="CSV">CSV Spreadsheet</option>
                                    <option value="XML">XML File</option>
                                </select>
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                            <p className="text-sm text-gray-500">
                                <Info size={15} className="mr-1 inline-block text-gray-400" />
                                Leave dates empty to include all matching users.
                            </p>

                            <button
                                onClick={handleExportUsers}
                                disabled={exportLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {exportLoading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Generating Report...
                                    </>
                                ) : (
                                    <>
                                        <Download size={18} />
                                        Download Report
                                    </>
                                )}
                            </button>

                        </div>
                    </div>
                </div>

            </div>


            {/* EDIT USER MODAL */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

                    <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Update User
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Update user information and permissions.
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedUser(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-5 p-6">

                            {/* ID */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <Hash size={15} />
                                    User ID
                                </label>

                                <input
                                    value={selectedUser.id}
                                    disabled
                                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                                />
                            </div>

                            {/* Full Name */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <UserRound size={15} />
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    placeholder="Enter full name"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <Mail size={15} />
                                    Email
                                </label>

                                <input
                                    type="email"
                                    value={selectedUser.email}
                                    disabled
                                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                                />
                            </div>

                            {/* Role */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <ShieldCheck size={15} />
                                    Role
                                </label>

                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                >
                                    <option value="USER">USER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            {/* Created At */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <CalendarDays size={15} />
                                    Created At
                                </label>

                                <input
                                    value={formatDate(selectedUser.createdAt)}
                                    disabled
                                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                                />
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() => setSelectedUser(null)}
                                    disabled={saving}
                                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <Trash2 size={23} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Delete User?
                                </h2>

                                <p className="text-sm text-slate-500">
                                    Confirm account deletion
                                </p>
                            </div>
                        </div>

                        <p className="text-sm leading-6 text-slate-600">
                            Are you sure you want to delete{" "}
                            <strong className="text-slate-900">
                                {deleteUser.fullName}
                            </strong>
                            ? Their account will be deactivated and won't appear in the active user list.
                        </p>

                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                            <button
                                onClick={() => setDeleteUser(null)}
                                disabled={deleting}
                                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                            >
                                <Trash2 size={16} />
                                {deleting ? "Deleting..." : "Yes, Delete User"}
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminDashboard;
