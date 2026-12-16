
import { useEffect, useState } from "react";
import {
    LogOut,
    Users,
    Pencil,
    Trash2,
    X,
    ShieldCheck,
    UserRound,
    CalendarDays,
    Mail,
    Hash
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

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const response = await adminService.getAllUsers();
            const data = response.data ?? response;

            setUsers(
                Array.isArray(data) ? data : data.content ?? []
            );

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load users"
            );
        } finally {
            setLoading(false);
        }
    };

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
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    Total Registered Users
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-indigo-600">
                                    {users.length}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                <Users size={25} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    Active Admins
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                                    {users.filter((item) => item.role === "ADMIN").length}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                <ShieldCheck size={25} />
                            </div>
                        </div>
                    </div>

                </div>

                {/* User Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                    <div className="flex items-center justify-between border-b border-slate-100 p-5">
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

                    {loading ? (
                        <div className="p-12 text-center text-slate-500">
                            Loading users...
                        </div>
                    ) : users.length === 0 ? (
                        <div className="p-12 text-center">
                            <Users className="mx-auto mb-3 text-slate-300" size={35} />

                            <p className="font-medium text-slate-600">
                                No users found
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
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
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    item.role === "ADMIN"
                                                        ? "bg-purple-50 text-purple-700"
                                                        : "bg-blue-50 text-blue-700"
                                                }`}>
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
                        </div>
                    )}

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
