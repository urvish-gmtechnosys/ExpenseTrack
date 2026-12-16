import { useCallback, useEffect, useMemo, useState } from "react";
import {
    LayoutDashboard,
    Receipt,
    Tags,
    ChartPie,
    Wallet,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Menu,
    LogOut,
    CalendarDays,
    ArrowUpRight,
    RefreshCw,
} from "lucide-react";

import handleApiError from '../utils/handleApiError'

import { useAuth } from "../context/AuthContext";
import expenseService from "../services/expenseService";
import categoryService from "../services/categoryService";
import toast from "react-hot-toast";

const initialExpense = {
    title: "",
    amount: "",
    expenseDate: new Date().toISOString().slice(0, 10),
    description: "",
    categoryId: "",
};

const initialCategory = {
    name: "",
};

const unwrap = (response) => response?.data ?? response;

const formatAmount = (amount) =>
    `₹${Number(amount ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const navigation = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "expenses", label: "Expenses", icon: Receipt },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "analytics", label: "Analytics", icon: ChartPie },
];

const Dashboard = () => {
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] = useState("overview");
    const [mobileMenu, setMobileMenu] = useState(false);

    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [summary, setSummary] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );

    const [search, setSearch] = useState("");
    const [filterCategory, setFilterCategory] = useState("");

    const [expenseFormOpen, setExpenseFormOpen] = useState(false);
    const [categoryFormOpen, setCategoryFormOpen] = useState(false);

    const [editingExpenseId, setEditingExpenseId] = useState(null);
    const [editingCategoryId, setEditingCategoryId] = useState(null);

    const [expenseForm, setExpenseForm] = useState(initialExpense);
    const [categoryForm, setCategoryForm] = useState(initialCategory);

    // Fetch all dashboard data
    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);

            const [expenseResponse, categoryResponse, summaryResponse] =
                await Promise.all([
                    expenseService.getAll({
                        page: 0,
                        size: 100,
                        sortBy: "expenseDate",
                        direction: "desc",
                    }),
                    categoryService.getAll(),
                    expenseService.getSummary(month),
                ]);

            const expenseData = unwrap(expenseResponse);
            const categoryData = unwrap(categoryResponse);
            const summaryData = unwrap(summaryResponse);

            setExpenses(
                Array.isArray(expenseData)
                    ? expenseData
                    : expenseData?.content ?? []
            );

            setCategories(
                Array.isArray(categoryData)
                    ? categoryData
                    : categoryData?.content ?? []
            );

            setSummary(summaryData?.success === false ? null : summaryData);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to load dashboard data"
            );
        } finally {
            setLoading(false);
        }
    }, [month]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Filter expenses
    const filteredExpenses = useMemo(() => {
        return expenses.filter((expense) => {
            const matchesSearch = expense.title
                ?.toLowerCase()
                .includes(search.toLowerCase());

            const matchesCategory =
                !filterCategory ||
                String(expense.categoryId ?? expense.category?.id) ===
                String(filterCategory);

            return matchesSearch && matchesCategory;
        });
    }, [expenses, search, filterCategory]);

    // Expense form
    const openExpenseForm = async (id = null) => {
        if (id) {
            try {
                const response = await expenseService.getById(id);
                const expense = unwrap(response);

                setExpenseForm({
                    title: expense.title ?? "",
                    amount: expense.amount ?? "",
                    expenseDate: expense.expenseDate ?? "",
                    description: expense.description ?? "",
                    categoryId:
                        expense.categoryId ?? expense.category?.id ?? "",
                });

                setEditingExpenseId(id);
            } catch {
                toast.error("Unable to load expense");
                return;
            }
        } else {
            setExpenseForm(initialExpense);
            setEditingExpenseId(null);
        }

        setExpenseFormOpen(true);
    };

    // const handleExpenseSubmit = async (event) => {
    //     event.preventDefault();

    //     try {
    //         setSaving(true);

    //         const payload = {
    //             ...expenseForm,
    //             amount: Number(expenseForm.amount),
    //             categoryId: Number(expenseForm.categoryId),
    //         };

    //         if (editingExpenseId) {
    //             await expenseService.update(editingExpenseId, payload);
    //             toast.success("Expense updated successfully");
    //         } else {
    //             await expenseService.create(payload);
    //             toast.success("Expense added successfully");
    //         }

    //         setExpenseFormOpen(false);
    //         setExpenseForm(initialExpense);
    //         setEditingExpenseId(null);

    //         await fetchDashboardData();
    //     } catch (error) {
    //         toast.error(
    //             error.response?.data?.message || "Unable to save expense"
    //         );
    //     } finally {
    //         setSaving(false);
    //     }
    // };

    const handleExpenseSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            const payload = {
                ...expenseForm,
                amount: Number(expenseForm.amount),
                categoryId: Number(expenseForm.categoryId),
            };

            if (editingExpenseId) {
                await expenseService.update(editingExpenseId, payload);
                toast.success("Expense updated successfully");
            } else {
                await expenseService.create(payload);
                toast.success("Expense added successfully");
            }

            setExpenseFormOpen(false);
            setExpenseForm(initialExpense);
            setEditingExpenseId(null);

            await fetchDashboardData();

        } catch (error) {
            handleApiError(error, "Unable to save expense");

        } finally {
            setSaving(false);
        }
    };


    // const handleExpenseDelete = async (id) => {
    //     if (!window.confirm("Are you sure you want to delete this expense?")) {
    //         return;
    //     }

    //     try {
    //         await expenseService.delete(id);
    //         toast.success("Expense deleted");
    //         await fetchDashboardData();
    //     } catch {
    //         toast.error("Unable to delete expense");
    //     }
    // };


    const handleExpenseDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) {
            return;
        }

        try {
            await expenseService.delete(id);
            toast.success("Expense deleted");
            await fetchDashboardData();

        } catch (error) {
            handleApiError(error, "Unable to delete expense");
        }
    };


    // Category form
    const openCategoryForm = (category = null) => {
        if (category) {
            setCategoryForm({ name: category.name });
            setEditingCategoryId(category.id);
        } else {
            setCategoryForm(initialCategory);
            setEditingCategoryId(null);
        }

        setCategoryFormOpen(true);
    };

    const handleCategorySubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            if (editingCategoryId) {
                await categoryService.update(
                    editingCategoryId,
                    categoryForm
                );
                toast.success("Category updated");
            } else {
                await categoryService.create(categoryForm);
                toast.success("Category created");
            }

            setCategoryFormOpen(false);
            setCategoryForm(initialCategory);
            setEditingCategoryId(null);

            await fetchDashboardData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to save category"
            );
        } finally {
            setSaving(false);
        }
    };

    // const handleCategoryDelete = async (id) => {
    //     if (!window.confirm("Are you sure you want to delete this category?")) {
    //         return;
    //     }

    //     try {
    //         await categoryService.delete(id);
    //         toast.success("Category deleted");
    //         await fetchDashboardData();
    //     } catch (error) {
    //         toast.error(
    //             error.response?.data?.message ||
    //             "Unable to delete category. It may contain expenses."
    //         );
    //     }
    // };

    const handleCategoryDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this category?")) {
            return;
        }

        try {
            await categoryService.delete(id);
            toast.success("Category deleted");
            await fetchDashboardData();

        } catch (error) {
            handleApiError(
                error,
                "Unable to delete category. It may contain expenses."
            );
        }
    };

    const changeTab = (tab) => {
        setActiveTab(tab);
        setMobileMenu(false);
    };

    const totalSpent = Number(summary?.totalSpent ?? 0);
    const breakdown = summary?.categoryBreakdown ?? [];

    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    // Reusable expense table
    const ExpenseTable = ({ items }) => (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                        <th className="px-5 py-4 font-semibold">Expense</th>
                        <th className="px-5 py-4 font-semibold">Category</th>
                        <th className="px-5 py-4 font-semibold">Date</th>
                        <th className="px-5 py-4 text-right font-semibold">Amount</th>
                        <th className="px-5 py-4 text-right font-semibold">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {items.map((expense) => (
                        <tr
                            key={expense.id}
                            className="border-b border-slate-50 transition hover:bg-slate-50"
                        >
                            <td className="px-5 py-4">
                                <p className="font-semibold text-slate-800">
                                    {expense.title}
                                </p>
                                {expense.description && (
                                    <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                                        {expense.description}
                                    </p>
                                )}
                            </td>

                            <td className="px-5 py-4 text-slate-500">
                                {expense.categoryName ??
                                    expense.category?.name ??
                                    categories.find(
                                        (category) =>
                                            category.id === expense.categoryId
                                    )?.name ??
                                    "-"}
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                {expense.expenseDate}
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-slate-800">
                                {formatAmount(expense.amount)}
                            </td>

                            <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => openExpenseForm(expense.id)}
                                        title="Edit expense"
                                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        onClick={() => handleExpenseDelete(expense.id)}
                                        title="Delete expense"
                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {items.length === 0 && (
                <div className="p-10 text-center">
                    <Receipt className="mx-auto mb-3 text-slate-300" size={35} />
                    <p className="font-medium text-slate-600">
                        No expenses found
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                        Add an expense to get started.
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F6F7FB] text-slate-800">

            {/* Mobile top bar */}
            <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
                <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-indigo-600 p-2 text-white">
                        <Wallet size={19} />
                    </div>
                    <span className="font-bold">ExpenseTrack</span>
                </div>

                <button
                    onClick={() => setMobileMenu(!mobileMenu)}
                    className="rounded-lg p-2 hover:bg-slate-100"
                    aria-label="Toggle navigation"
                >
                    {mobileMenu ? <X /> : <Menu />}
                </button>
            </header>

            <div className="mx-auto flex min-h-screen max-w-[1600px]">

                {/* Sidebar */}
                <aside
                    className={`${mobileMenu ? "fixed inset-0 top-[57px] z-20 block" : "hidden"
                        } w-64 shrink-0 border-r border-slate-200 bg-white p-5 lg:sticky lg:top-0 lg:block lg:h-screen`}
                >
                    <div className="mb-10 hidden items-center gap-3 lg:flex">
                        <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
                            <Wallet size={21} />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight">
                                ExpenseTrack
                            </h1>
                            <p className="text-[11px] text-slate-400">
                                Personal finance
                            </p>
                        </div>
                    </div>

                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Workspace
                    </p>

                    <nav className="space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = activeTab === item.id;

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => changeTab(item.id)}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                        }`}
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

                    <div className="absolute bottom-5 left-5 right-5 hidden border-t border-slate-100 pt-5 lg:block">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                                {(user?.fullName ?? "U").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">
                                    {user?.fullName ?? "User"}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                    {user?.email}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={logout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-50"
                        >
                            <LogOut size={18} />
                            Logout
                        </button>
                    </div>

                    <button
                        onClick={logout}
                        className="mt-8 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 hover:bg-red-50 lg:hidden"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </aside>

                {/* Main content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-9">

                    {/* Page heading */}
                    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-1 text-sm text-slate-400">{today}</p>
                            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                {activeTab === "overview" && "Dashboard"}
                                {activeTab === "expenses" && "Your Expenses"}
                                {activeTab === "categories" && "Categories"}
                                {activeTab === "analytics" && "Monthly Analytics"}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Welcome back, {user?.fullName?.split(" ")[0] ?? "User"}.
                                Here's your financial overview.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={fetchDashboardData}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </button>

                            <button
                                onClick={() => openExpenseForm()}
                                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                            >
                                <Plus size={17} />
                                Add expense
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center">
                            <div className="text-center">
                                <RefreshCw
                                    className="mx-auto mb-3 animate-spin text-indigo-600"
                                    size={30}
                                />
                                <p className="text-sm text-slate-500">
                                    Loading your financial data...
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* OVERVIEW */}
                            {activeTab === "overview" && (
                                <>
                                    <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        <div className="rounded-2xl bg-indigo-600 p-6 text-white shadow-lg shadow-indigo-100">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-indigo-100">
                                                    Total spent this month
                                                </span>
                                                <Wallet size={22} />
                                            </div>
                                            <h3 className="mt-5 text-3xl font-extrabold">
                                                {formatAmount(totalSpent)}
                                            </h3>
                                            <p className="mt-2 text-xs text-indigo-100">
                                                Monthly spending overview
                                            </p>
                                        </div>

                                        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-slate-500">
                                                    Total transactions
                                                </span>
                                                <Receipt className="text-indigo-600" size={22} />
                                            </div>
                                            <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                                {expenses.length}
                                            </h3>
                                            <p className="mt-2 text-xs text-slate-400">
                                                Loaded transactions
                                            </p>
                                        </div>

                                        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:col-span-2 xl:col-span-1">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-slate-500">
                                                    Your categories
                                                </span>
                                                <Tags className="text-indigo-600" size={22} />
                                            </div>
                                            <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                                {categories.length}
                                            </h3>
                                            <p className="mt-2 text-xs text-slate-400">
                                                Available spending categories
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mb-7 grid gap-6 xl:grid-cols-[1.5fr_1fr]">

                                        {/* Recent expenses */}
                                        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                                            <div className="flex items-center justify-between border-b border-slate-100 p-5">
                                                <div>
                                                    <h3 className="font-bold text-slate-900">
                                                        Recent Expenses
                                                    </h3>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Your latest transactions
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => changeTab("expenses")}
                                                    className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                                                >
                                                    View all <ArrowUpRight size={14} />
                                                </button>
                                            </div>
                                            <ExpenseTable items={expenses.slice(0, 5)} />
                                        </section>

                                        {/* Category spending */}
                                        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                            <div className="mb-6">
                                                <h3 className="font-bold text-slate-900">
                                                    Spending by Category
                                                </h3>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Monthly spending distribution
                                                </p>
                                            </div>

                                            {breakdown.length ? (
                                                <div className="space-y-6">
                                                    {breakdown.map((item) => {
                                                        const percent =
                                                            totalSpent > 0
                                                                ? (Number(item.totalSpent) / totalSpent) * 100
                                                                : 0;

                                                        return (
                                                            <div key={item.categoryId}>
                                                                <div className="mb-2 flex justify-between gap-2 text-sm">
                                                                    <span className="font-medium text-slate-700">
                                                                        {item.categoryName}
                                                                    </span>
                                                                    <span className="font-semibold text-slate-900">
                                                                        {formatAmount(item.totalSpent)}
                                                                    </span>
                                                                </div>
                                                                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                                                    <div
                                                                        className="h-full rounded-full bg-indigo-600 transition-all duration-700"
                                                                        style={{ width: `${percent}%` }}
                                                                    />
                                                                </div>
                                                                <p className="mt-1 text-right text-[11px] text-slate-400">
                                                                    {percent.toFixed(1)}%
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="py-8 text-center text-sm text-slate-400">
                                                    No spending data for this month.
                                                </p>
                                            )}
                                        </section>
                                    </div>

                                    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                            <div>
                                                <h3 className="font-bold text-slate-900">
                                                    Take control of your spending
                                                </h3>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Keep your expenses organized and your categories updated.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => changeTab("categories")}
                                                className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                                            >
                                                Manage categories
                                            </button>
                                        </div>
                                    </section>
                                </>
                            )}

                            {/* EXPENSES */}
                            {activeTab === "expenses" && (
                                <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                All Expenses
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Manage your transactions
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                                                <Search size={17} className="text-slate-400" />
                                                <input
                                                    value={search}
                                                    onChange={(e) => setSearch(e.target.value)}
                                                    placeholder="Search expenses..."
                                                    className="w-full py-2.5 text-sm outline-none sm:w-44"
                                                />
                                            </div>

                                            <select
                                                value={filterCategory}
                                                onChange={(e) => setFilterCategory(e.target.value)}
                                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                                            >
                                                <option value="">All categories</option>
                                                {categories.map((category) => (
                                                    <option key={category.id} value={category.id}>
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <ExpenseTable items={filteredExpenses} />
                                </section>
                            )}

                            {/* CATEGORIES */}
                            {activeTab === "categories" && (
                                <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                                    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                Manage Categories
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Organize your expenses into groups
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => openCategoryForm()}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                        >
                                            <Plus size={17} />
                                            Add category
                                        </button>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        {categories.map((category) => (
                                            <div
                                                key={category.id}
                                                className="group rounded-2xl border border-slate-100 p-5 transition hover:border-indigo-200 hover:shadow-md"
                                            >
                                                <div className="mb-5 flex items-start justify-between">
                                                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                                        <Tags size={21} />
                                                    </div>
                                                    <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                                        <button
                                                            onClick={() => openCategoryForm(category)}
                                                            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                                            aria-label="Edit category"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleCategoryDelete(category.id)}
                                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                            aria-label="Delete category"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <h4 className="font-bold text-slate-800">
                                                    {category.name}
                                                </h4>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Category #{category.id}
                                                </p>
                                            </div>
                                        ))}

                                        <button
                                            onClick={() => openCategoryForm()}
                                            className="flex min-h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                                        >
                                            <Plus size={25} />
                                            <span className="mt-2 text-sm font-semibold">
                                                Create category
                                            </span>
                                        </button>
                                    </div>
                                </section>
                            )}

                            {/* ANALYTICS */}
                            {activeTab === "analytics" && (
                                <>
                                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                Monthly Spending Report
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Understand where your money goes.
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                                            <CalendarDays size={17} className="text-slate-400" />
                                            <input
                                                type="month"
                                                value={month}
                                                onChange={(e) => setMonth(e.target.value)}
                                                className="bg-transparent py-2.5 text-sm outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-6 rounded-2xl bg-indigo-600 p-7 text-white shadow-lg shadow-indigo-100">
                                        <p className="text-sm text-indigo-100">
                                            Total spending in {summary?.month ?? month}
                                        </p>
                                        <h2 className="mt-3 text-4xl font-extrabold">
                                            {formatAmount(totalSpent)}
                                        </h2>
                                        <p className="mt-3 text-xs text-indigo-100">
                                            Across {breakdown.length} spending categories
                                        </p>
                                    </div>

                                    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                                        <h3 className="mb-6 font-bold text-slate-900">
                                            Category Breakdown
                                        </h3>

                                        {breakdown.length ? (
                                            <div className="space-y-7">
                                                {breakdown.map((item) => {
                                                    const percent =
                                                        totalSpent > 0
                                                            ? (Number(item.totalSpent) / totalSpent) * 100
                                                            : 0;

                                                    return (
                                                        <div key={item.categoryId}>
                                                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                                                <span className="font-semibold text-slate-700">
                                                                    {item.categoryName}
                                                                </span>
                                                                <div className="text-sm">
                                                                    <span className="font-bold text-slate-900">
                                                                        {formatAmount(item.totalSpent)}
                                                                    </span>
                                                                    <span className="ml-2 text-slate-400">
                                                                        {percent.toFixed(1)}%
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                                                <div
                                                                    className="h-full rounded-full bg-indigo-600 transition-all duration-700"
                                                                    style={{ width: `${percent}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="py-10 text-center text-sm text-slate-400">
                                                No spending data available for this month.
                                            </p>
                                        )}
                                    </section>
                                </>
                            )}
                        </>
                    )}

                    <footer className="mt-10 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                        ExpenseTrack · Manage your money with clarity.
                    </footer>
                </main>
            </div>

            {/* EXPENSE MODAL */}
            {expenseFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={handleExpenseSubmit}
                        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">
                                    {editingExpenseId ? "Edit Expense" : "Add Expense"}
                                </h3>
                                <p className="mt-1 text-sm text-slate-400">
                                    Enter your transaction details.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setExpenseFormOpen(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium">
                                    Expense title
                                </label>
                                <input
                                    // required
                                    maxLength={100}
                                    value={expenseForm.title}
                                    onChange={(e) =>
                                        setExpenseForm({ ...expenseForm, title: e.target.value })
                                    }
                                    placeholder="e.g. Grocery shopping"
                                    className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium">
                                        Amount (₹)
                                    </label>
                                    <input
                                        // required
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={expenseForm.amount}
                                        onChange={(e) =>
                                            setExpenseForm({ ...expenseForm, amount: e.target.value })
                                        }
                                        placeholder="0.00"
                                        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium">
                                        Date
                                    </label>
                                    <input
                                        // required
                                        type="date"
                                        value={expenseForm.expenseDate}
                                        onChange={(e) =>
                                            setExpenseForm({
                                                ...expenseForm,
                                                expenseDate: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">
                                    Category
                                </label>
                                <select
                                    // required
                                    value={expenseForm.categoryId}
                                    onChange={(e) =>
                                        setExpenseForm({
                                            ...expenseForm,
                                            categoryId: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-indigo-500"
                                >
                                    <option value="">Select category</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={expenseForm.description}
                                    onChange={(e) =>
                                        setExpenseForm({
                                            ...expenseForm,
                                            description: e.target.value,
                                        })
                                    }
                                    placeholder="Optional notes..."
                                    className="w-full resize-none rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setExpenseFormOpen(false)}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={saving}
                                className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : editingExpenseId ? "Update Expense" : "Save Expense"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* CATEGORY MODAL */}
            {categoryFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={handleCategorySubmit}
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-slate-900">
                                {editingCategoryId ? "Edit Category" : "New Category"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setCategoryFormOpen(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <label className="mb-1.5 block text-sm font-medium">
                            Category name
                        </label>
                        <input
                            required
                            maxLength={50}
                            value={categoryForm.name}
                            onChange={(e) =>
                                setCategoryForm({ name: e.target.value })
                            }
                            placeholder="e.g. Food"
                            className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                        />

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setCategoryFormOpen(false)}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={saving}
                                className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Category"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
