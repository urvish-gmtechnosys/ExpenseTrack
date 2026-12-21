
// import { useCallback, useEffect, useState } from "react";
// import {
//     FileBarChart,
//     Download,
//     Info,
//     Loader2,
//     LogOut,
//     Users,
//     Pencil,
//     Trash2,
//     X,
//     ShieldCheck,
//     UserRound,
//     CalendarDays,
//     Mail,
//     Hash,
//     Search,
//     ChevronLeft,
//     ChevronRight,
//     UserRoundGroup
// } from "lucide-react";

// import adminService from "../services/adminService";
// import { useAuth } from "../context/AuthContext";
// import toast from "react-hot-toast";

// const AdminDashboard = () => {
//     const { user, logout } = useAuth();

//     const [users, setUsers] = useState([]);
//     const [loading, setLoading] = useState(true);

//     const [selectedUser, setSelectedUser] = useState(null);
//     const [deleteUser, setDeleteUser] = useState(null);

//     const [saving, setSaving] = useState(false);
//     const [deleting, setDeleting] = useState(false);

//     const [formData, setFormData] = useState({
//         fullName: "",
//         role: "USER"
//     });


//     const [emailSearch, setEmailSearch] = useState("");
//     const [roleFilter, setRoleFilter] = useState("");

//     const [page, setPage] = useState(0);
//     const [pageSize, setPageSize] = useState(10);

//     const [totalElements, setTotalElements] = useState(0);
//     const [totalPages, setTotalPages] = useState(0);



//     const [selectedRole, setSelectedRole] = useState("ALL");
//     const [selectedFormat, setSelectedFormat] = useState("PDF");
//     const [fromDate, setFromDate] = useState("");
//     const [toDate, setToDate] = useState("");
//     const [exportLoading, setExportLoading] = useState(false);

//     const [stats, setStats] = useState({
//         totalUsers: 0,
//         activeAdmins: 0,
//         normalUsers: 0
//     });

//     const [statsLoading, setStatsLoading] = useState(false);

//     const fetchUsers = useCallback(async () => {
//         try {
//             setLoading(true);

//             const response = await adminService.getAllUsers({
//                 page,
//                 size: pageSize,
//                 email: emailSearch.trim(),
//                 role: roleFilter || undefined
//             });

//             const data = response.data ?? response;

//             setUsers(data.content ?? []);
//             setTotalElements(data.totalElements ?? 0);
//             setTotalPages(data.totalPages ?? 0);

//         } catch (error) {
//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to load users"
//             );
//         } finally {
//             setLoading(false);
//         }
//     }, [page, pageSize, emailSearch, roleFilter]);

//     useEffect(() => {
//         const timer = setTimeout(() => {
//             fetchUsers();
//         }, 350);

//         return () => clearTimeout(timer);
//     }, [fetchUsers]);


//     useEffect(() => {
//         fetchUsers();
//     }, []);

//     // Open edit modal
//     const handleEdit = (item) => {
//         setSelectedUser(item);

//         setFormData({
//             fullName: item.fullName || "",
//             role: item.role || "USER"
//         });
//     };

//     useEffect(() => {
//         fetchUserStats();
//     }, []);

//     const fetchUserStats = async () => {
//         try {
//             setStatsLoading(true);

//             const response = await adminService.getUserStats();

//             setStats({
//                 totalUsers: response.data.totalUsers,
//                 activeAdmins: response.data.activeAdmins,
//                 normalUsers: response.data.normalUsers
//             });

//         } catch (error) {
//             toast.error("Error fetching user statistics:", error);
//         } finally {
//             setStatsLoading(false);
//         }
//     };
//     // Update form fields
//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value
//         }));
//     };

//     // Update user
//     const handleUpdate = async (e) => {
//         e.preventDefault();

//         if (!selectedUser) return;

//         if (!formData.fullName.trim()) {
//             toast.error("Full name is required");
//             return;
//         }

//         try {
//             setSaving(true);

//             await adminService.updateUser(selectedUser.id, {
//                 fullName: formData.fullName.trim(),
//                 role: formData.role
//             });

//             toast.success("User updated successfully");

//             setSelectedUser(null);

//             await fetchUsers();

//         } catch (error) {
//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to update user"
//             );
//         } finally {
//             setSaving(false);
//         }
//     };

//     // Delete user
//     const handleDelete = async () => {
//         if (!deleteUser) return;

//         try {
//             setDeleting(true);

//             await adminService.deleteUser(deleteUser.id);

//             toast.success("User deleted successfully");

//             setDeleteUser(null);

//             await fetchUsers();

//         } catch (error) {
//             toast.error(
//                 error.response?.data?.message ||
//                 "Failed to delete user"
//             );
//         } finally {
//             setDeleting(false);
//         }
//     };



//     const handleExportUsers = async () => {
//         try {
//             const response = await adminService.exportUsers({
//                 role: selectedRole,
//                 fromDate: fromDate || undefined,
//                 toDate: toDate || undefined,
//                 format: selectedFormat
//             });

//             const blob = new Blob(
//                 [response.data],
//                 {
//                     type:
//                         selectedFormat === "PDF"
//                             ? "application/pdf"
//                             : selectedFormat === "CSV"
//                                 ? "text/csv"
//                                 : "application/xml"
//                 }
//             );

//             const url = window.URL.createObjectURL(blob);

//             const link = document.createElement("a");
//             link.href = url;
//             link.download = `users_report.${selectedFormat.toLowerCase()}`;

//             document.body.appendChild(link);
//             link.click();
//             link.remove();

//             window.URL.revokeObjectURL(url);

//             toast.success("Report downloaded successfully");

//         } catch (error) {
//             toast.error("Failed to export users");
//         }
//     };

//     const isCurrentUser = (userId) =>
//         Number(user?.id) === Number(userId);

//     const formatDate = (date) => {
//         if (!date) return "-";

//         return new Date(date).toLocaleString();
//     };

//     return (
//         <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
//             <div className="mx-auto max-w-7xl">

//                 {/* Header */}
//                 <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
//                     <div>
//                         <div className="flex items-center gap-2">
//                             <div className="rounded-xl bg-indigo-600 p-2 text-white">
//                                 <ShieldCheck size={22} />
//                             </div>

//                             <h1 className="text-2xl font-bold text-slate-900">
//                                 Admin Dashboard
//                             </h1>
//                         </div>

//                         <p className="mt-2 text-sm text-slate-500">
//                             Welcome, {user?.fullName || "Admin"}
//                         </p>
//                     </div>

//                     <button
//                         onClick={logout}
//                         className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
//                     >
//                         <LogOut size={17} />
//                         Logout
//                     </button>
//                 </header>

//                 {/* Stats */}
//                 {/* Stats */}
//                 <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

//                     {/* Total Users */}
//                     <div className="group relative overflow-hidden rounded-2xl border border-indigo-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
//                         <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-indigo-50 transition-transform duration-500 group-hover:scale-150" />

//                         <div className="relative flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm font-semibold text-slate-500">
//                                     Total Registered Users
//                                 </p>

//                                 <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
//                                     {statsLoading ? 0 : stats.totalUsers}
//                                 </h2>

//                                 <p className="mt-2 text-xs font-medium text-indigo-600">
//                                     <span className="inline-flex items-center gap-1">
//                                         <Users size={13} />
//                                         All registered accounts
//                                     </span>
//                                 </p>
//                             </div>

//                             <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600 shadow-sm">
//                                 <Users size={27} />
//                             </div>
//                         </div>
//                     </div>

//                     {/* Active Admins */}
//                     <div className="group relative overflow-hidden rounded-2xl border border-emerald-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
//                         <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition-transform duration-500 group-hover:scale-150" />

//                         <div className="relative flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm font-semibold text-slate-500">
//                                     Active Admins
//                                 </p>

//                                 <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
//                                     {statsLoading ? 0 : stats.activeAdmins}
//                                 </h2>

//                                 <p className="mt-2 text-xs font-medium text-emerald-600">
//                                     <span className="inline-flex items-center gap-1">
//                                         <ShieldCheck size={13} />
//                                         Administrative accounts
//                                     </span>
//                                 </p>
//                             </div>

//                             <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600 shadow-sm">
//                                 <ShieldCheck size={27} />
//                             </div>
//                         </div>
//                     </div>

//                     {/* Normal Users */}
//                     <div className="group relative overflow-hidden rounded-2xl border border-orange-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
//                         <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-orange-50 transition-transform duration-500 group-hover:scale-150" />

//                         <div className="relative flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm font-semibold text-slate-500">
//                                     Normal Users
//                                 </p>

//                                 <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
//                                     {statsLoading ? 0 : stats.normalUsers}
//                                 </h2>

//                                 <p className="mt-2 text-xs font-medium text-orange-600">
//                                     <span className="inline-flex items-center gap-1">
//                                         <UserRoundGroup size={13} />
//                                         Standard user accounts
//                                     </span>
//                                 </p>
//                             </div>

//                             <div className="rounded-2xl bg-orange-100 p-4 text-orange-600 shadow-sm">
//                                 <UserRoundGroup size={27} />
//                             </div>
//                         </div>
//                     </div>

//                 </div>

//                 {/* User Filter On Table */}
//                 <div className="border-b border-slate-100 p-5">

//                     <div className="flex flex-wrap items-center justify-between gap-4">

//                         <div>
//                             <h2 className="text-lg font-bold text-slate-900">
//                                 Registered Users
//                             </h2>

//                             <p className="mt-1 text-sm text-slate-500">
//                                 Manage user accounts, roles and access.
//                             </p>
//                         </div>

//                         <button
//                             onClick={fetchUsers}
//                             disabled={loading}
//                             className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
//                         >
//                             Refresh
//                         </button>

//                     </div>

//                     {/* Search and Filters */}
//                     <div className="mt-5 flex flex-col gap-3 sm:flex-row">

//                         {/* Email Search */}
//                         <div className="relative flex-1">

//                             <Search
//                                 size={18}
//                                 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                             />

//                             <input
//                                 type="text"
//                                 value={emailSearch}
//                                 onChange={(e) => {
//                                     setEmailSearch(e.target.value);
//                                     setPage(0);
//                                 }}
//                                 placeholder="Search users by email..."
//                                 className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                             />

//                         </div>

//                         {/* Role Filter */}
//                         <select
//                             value={roleFilter}
//                             onChange={(e) => {
//                                 setRoleFilter(e.target.value);
//                                 setPage(0);
//                             }}
//                             className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                         >
//                             <option value="">All Roles</option>
//                             <option value="USER">Users</option>
//                             <option value="ADMIN">Admins</option>
//                         </select>

//                         {/* Page Size */}
//                         <select
//                             value={pageSize}
//                             onChange={(e) => {
//                                 setPageSize(Number(e.target.value));
//                                 setPage(0);
//                             }}
//                             className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                         >
//                             <option value={10}>10 per page</option>
//                             <option value={20}>20 per page</option>
//                             <option value={50}>50 per page</option>
//                             <option value={100}>100 per page</option>
//                         </select>

//                         {/* CLEAR BTN */}
//                         <button
//                             onClick={() => {
//                                 setEmailSearch("");
//                                 setRoleFilter("");
//                             }}
//                             className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
//                         >
//                             Clear
//                         </button>

//                     </div>

//                     <div className="mt-4 text-sm text-slate-500">
//                         Showing {users.length} of {totalElements} matching users
//                     </div>

//                 </div>


//                 {/* Users Table */}
//                 <div className="overflow-x-auto">
//                     {loading ? (
//                         <div className="p-12 text-center text-slate-500">
//                             Loading users...
//                         </div>
//                     ) : users.length === 0 ? (
//                         <div className="p-12 text-center">
//                             <Users
//                                 className="mx-auto mb-3 text-slate-300"
//                                 size={35}
//                             />
//                             <p className="font-medium text-slate-600">
//                                 No users found
//                             </p>
//                         </div>
//                     ) : (
//                         <table className="w-full min-w-[850px] text-left text-sm">

//                             <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
//                                 <tr>
//                                     <th className="px-5 py-4">ID</th>
//                                     <th className="px-5 py-4">Full Name</th>
//                                     <th className="px-5 py-4">Email</th>
//                                     <th className="px-5 py-4">Role</th>
//                                     <th className="px-5 py-4">Created At</th>
//                                     <th className="px-5 py-4 text-center">Actions</th>
//                                 </tr>
//                             </thead>

//                             <tbody>
//                                 {users.map((item) => (
//                                     <tr
//                                         key={item.id}
//                                         className="border-t border-slate-100 transition hover:bg-slate-50/70"
//                                     >
//                                         <td className="px-5 py-4 font-medium text-slate-500">
//                                             #{item.id}
//                                         </td>

//                                         <td className="px-5 py-4 font-semibold text-slate-800">
//                                             {item.fullName}

//                                             {isCurrentUser(item.id) && (
//                                                 <span className="ml-2 rounded-full bg-indigo-50 px-2 py-1 text-xs text-indigo-600">
//                                                     You
//                                                 </span>
//                                             )}
//                                         </td>

//                                         <td className="px-5 py-4 text-slate-600">
//                                             {item.email}
//                                         </td>

//                                         <td className="px-5 py-4">
//                                             <span
//                                                 className={`rounded-full px-3 py-1 text-xs font-semibold ${item.role === "ADMIN"
//                                                     ? "bg-purple-50 text-purple-700"
//                                                     : "bg-blue-50 text-blue-700"
//                                                     }`}
//                                             >
//                                                 {item.role}
//                                             </span>
//                                         </td>

//                                         <td className="px-5 py-4 text-slate-500">
//                                             {formatDate(item.createdAt)}
//                                         </td>

//                                         <td className="px-5 py-4">
//                                             <div className="flex justify-center gap-2">

//                                                 <button
//                                                     onClick={() => handleEdit(item)}
//                                                     disabled={isCurrentUser(item.id)}
//                                                     title="Edit user"
//                                                     className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
//                                                 >
//                                                     <Pencil size={17} />
//                                                 </button>

//                                                 <button
//                                                     onClick={() => setDeleteUser(item)}
//                                                     disabled={isCurrentUser(item.id)}
//                                                     title="Delete user"
//                                                     className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
//                                                 >
//                                                     <Trash2 size={17} />
//                                                 </button>

//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>

//                         </table>
//                     )}
//                 </div>


//                 {/* Pagination */}
//                 {!loading && totalElements > 0 && (
//                     <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

//                         <p className="text-sm text-slate-500">
//                             Page {page + 1} of {totalPages}
//                         </p>

//                         <div className="flex items-center justify-between gap-3 sm:justify-end">

//                             <button
//                                 onClick={() => setPage((prev) => prev - 1)}
//                                 disabled={page === 0}
//                                 className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
//                             >
//                                 <ChevronLeft size={17} />
//                                 Previous
//                             </button>

//                             <span className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
//                                 {page + 1}
//                             </span>

//                             <button
//                                 onClick={() => setPage((prev) => prev + 1)}
//                                 disabled={page >= totalPages - 1}
//                                 className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
//                             >
//                                 Next
//                                 <ChevronRight size={17} />
//                             </button>

//                         </div>

//                     </div>
//                 )}

//                 {/* EXPORT USERS */}
//                 <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">

//                     {/* Header */}
//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 px-6 py-5">

//                         <div className="flex items-center gap-3">
//                             <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
//                                 <FileBarChart size={22} />
//                             </div>

//                             <div>
//                                 <h2 className="text-lg font-semibold text-gray-800">
//                                     Export User Report
//                                 </h2>
//                                 <p className="text-sm text-gray-500">
//                                     Filter users and download reports in your preferred format.
//                                 </p>
//                             </div>
//                         </div>

//                         <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
//                             Admin Only
//                         </span>
//                     </div>

//                     {/* Filters */}
//                     <div className="p-6">

//                         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

//                             {/* Role */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                                     User Type
//                                 </label>

//                                 <select
//                                     value={selectedRole}
//                                     onChange={(e) => setSelectedRole(e.target.value)}
//                                     className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
//                                 >
//                                     <option value="ALL">All Users</option>
//                                     <option value="USER">Only Users</option>
//                                     <option value="ADMIN">Only Admins</option>
//                                 </select>
//                             </div>

//                             {/* From Date */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                                     From Date
//                                 </label>

//                                 <input
//                                     type="date"
//                                     value={fromDate}
//                                     max={toDate || undefined}
//                                     onChange={(e) => setFromDate(e.target.value)}
//                                     className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
//                                 />
//                             </div>

//                             {/* To Date */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                                     To Date
//                                 </label>

//                                 <input
//                                     type="date"
//                                     value={toDate}
//                                     min={fromDate || undefined}
//                                     onChange={(e) => setToDate(e.target.value)}
//                                     className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
//                                 />
//                             </div>

//                             {/* Format */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-medium text-gray-700">
//                                     Export Format
//                                 </label>

//                                 <select
//                                     value={selectedFormat}
//                                     onChange={(e) => setSelectedFormat(e.target.value)}
//                                     className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
//                                 >
//                                     <option value="PDF">PDF Document</option>
//                                     <option value="CSV">CSV Spreadsheet</option>
//                                     <option value="XML">XML File</option>
//                                 </select>
//                             </div>

//                         </div>

//                         {/* Footer */}
//                         <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

//                             <p className="text-sm text-gray-500">
//                                 <Info size={15} className="mr-1 inline-block text-gray-400" />
//                                 Leave dates empty to include all matching users.
//                             </p>

//                             <button
//                                 onClick={handleExportUsers}
//                                 disabled={exportLoading}
//                                 className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
//                             >
//                                 {exportLoading ? (
//                                     <>
//                                         <Loader2 size={18} className="animate-spin" />
//                                         Generating Report...
//                                     </>
//                                 ) : (
//                                     <>
//                                         <Download size={18} />
//                                         Download Report
//                                     </>
//                                 )}
//                             </button>

//                         </div>
//                     </div>
//                 </div>

//             </div>


//             {/* EDIT USER MODAL */}
//             {selectedUser && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

//                     <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

//                         <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
//                             <div>
//                                 <h2 className="text-xl font-bold text-slate-900">
//                                     Update User
//                                 </h2>

//                                 <p className="mt-1 text-sm text-slate-500">
//                                     Update user information and permissions.
//                                 </p>
//                             </div>

//                             <button
//                                 onClick={() => setSelectedUser(null)}
//                                 className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
//                             >
//                                 <X size={20} />
//                             </button>
//                         </div>

//                         <form onSubmit={handleUpdate} className="space-y-5 p-6">

//                             {/* ID */}
//                             <div>
//                                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                                     <Hash size={15} />
//                                     User ID
//                                 </label>

//                                 <input
//                                     value={selectedUser.id}
//                                     disabled
//                                     className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
//                                 />
//                             </div>

//                             {/* Full Name */}
//                             <div>
//                                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                                     <UserRound size={15} />
//                                     Full Name
//                                 </label>

//                                 <input
//                                     type="text"
//                                     name="fullName"
//                                     value={formData.fullName}
//                                     onChange={handleChange}
//                                     required
//                                     maxLength={100}
//                                     className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                                     placeholder="Enter full name"
//                                 />
//                             </div>

//                             {/* Email */}
//                             <div>
//                                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                                     <Mail size={15} />
//                                     Email
//                                 </label>

//                                 <input
//                                     type="email"
//                                     value={selectedUser.email}
//                                     disabled
//                                     className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
//                                 />
//                             </div>

//                             {/* Role */}
//                             <div>
//                                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                                     <ShieldCheck size={15} />
//                                     Role
//                                 </label>

//                                 <select
//                                     name="role"
//                                     value={formData.role}
//                                     onChange={handleChange}
//                                     className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                                 >
//                                     <option value="USER">USER</option>
//                                     <option value="ADMIN">ADMIN</option>
//                                 </select>
//                             </div>

//                             {/* Created At */}
//                             <div>
//                                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                                     <CalendarDays size={15} />
//                                     Created At
//                                 </label>

//                                 <input
//                                     value={formatDate(selectedUser.createdAt)}
//                                     disabled
//                                     className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
//                                 />
//                             </div>

//                             <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

//                                 <button
//                                     type="button"
//                                     onClick={() => setSelectedUser(null)}
//                                     disabled={saving}
//                                     className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
//                                 >
//                                     Cancel
//                                 </button>

//                                 <button
//                                     type="submit"
//                                     disabled={saving}
//                                     className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
//                                 >
//                                     {saving ? "Saving..." : "Save Changes"}
//                                 </button>

//                             </div>

//                         </form>
//                     </div>
//                 </div>
//             )}

//             {/* DELETE CONFIRMATION MODAL */}
//             {deleteUser && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

//                     <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

//                         <div className="mb-5 flex items-center gap-3">
//                             <div className="rounded-xl bg-red-50 p-3 text-red-600">
//                                 <Trash2 size={23} />
//                             </div>

//                             <div>
//                                 <h2 className="text-lg font-bold text-slate-900">
//                                     Delete User?
//                                 </h2>

//                                 <p className="text-sm text-slate-500">
//                                     Confirm account deletion
//                                 </p>
//                             </div>
//                         </div>

//                         <p className="text-sm leading-6 text-slate-600">
//                             Are you sure you want to delete{" "}
//                             <strong className="text-slate-900">
//                                 {deleteUser.fullName}
//                             </strong>
//                             ? Their account will be deactivated and won't appear in the active user list.
//                         </p>

//                         <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

//                             <button
//                                 onClick={() => setDeleteUser(null)}
//                                 disabled={deleting}
//                                 className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
//                             >
//                                 Cancel
//                             </button>

//                             <button
//                                 onClick={handleDelete}
//                                 disabled={deleting}
//                                 className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
//                             >
//                                 <Trash2 size={16} />
//                                 {deleting ? "Deleting..." : "Yes, Delete User"}
//                             </button>

//                         </div>
//                     </div>
//                 </div>
//             )}

//         </div>
//     );
// };

// export default AdminDashboard;


import { useCallback, useEffect, useState } from "react";
import {
    ShieldCheck,
    LogOut,
    Users,
    UserRound,
    CalendarDays,
    Mail,
    Hash,
    Search,
    ChevronLeft,
    ChevronRight,
    Pencil,
    Trash2,
    X,
    FileBarChart,
    Download,
    Info,
    Loader2,
    LayoutDashboard,
    Tags,
    Menu,
    Plus,
    ImagePlus,
    RefreshCw
} from "lucide-react";

import adminService from "../services/adminService";
import adminCategoryService from "../services/adminCategoryService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    const [activeSection, setActiveSection] = useState("users");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // USERS
    const [users, setUsers] = useState([]);
    const resolveImageUrl = (url) => {
        if (!url) return "";
        if (url.startsWith("./")) return url.slice(1);
        return url;
    };

    const [loading, setLoading] = useState(false);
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

    const [stats, setStats] = useState({
        totalUsers: 0,
        activeAdmins: 0,
        normalUsers: 0
    });

    const [statsLoading, setStatsLoading] = useState(false);

    // REPORTS
    const [selectedRole, setSelectedRole] = useState("ALL");
    const [selectedFormat, setSelectedFormat] = useState("PDF");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [exportLoading, setExportLoading] = useState(false);

    // CATEGORIES
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);
    const [categoryModal, setCategoryModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [deleteCategory, setDeleteCategory] = useState(null);
    const [categorySaving, setCategorySaving] = useState(false);
    const [categoryDeleting, setCategoryDeleting] = useState(false);

    const [categoryForm, setCategoryForm] = useState({
        name: "",
        image: null
    });

    const [imagePreview, setImagePreview] = useState("");

    // ---------------- USERS ----------------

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
        if (activeSection !== "users") return;

        const timer = setTimeout(fetchUsers, 350);
        return () => clearTimeout(timer);
    }, [fetchUsers, activeSection]);

    const fetchUserStats = async () => {
        try {
            setStatsLoading(true);

            const response = await adminService.getUserStats();
            const data = response.data ?? response;

            setStats({
                totalUsers: data.totalUsers ?? 0,
                activeAdmins: data.activeAdmins ?? 0,
                normalUsers: data.normalUsers ?? 0
            });
        } catch {
            toast.error("Failed to load user statistics");
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        fetchUserStats();
    }, []);

    const handleEdit = (item) => {
        setSelectedUser(item);
        setFormData({
            fullName: item.fullName || "",
            role: item.role || "USER"
        });
    };

    const handleUserChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();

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
            await fetchUserStats();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update user"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!deleteUser) return;

        try {
            setDeleting(true);

            await adminService.deleteUser(deleteUser.id);

            toast.success("User deleted successfully");
            setDeleteUser(null);
            await fetchUsers();
            await fetchUserStats();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete user"
            );
        } finally {
            setDeleting(false);
        }
    };

    const isCurrentUser = (id) =>
        Number(user?.id) === Number(id);

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleString();
    };

    // ---------------- REPORTS ----------------

    const handleExportUsers = async () => {
        if (fromDate && toDate && fromDate > toDate) {
            toast.error("From date cannot be after To date");
            return;
        }

        try {
            setExportLoading(true);

            const response = await adminService.exportUsers({
                role: selectedRole,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
                format: selectedFormat
            });

            const mimeTypes = {
                PDF: "application/pdf",
                CSV: "text/csv",
                XML: "application/xml"
            };

            const blob = new Blob(
                [response.data],
                { type: mimeTypes[selectedFormat] }
            );

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download =
                `users_report.${selectedFormat.toLowerCase()}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success("Report downloaded successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to export report"
            );
        } finally {
            setExportLoading(false);
        }
    };

    // ---------------- CATEGORIES ----------------
    const fetchCategories = useCallback(async () => {
        try {
            setCategoriesLoading(true);

            const response = await adminCategoryService.getAll();

            // Supports both Axios response and direct response data
            const data = response?.data ?? response;

            setCategories(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data?.data)
                        ? data.data
                        : []
            );

        } catch (error) {
            console.error("Fetch categories error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load categories"
            );
        } finally {
            setCategoriesLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeSection === "categories") {
            fetchCategories();
        }
    }, [activeSection, fetchCategories]);


    // Open create modal
    const openCreateCategory = () => {
        setSelectedCategory(null);

        setCategoryForm({
            name: "",
            image: null
        });

        setImagePreview("");
        setCategoryModal(true);
    };


    // Open edit modal
    const openEditCategory = (category) => {
        setSelectedCategory(category);

        setCategoryForm({
            name: category.name || "",
            image: null
        });

        setImagePreview(resolveImageUrl(category.imageUrl));
        setCategoryModal(true);
    };


    // Close modal
    const closeCategoryModal = () => {

        // Release temporary image preview URL
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setCategoryModal(false);
        setSelectedCategory(null);

        setCategoryForm({
            name: "",
            image: null
        });

        setImagePreview("");
    };

    // Handle image selection
    const handleCategoryImage = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must not exceed 5 MB");
            e.target.value = "";
            return;
        }

        // Revoke previous temporary preview URL
        setImagePreview(prev => {
            if (prev?.startsWith("blob:")) {
                URL.revokeObjectURL(prev);
            }

            return URL.createObjectURL(file);
        });

        setCategoryForm(prev => ({
            ...prev,
            image: file
        }));
    };


    // Save category
    const handleSaveCategory = async (e) => {
        e.preventDefault();

        const name = categoryForm.name.trim();

        if (!name) {
            toast.error("Category name is required");
            return;
        }

        if (!selectedCategory && !categoryForm.image) {
            toast.error("Please select a category image");
            return;
        }

        try {
            setCategorySaving(true);

            // Create multipart form data
            const formData = new FormData();

            formData.append("name", name);

            if (categoryForm.image) {
                formData.append("image", categoryForm.image);
            }

            if (selectedCategory) {
                await adminCategoryService.update(
                    selectedCategory.id,
                    formData
                );

                toast.success("Category updated successfully");
            } else {
                await adminCategoryService.create(formData);

                toast.success("Category created successfully");
            }

            closeCategoryModal();

            await fetchCategories();

        } catch (error) {
            console.error("Save category error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to save category"
            );
        } finally {
            setCategorySaving(false);
        }
    };


    // Delete category
    const handleDeleteCategory = async () => {
        if (!deleteCategory) return;

        try {
            setCategoryDeleting(true);

            await adminCategoryService.delete(deleteCategory.id);

            toast.success("Category deleted successfully");

            setDeleteCategory(null);

            await fetchCategories();

        } catch (error) {
            console.error("Delete category error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to delete category. It may be used by expenses."
            );
        } finally {
            setCategoryDeleting(false);
        }
    };

    // ---------------- NAVIGATION ----------------

    const navigation = [
        {
            id: "users",
            label: "All Users",
            icon: Users
        },
        {
            id: "reports",
            label: "Reports",
            icon: FileBarChart
        },
        {
            id: "categories",
            label: "Categories",
            icon: Tags
        }
    ];

    const changeSection = (section) => {
        setActiveSection(section);
        setSidebarOpen(false);
    };

    return (
        <div className="min-h-screen bg-slate-100">

            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 flex w-72 flex-col
                border-r border-slate-200 bg-white text-slate-900 transition-transform duration-300
                lg:translate-x-0
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            `}>

                <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
                    <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
                        <ShieldCheck size={23} />
                    </div>

                    <div>
                        <h1 className="text-lg font-extrabold tracking-tight">ExpenseTrack</h1>
                        <p className="text-[11px] text-slate-400">
                            Administration Panel
                        </p>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="px-4 py-7">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {navigation.map(item => {
                            const Icon = item.icon;
                            const active = activeSection === item.id;

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => changeSection(item.id)}
                                    className={`
                                        flex w-full items-center gap-3 rounded-xl
                                        px-3 py-3 text-sm font-medium transition
                                        ${active
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                        }
                                    `}
                                >
                                    <Icon size={19} />
                                    {item.label}

                                    {active && (
                                        <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600" />
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-slate-100 p-4">
                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                                {user?.fullName || "Admin"}
                            </p>
                            <p className="text-xs text-slate-400">
                                Administrator
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="min-h-screen lg:ml-72">

                {/* TOP HEADER */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                                {navigation.find(
                                    item => item.id === activeSection
                                )?.label}
                            </h2>

                            <p className="hidden text-xs text-slate-500 sm:block">
                                Manage your ExpenseTrack application
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2">
                        <ShieldCheck size={16} className="text-indigo-600" />
                        <span className="text-xs font-semibold text-slate-700">
                            Admin
                        </span>
                    </div>
                </header>

                <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-7">

                    {/* ================= USERS SECTION ================= */}
                    {activeSection === "users" && (
                        <>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">
                                    User Management
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Manage registered accounts and permissions.
                                </p>
                            </div>

                            {/* STATISTICS */}
                            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                                {[
                                    {
                                        label: "Total Users",
                                        value: stats.totalUsers,
                                        icon: Users,
                                        color: "indigo"
                                    },
                                    {
                                        label: "Active Admins",
                                        value: stats.activeAdmins,
                                        icon: ShieldCheck,
                                        color: "emerald"
                                    },
                                    {
                                        label: "Normal Users",
                                        value: stats.normalUsers,
                                        icon: UserRound,
                                        color: "orange"
                                    }
                                ].map((stat) => {
                                    const Icon = stat.icon;

                                    return (
                                        <div
                                            key={stat.label}
                                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-slate-500">
                                                        {stat.label}
                                                    </p>
                                                    <h3 className="mt-2 text-3xl font-bold text-slate-900">
                                                        {statsLoading ? "..." : stat.value}
                                                    </h3>
                                                </div>

                                                <div className={`rounded-xl bg-${stat.color}-50 p-3 text-${stat.color}-600`}>
                                                    <Icon size={25} />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* USER TABLE */}
                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                                <div className="border-b border-slate-100 p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                Registered Users
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {totalElements} registered accounts
                                            </p>
                                        </div>

                                        <button
                                            onClick={fetchUsers}
                                            disabled={loading}
                                            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                                        >
                                            <RefreshCw size={15} />
                                            Refresh
                                        </button>
                                    </div>

                                    <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_150px_auto]">

                                        <div className="relative">
                                            <Search
                                                size={17}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                value={emailSearch}
                                                onChange={e => {
                                                    setEmailSearch(e.target.value);
                                                    setPage(0);
                                                }}
                                                placeholder="Search by email..."
                                                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <select
                                            value={roleFilter}
                                            onChange={e => {
                                                setRoleFilter(e.target.value);
                                                setPage(0);
                                            }}
                                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                                        >
                                            <option value="">All Roles</option>
                                            <option value="USER">Users</option>
                                            <option value="ADMIN">Admins</option>
                                        </select>

                                        <select
                                            value={pageSize}
                                            onChange={e => {
                                                setPageSize(Number(e.target.value));
                                                setPage(0);
                                            }}
                                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                                        >
                                            <option value={10}>10 per page</option>
                                            <option value={20}>20 per page</option>
                                            <option value={50}>50 per page</option>
                                            <option value={100}>100 per page</option>
                                        </select>

                                        <button
                                            onClick={() => {
                                                setEmailSearch("");
                                                setRoleFilter("");
                                                setPage(0);
                                            }}
                                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    {loading ? (
                                        <div className="p-12 text-center text-slate-500">
                                            <Loader2 className="mx-auto mb-2 animate-spin" />
                                            Loading users...
                                        </div>
                                    ) : users.length === 0 ? (
                                        <div className="p-12 text-center text-slate-500">
                                            No users found.
                                        </div>
                                    ) : (
                                        <table className="w-full min-w-[750px] text-left text-sm">
                                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                                <tr>
                                                    <th className="px-5 py-4">ID</th>
                                                    <th className="px-5 py-4">Full Name</th>
                                                    <th className="px-5 py-4">Email</th>
                                                    <th className="px-5 py-4">Role</th>
                                                    <th className="px-5 py-4">Created</th>
                                                    <th className="px-5 py-4 text-center">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {users.map(item => (
                                                    <tr
                                                        key={item.id}
                                                        className="border-t border-slate-100 hover:bg-slate-50"
                                                    >
                                                        <td className="px-5 py-4">#{item.id}</td>

                                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                                            {item.fullName}
                                                            {isCurrentUser(item.id) && (
                                                                <span className="ml-2 text-xs text-indigo-600">
                                                                    You
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td className="px-5 py-4 text-slate-600">
                                                            {item.email}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.role === "ADMIN"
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
                                                                    className="rounded-lg bg-indigo-50 p-2 text-indigo-600 disabled:opacity-30"
                                                                >
                                                                    <Pencil size={16} />
                                                                </button>

                                                                <button
                                                                    onClick={() => setDeleteUser(item)}
                                                                    disabled={isCurrentUser(item.id)}
                                                                    className="rounded-lg bg-red-50 p-2 text-red-600 disabled:opacity-30"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>

                                {totalPages > 0 && (
                                    <div className="flex items-center justify-between border-t border-slate-100 p-4">
                                        <span className="text-sm text-slate-500">
                                            Page {page + 1} of {totalPages}
                                        </span>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setPage(p => p - 1)}
                                                disabled={page === 0}
                                                className="rounded-lg border p-2 disabled:opacity-30"
                                            >
                                                <ChevronLeft size={18} />
                                            </button>

                                            <button
                                                onClick={() => setPage(p => p + 1)}
                                                disabled={page >= totalPages - 1}
                                                className="rounded-lg border p-2 disabled:opacity-30"
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </section>
                        </>
                    )}

                    {/* ================= REPORTS SECTION ================= */}
                    {activeSection === "reports" && (
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                            <div className="border-b border-slate-100 p-6">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                        <FileBarChart size={25} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">
                                            Download Reports
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            Export user records in your preferred format.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="grid gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            User Type
                                        </label>
                                        <select
                                            value={selectedRole}
                                            onChange={e => setSelectedRole(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                                        >
                                            <option value="ALL">All Users</option>
                                            <option value="USER">Only Users</option>
                                            <option value="ADMIN">Only Admins</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Export Format
                                        </label>
                                        <select
                                            value={selectedFormat}
                                            onChange={e => setSelectedFormat(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                                        >
                                            <option value="PDF">PDF Document</option>
                                            <option value="CSV">CSV Spreadsheet</option>
                                            <option value="XML">XML File</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            From Date
                                        </label>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            max={toDate || undefined}
                                            onChange={e => setFromDate(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            To Date
                                        </label>
                                        <input
                                            type="date"
                                            value={toDate}
                                            min={fromDate || undefined}
                                            onChange={e => setToDate(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-sm text-slate-500">
                                        <Info size={15} className="mr-1 inline" />
                                        Leave dates empty to include all matching users.
                                    </p>

                                    <button
                                        onClick={handleExportUsers}
                                        disabled={exportLoading}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        {exportLoading ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Generating...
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
                        </section>
                    )}

                    {/* ================= CATEGORIES SECTION ================= */}
                    {activeSection === "categories" && (
                        <>
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900">
                                        Category Management
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Manage global expense categories and their images.
                                    </p>
                                </div>

                                <button
                                    onClick={openCreateCategory}
                                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    <Plus size={18} />
                                    Add Category
                                </button>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-slate-900">
                                            All Categories
                                        </h3>
                                        <p className="text-sm text-slate-500">
                                            {categories.length} active categories
                                        </p>
                                    </div>

                                    <button
                                        onClick={fetchCategories}
                                        disabled={categoriesLoading}
                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                                    >
                                        <RefreshCw size={17} />
                                    </button>
                                </div>

                                {categoriesLoading ? (
                                    <div className="p-12 text-center text-slate-500">
                                        <Loader2 className="mx-auto mb-2 animate-spin" />
                                        Loading categories...
                                    </div>
                                ) : categories.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center">
                                        <Tags className="mx-auto mb-3 text-slate-300" size={35} />
                                        <p className="font-semibold text-slate-700">
                                            No categories found
                                        </p>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Add your first global category.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        {categories.map(category => (
                                            <div
                                                key={category.id}
                                                className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
                                            >
                                                <div className="flex h-40 items-center justify-center bg-slate-50">
                                                    {category.imageUrl ? (
                                                        <img
                                                            src={resolveImageUrl(category.imageUrl)}
                                                            alt={category.name}
                                                            className="h-full w-full object-contain p-2"
                                                        />
                                                    ) : (
                                                        <ImagePlus
                                                            size={35}
                                                            className="text-slate-300"
                                                        />
                                                    )}
                                                </div>

                                                <div className="p-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <h4 className="truncate font-bold text-slate-800">
                                                                {category.name}
                                                            </h4>
                                                            <p className="mt-1 text-xs text-slate-400">
                                                                Category #{category.id}
                                                            </p>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => openEditCategory(category)}
                                                                title="Edit category"
                                                                className="rounded-lg bg-indigo-50 p-2 text-indigo-600 hover:bg-indigo-100"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                onClick={() => setDeleteCategory(category)}
                                                                title="Delete category"
                                                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* ================= EDIT USER MODAL ================= */}
            {selectedUser && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b p-5">
                            <h2 className="text-lg font-bold">Update User</h2>
                            <button onClick={() => setSelectedUser(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateUser} className="space-y-4 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    User ID
                                </label>
                                <input
                                    value={selectedUser.id}
                                    disabled
                                    className="w-full rounded-lg border bg-slate-100 p-3"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Full Name
                                </label>
                                <input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleUserChange}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Email
                                </label>
                                <input
                                    value={selectedUser.email}
                                    disabled
                                    className="w-full rounded-lg border bg-slate-100 p-3"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Role
                                </label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleUserChange}
                                    className="w-full rounded-lg border bg-white p-3"
                                >
                                    <option value="USER">USER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedUser(null)}
                                    className="rounded-lg border px-5 py-2.5"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= DELETE USER MODAL ================= */}
            {deleteUser && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <Trash2 size={22} />
                            </div>
                            <h2 className="text-lg font-bold">
                                Delete User?
                            </h2>
                        </div>

                        <p className="text-sm leading-6 text-slate-600">
                            Are you sure you want to deactivate{" "}
                            <strong>{deleteUser.fullName}</strong>?
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setDeleteUser(null)}
                                disabled={deleting}
                                className="rounded-lg border px-4 py-2.5"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDeleteUser}
                                disabled={deleting}
                                className="rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete User"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= CATEGORY FORM MODAL ================= */}
            {categoryModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b p-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {selectedCategory ? "Update Category" : "Add Category"}
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Categories are shared with all users.
                                </p>
                            </div>

                            <button
                                onClick={closeCategoryModal}
                                disabled={categorySaving}
                                className="rounded-lg p-2 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveCategory} className="space-y-5 p-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Category Name
                                </label>
                                <input
                                    value={categoryForm.name}
                                    onChange={e => setCategoryForm(prev => ({
                                        ...prev,
                                        name: e.target.value
                                    }))}
                                    placeholder="e.g. Food, Shopping, Travel"
                                    required
                                    maxLength={100}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Category Image
                                </label>

                                <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-indigo-400">

                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt="Category preview"
                                            className="h-48 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="p-8 text-center">
                                            <ImagePlus className="mx-auto mb-3 text-slate-400" size={35} />
                                            <p className="text-sm font-semibold text-slate-600">
                                                Click to upload image
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                JPG, PNG or WEBP · Maximum 5 MB
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleCategoryImage}
                                        className="hidden"
                                    />
                                </label>

                                {selectedCategory && (
                                    <p className="mt-2 text-xs text-slate-500">
                                        Leave the image unchanged to keep the existing image.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={closeCategoryModal}
                                    disabled={categorySaving}
                                    className="rounded-lg border px-5 py-2.5 text-sm font-semibold"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={categorySaving}
                                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {categorySaving && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}
                                    {categorySaving
                                        ? "Saving..."
                                        : selectedCategory
                                            ? "Update Category"
                                            : "Create Category"
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= DELETE CATEGORY MODAL ================= */}
            {deleteCategory && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <Trash2 size={22} />
                            </div>
                            <h2 className="text-lg font-bold">
                                Delete Category?
                            </h2>
                        </div>

                        <p className="text-sm leading-6 text-slate-600">
                            Are you sure you want to delete{" "}
                            <strong>{deleteCategory.name}</strong>?
                            This category will no longer be available for new expenses.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setDeleteCategory(null)}
                                disabled={categoryDeleting}
                                className="rounded-lg border px-4 py-2.5"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDeleteCategory}
                                disabled={categoryDeleting}
                                className="rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white disabled:opacity-50"
                            >
                                {categoryDeleting
                                    ? "Deleting..."
                                    : "Delete Category"
                                }
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
