
import { useCallback, useEffect, useState } from "react";
import {
    FileChartColumn,
    FileText,
    FileSpreadsheet,
    FileCode,
    Download,
    CalendarRange,
    IndianRupee,
    Filter,
    RefreshCw,
    CheckCircle2,
    Clock,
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
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import handleApiError from "../utils/handleApiError";
import { useAuth } from "../context/AuthContext";
import expenseService from "../services/expenseService";
import categoryService from "../services/categoryService";
import toast from "react-hot-toast";
import reportService from "../services/reportService";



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

// Handles both Axios responses and ApiResponse<T> wrappers.
const unwrap = (response) => {
    const body = response?.data ?? response;
    return body?.data ?? body;
};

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
    { id: "reports", label: "Reports", icon: FileChartColumn }
];


const parseDate = (dateString) => {
    if (!dateString) return null;

    const [day, month, year] = dateString.split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );
};

const Dashboard = () => {
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] = useState("overview");
    const [mobileMenu, setMobileMenu] = useState(false);

    // Dashboard data
    const [expenses, setExpenses] = useState([]);
    const [totalExpenseCount, setTotalExpenseCount] = useState(0);
    const [categories, setCategories] = useState([]);
    const [summary, setSummary] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Analytics
    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );

    // Expense pagination
    const [expensePage, setExpensePage] = useState({
        content: [],
        number: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
    });

    const [expensePageNumber, setExpensePageNumber] = useState(0);
    const [expensePageSize, setExpensePageSize] = useState(10);
    const [expenseListLoading, setExpenseListLoading] = useState(false);

    // Expense filters
    const [search, setSearch] = useState("");
    const [filterCategory, setFilterCategory] = useState("");

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    // REPORT STATES

    const [reportPeriod, setReportPeriod] = useState("THIS_MONTH");

    const [reportFromDate, setReportFromDate] = useState("");
    const [reportToDate, setReportToDate] = useState("");

    const [selectedMonths, setSelectedMonths] = useState([]);
    const [monthToAdd, setMonthToAdd] = useState("");

    const [reportCategories, setReportCategories] = useState([]);

    const [minAmount, setMinAmount] = useState("");
    const [maxAmount, setMaxAmount] = useState("");

    const [reportFormat, setReportFormat] = useState("PDF");

    const [reportLoading, setReportLoading] = useState(false);

    const [reportError, setReportError] = useState("");
    const [reportSuccess, setReportSuccess] = useState("");

    const handleReportFromDateChange = (value) => {
        setReportFromDate(value);

        if (reportToDate && reportToDate <= value) {
            setReportToDate("");
        }

        setReportError("");
    };

    const handleReportToDateChange = (value) => {
        if (reportFromDate && value <= reportFromDate) {
            setReportError("To date must be greater than From date.");
            return;
        }

        setReportToDate(value);
        setReportError("");
    };

    const addReportMonth = () => {
        if (!monthToAdd) return;

        if (selectedMonths.includes(monthToAdd)) {
            setReportError("This month is already selected.");
            return;
        }

        setSelectedMonths((previous) =>
            [...previous, monthToAdd].sort()
        );

        setMonthToAdd("");
        setReportError("");
    };

    const removeReportMonth = (month) => {
        setSelectedMonths((previous) =>
            previous.filter((item) => item !== month)
        );
    };


    const handleReportCategoryChange = (categoryId) => {
        const id = Number(categoryId);

        if (!id) return;

        setReportCategories((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const resetReportFilters = () => {
        setReportPeriod("THIS_MONTH");

        setReportFromDate("");
        setReportToDate("");

        setSelectedMonths([]);
        setMonthToAdd("");

        setReportCategories([]);

        setMinAmount("");
        setMaxAmount("");

        setReportFormat("PDF");

        setReportError("");
        setReportSuccess("");
    };

    // Modals
    const [expenseFormOpen, setExpenseFormOpen] = useState(false);
    const [categoryFormOpen, setCategoryFormOpen] = useState(false);

    const [editingExpenseId, setEditingExpenseId] = useState(null);
    const [editingCategoryId, setEditingCategoryId] = useState(null);

    const [expenseForm, setExpenseForm] = useState(initialExpense);
    const [categoryForm, setCategoryForm] = useState(initialCategory);

    const generateExpenseReport = async () => {
        try {
            setReportError("");
            setReportSuccess("");

            // Validate custom date range
            if (reportPeriod === "CUSTOM_RANGE") {
                if (!reportFromDate || !reportToDate) {
                    setReportError(
                        "Please select both From Date and To Date."
                    );
                    return;
                }

                if (reportToDate <= reportFromDate) {
                    setReportError(
                        "To Date must be greater than From Date."
                    );
                    return;
                }
            }

            // Validate selected months
            if (
                reportPeriod === "SELECTED_MONTHS" &&
                selectedMonths.length === 0
            ) {
                setReportError(
                    "Please select at least one month."
                );
                return;
            }

            // Validate amount range
            const min = minAmount === "" ? null : Number(minAmount);
            const max = maxAmount === "" ? null : Number(maxAmount);

            if (
                (min !== null && (!Number.isFinite(min) || min < 0)) ||
                (max !== null && (!Number.isFinite(max) || max < 0))
            ) {
                setReportError("Please enter valid amounts.");
                return;
            }

            if (
                min !== null &&
                max !== null &&
                min > max
            ) {
                setReportError(
                    "Minimum amount cannot exceed maximum amount."
                );
                return;
            }

            setReportLoading(true);

            // Prepare request matching ExpenseReportRequest DTO
            const payload = {
                period: reportPeriod,

                fromDate:
                    reportPeriod === "CUSTOM_RANGE"
                        ? reportFromDate
                        : null,

                toDate:
                    reportPeriod === "CUSTOM_RANGE"
                        ? reportToDate
                        : null,

                selectedMonths:
                    reportPeriod === "SELECTED_MONTHS"
                        ? selectedMonths
                        : [],

                categoryIds: reportCategories,

                minAmount: min,
                maxAmount: max,

                format: reportFormat,
            };

            // Request generated file from backend
            // const response = await api.post(
            //     "/api/expenses/reports/export",
            //     payload,
            //     {
            //         responseType: "blob",
            //     }
            // );

            const response = await reportService.exportReport(payload);

            // Create browser downloadable file
            const blob = new Blob(
                [response.data],
                {
                    type: response.headers["content-type"] ||
                        "application/octet-stream",
                }
            );

            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = downloadUrl;

            // Use filename from backend when available
            const disposition =
                response.headers["content-disposition"] || "";

            const filenameMatch = disposition.match(
                /filename="?([^";]+)"?/i
            );

            const extension = reportFormat.toLowerCase();

            link.download =
                filenameMatch?.[1] ||
                `Expense_Report_${new Date()
                    .toISOString()
                    .slice(0, 10)}.${extension}`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            window.URL.revokeObjectURL(downloadUrl);

            setReportSuccess(
                `${reportFormat} report generated and downloaded successfully.`
            );

        } catch (error) {
            let message = "Unable to generate expense report.";

            // Axios receives error responses as Blob too
            if (error.response?.data instanceof Blob) {
                try {
                    const errorData = JSON.parse(
                        await error.response.data.text()
                    );

                    message = errorData.message || message;
                } catch {
                    // Keep fallback message
                }
            } else {
                message =
                    error.response?.data?.message ||
                    error.message ||
                    message;
            }

            setReportError(message);

        } finally {
            setReportLoading(false);
        }
    };

    // Fetch overview, categories and analytics data.
    // Only the latest 5 expenses are needed for the overview.
    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);

            const [
                expenseResponse,
                categoryResponse,
                summaryResponse,
            ] = await Promise.all([
                expenseService.getAll({
                    page: 0,
                    size: 5,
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

            setTotalExpenseCount(
                expenseData?.totalElements ??
                (Array.isArray(expenseData) ? expenseData.length : 0)
            );

            setCategories(
                Array.isArray(categoryData)
                    ? categoryData
                    : categoryData?.content ?? []
            );

            setSummary(summaryData?.success === false ? null : summaryData);
        } catch (error) {
            handleApiError(error, "Unable to load dashboard data");
        } finally {
            setLoading(false);
        }
    }, [month]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Fetch one page of expenses from Spring Boot.
    const fetchExpensePage = useCallback(async () => {
        try {
            setExpenseListLoading(true);

            const response = await expenseService.getAll({
                page: expensePageNumber,
                size: expensePageSize,

                // Existing filters
                categoryId: filterCategory || undefined,
                search: debouncedSearch || undefined,

                // Date filters
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,

                // Sorting
                sortBy: "expenseDate",
                direction: "desc",
            });

            const pageData = unwrap(response);

            const content = Array.isArray(pageData)
                ? pageData
                : pageData?.content ?? [];

            const totalElements =
                pageData?.totalElements ?? content.length;

            const totalPages =
                pageData?.totalPages ??
                Math.ceil(totalElements / expensePageSize);

            // Handle deleting the last item on a page
            if (
                content.length === 0 &&
                expensePageNumber > 0 &&
                totalElements > 0
            ) {
                setExpensePageNumber((previous) => previous - 1);
                return;
            }

            setExpensePage({
                content,
                number: pageData?.number ?? expensePageNumber,
                size: pageData?.size ?? expensePageSize,
                totalElements,
                totalPages,
                first: pageData?.first ?? expensePageNumber === 0,
                last:
                    pageData?.last ??
                    expensePageNumber >= totalPages - 1,
            });

        } catch (error) {
            handleApiError(error, "Unable to load expenses");
        } finally {
            setExpenseListLoading(false);
        }
    }, [
        expensePageNumber,
        expensePageSize,
        filterCategory,
        debouncedSearch,
        fromDate,
        toDate,
    ]);

    useEffect(() => {
        setExpensePageNumber(0);
    }, [
        debouncedSearch,
        filterCategory,
        fromDate,
        toDate,
    ]);

    // Fetch expense pages only when the Expenses tab is active.
    useEffect(() => {
        if (activeTab === "expenses") {
            fetchExpensePage();
        }
    }, [activeTab, fetchExpensePage]);

    // Reset to page zero whenever the filters change.
    useEffect(() => {
        setExpensePageNumber(0);
    }, [
        debouncedSearch,
        filterCategory,
        fromDate,
        toDate,
    ]);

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
                        expense.categoryId ??
                        expense.category?.id ??
                        "",
                });

                setEditingExpenseId(id);
            } catch (error) {
                handleApiError(error, "Unable to load expense");
                return;
            }
        } else {
            setExpenseForm(initialExpense);
            setEditingExpenseId(null);
        }

        setExpenseFormOpen(true);
    };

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

                // Show the first page after creating an expense.
                setExpensePageNumber(0);
            }

            setExpenseFormOpen(false);
            setExpenseForm(initialExpense);
            setEditingExpenseId(null);

            await fetchDashboardData();

            if (activeTab === "expenses") {
                await fetchExpensePage();
            }
        } catch (error) {
            handleApiError(error, "Unable to save expense");
        } finally {
            setSaving(false);
        }
    };

    const handleExpenseDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) {
            return;
        }

        try {
            await expenseService.delete(id);

            toast.success("Expense deleted");

            await fetchDashboardData();

            if (activeTab === "expenses") {
                await fetchExpensePage();
            }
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

            if (activeTab === "expenses") {
                await fetchExpensePage();
            }
        } catch (error) {
            handleApiError(error, "Unable to save category");
        } finally {
            setSaving(false);
        }
    };

    const handleCategoryDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this category?")) {
            return;
        }

        try {
            await categoryService.delete(id);

            toast.success("Category deleted");

            await fetchDashboardData();

            if (activeTab === "expenses") {
                await fetchExpensePage();
            }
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

    const handlePageSizeChange = (event) => {
        setExpensePageSize(Number(event.target.value));
        setExpensePageNumber(0);
    };

    const totalSpent = Number(summary?.totalSpent ?? 0);
    const breakdown = summary?.categoryBreakdown ?? [];

    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const startItem =
        expensePage.totalElements === 0
            ? 0
            : expensePage.number * expensePage.size + 1;

    const endItem = Math.min(
        (expensePage.number + 1) * expensePage.size,
        expensePage.totalElements
    );

    // Reusable expense table
    const ExpenseTable = ({ items }) => (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                        <th className="px-5 py-4 font-semibold">Expense</th>
                        <th className="px-5 py-4 font-semibold">Category</th>
                        <th className="px-5 py-4 font-semibold">Date</th>
                        <th className="px-5 py-4 text-right font-semibold">
                            Amount
                        </th>
                        <th className="px-5 py-4 text-right font-semibold">
                            Actions
                        </th>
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
                                            String(category.id) ===
                                            String(expense.categoryId)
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
                                        onClick={() =>
                                            openExpenseForm(expense.id)
                                        }
                                        title="Edit expense"
                                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleExpenseDelete(expense.id)
                                        }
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
                    <Receipt
                        className="mx-auto mb-3 text-slate-300"
                        size={35}
                    />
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

    // Pagination controls
    const ExpensePagination = () => (
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span>
                    Showing{" "}
                    <strong className="text-slate-800">{startItem}</strong>
                    {" - "}
                    <strong className="text-slate-800">{endItem}</strong>
                    {" of "}
                    <strong className="text-slate-800">
                        {expensePage.totalElements}
                    </strong>
                    {" expenses"}
                </span>

                <div className="flex items-center gap-2">
                    <label htmlFor="expensePageSize">
                        Rows:
                    </label>

                    <select
                        id="expensePageSize"
                        value={expensePageSize}
                        onChange={handlePageSizeChange}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 outline-none focus:border-indigo-500"
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={expensePage.first || expenseListLoading}
                    onClick={() =>
                        setExpensePageNumber((previous) =>
                            Math.max(0, previous - 1)
                        )
                    }
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft size={16} />
                    Previous
                </button>

                <span className="px-2 text-sm text-slate-500">
                    Page {expensePage.totalPages === 0 ? 0 : expensePage.number + 1}
                    {" of "}
                    {expensePage.totalPages}
                </span>

                <button
                    type="button"
                    disabled={expensePage.last || expenseListLoading}
                    onClick={() =>
                        setExpensePageNumber((previous) => previous + 1)
                    }
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );

    const handleFromDateChange = (value) => {
        setFromDate(value);

        // Clear To Date if it is not greater than From Date
        if (toDate && toDate <= value) {
            setToDate("");
        }
    };

    const handleToDateChange = (value) => {
        // To Date must be greater than From Date
        if (fromDate && value <= fromDate) {
            return;
        }

        setToDate(value);
    };

    const filteredExpenses = expenses.filter((expense) => {
        const expenseDate = parseDate(expense.date);

        if (!expenseDate) return false;

        const from = parseDate(fromDate);
        const to = parseDate(toDate);

        if (from && expenseDate < from) return false;

        if (to && expenseDate > to) return false;

        return true;
    });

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
                    className={`${mobileMenu
                        ? "fixed inset-0 top-[57px] z-20 block"
                        : "hidden"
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
                                {(user?.fullName ?? "U")
                                    .charAt(0)
                                    .toUpperCase()}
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
                            <p className="mb-1 text-sm text-slate-400">
                                {today}
                            </p>

                            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                {activeTab === "overview" && "Dashboard"}
                                {activeTab === "expenses" && "Your Expenses"}
                                {activeTab === "categories" && "Categories"}
                                {activeTab === "analytics" && "Analytics"}
                                {activeTab === "reports" && "Reports"}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Welcome back,{" "}
                                {user?.fullName?.split(" ")[0] ?? "User"}.
                                Here's your financial overview.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={async () => {
                                    await fetchDashboardData();
                                    if (activeTab === "expenses") {
                                        await fetchExpensePage();
                                    }
                                }}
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
                                                {totalExpenseCount}
                                            </h3>

                                            <p className="mt-2 text-xs text-slate-400">
                                                All your recorded expenses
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

                                            <ExpenseTable items={expenses} />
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

                                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">

                                            {/* SEARCH */}
                                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                                                <Search size={17} className="text-slate-400" />

                                                <input
                                                    value={search}
                                                    onChange={(event) =>
                                                        setSearch(event.target.value)
                                                    }
                                                    placeholder="Search expenses..."
                                                    className="w-full py-2.5 text-sm outline-none sm:w-44"
                                                />
                                            </div>

                                            {/* FROM DATE */}
                                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                                                <span className="whitespace-nowrap text-xs text-slate-400">
                                                    From
                                                </span>

                                                <input
                                                    type="date"
                                                    value={fromDate ? fromDate.split("-").reverse().join("-") : ""}
                                                    max={toDate ? toDate.split("-").reverse().join("-") : undefined}
                                                    onChange={(event) => {
                                                        const value = event.target.value;

                                                        if (!value) {
                                                            setFromDate("");
                                                            return;
                                                        }

                                                        const [year, month, day] = value.split("-");

                                                        handleFromDateChange(`${day}-${month}-${year}`);
                                                    }}
                                                    className="w-full py-2.5 text-sm outline-none sm:w-36"
                                                />
                                            </div>

                                            {/* TO DATE */}
                                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                                                <span className="whitespace-nowrap text-xs text-slate-400">
                                                    To
                                                </span>

                                                <input
                                                    type="date"
                                                    value={toDate ? toDate.split("-").reverse().join("-") : ""}
                                                    min={fromDate ? fromDate.split("-").reverse().join("-") : undefined}
                                                    onChange={(event) => {
                                                        const value = event.target.value;

                                                        if (!value) {
                                                            setToDate("");
                                                            return;
                                                        }

                                                        const [year, month, day] = value.split("-");

                                                        handleToDateChange(`${day}-${month}-${year}`);
                                                    }}
                                                    className="w-full py-2.5 text-sm outline-none sm:w-36"
                                                />
                                            </div>

                                            {/* CATEGORY */}
                                            <select
                                                value={filterCategory}
                                                onChange={(event) =>
                                                    setFilterCategory(event.target.value)
                                                }
                                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                                            >
                                                <option value="">All categories</option>

                                                {categories.map((category) => (
                                                    <option
                                                        key={category.id}
                                                        value={category.id}
                                                    >
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>

                                            {/* CLEAR BTN */}
                                            <button
                                                onClick={() => {
                                                    setFromDate("");
                                                    setToDate("");
                                                    setSearch("");
                                                    setFilterCategory("");
                                                }}
                                                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                                            >
                                                Clear
                                            </button>

                                        </div>
                                    </div>

                                    {expenseListLoading ? (
                                        <div className="flex min-h-64 items-center justify-center">
                                            <div className="text-center">
                                                <RefreshCw
                                                    className="mx-auto mb-3 animate-spin text-indigo-600"
                                                    size={28}
                                                />
                                                <p className="text-sm text-slate-500">
                                                    Loading expenses...
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <ExpenseTable
                                                items={expensePage.content}
                                            />

                                            <ExpensePagination />
                                        </>
                                    )}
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
                                                            onClick={() =>
                                                                openCategoryForm(category)
                                                            }
                                                            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                                            aria-label="Edit category"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                handleCategoryDelete(category.id)
                                                            }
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
                                                onChange={(event) =>
                                                    setMonth(event.target.value)
                                                }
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


                            {/* REPORTS */}
                            {activeTab === "reports" && (
                                <section className="space-y-6">

                                    {/* HEADER */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                        <div>
                                            <h2 className="text-xl font-bold text-slate-900">
                                                Expense Reports
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-400">
                                                Generate and download customized expense reports.
                                            </p>
                                        </div>

                                        <button
                                            onClick={resetReportFilters}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                                        >
                                            <RefreshCw size={16} />
                                            Reset Filters
                                        </button>

                                    </div>


                                    {/* REPORT FILTER CARD */}
                                    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                                        {/* CARD HEADER */}
                                        <div className="border-b border-slate-100 p-5">

                                            <div className="flex items-center gap-3">

                                                <div className="rounded-xl bg-indigo-50 p-3">
                                                    <Filter
                                                        size={20}
                                                        className="text-indigo-600"
                                                    />
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-slate-900">
                                                        Report Configuration
                                                    </h3>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Choose your filters and export preferences.
                                                    </p>
                                                </div>

                                            </div>

                                        </div>


                                        <div className="space-y-7 p-5 sm:p-6">


                                            {/* 1. DATE PERIOD */}
                                            <div>

                                                <div className="mb-4">
                                                    <h4 className="text-sm font-bold text-slate-800">
                                                        1. Select Report Period
                                                    </h4>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Choose which expense records you want to include.
                                                    </p>
                                                </div>


                                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">

                                                    {[
                                                        {
                                                            id: "TODAY",
                                                            label: "Today",
                                                            description: "Today's expenses",
                                                            icon: CalendarDays,
                                                        },
                                                        {
                                                            id: "THIS_MONTH",
                                                            label: "This Month",
                                                            description: "Current month",
                                                            icon: CalendarRange,
                                                        },
                                                        {
                                                            id: "SELECTED_MONTHS",
                                                            label: "Selected Months",
                                                            description: "Choose multiple months",
                                                            icon: CalendarDays,
                                                        },
                                                        {
                                                            id: "CUSTOM_RANGE",
                                                            label: "Custom Range",
                                                            description: "Choose date range",
                                                            icon: Clock,
                                                        },
                                                        {
                                                            id: "ALL_TIME",
                                                            label: "All Time",
                                                            description: "All recorded expenses",
                                                            icon: Receipt,
                                                        },
                                                    ].map((period) => {

                                                        const Icon = period.icon;

                                                        const selected =
                                                            reportPeriod === period.id;

                                                        return (
                                                            <button
                                                                key={period.id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setReportPeriod(period.id);
                                                                    setReportError("");
                                                                    setReportSuccess("");
                                                                }}
                                                                className={`relative flex flex-col items-start rounded-xl border p-3 text-left transition ${selected
                                                                    ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                                                                    : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                                                                    }`}
                                                            >

                                                                <Icon
                                                                    size={20}
                                                                    className={
                                                                        selected
                                                                            ? "text-indigo-600"
                                                                            : "text-slate-400"
                                                                    }
                                                                />

                                                                <span className={`mt-3 text-xs font-bold ${selected
                                                                    ? "text-indigo-700"
                                                                    : "text-slate-700"
                                                                    }`}>
                                                                    {period.label}
                                                                </span>

                                                                <span className="mt-1 text-[10px] text-slate-400">
                                                                    {period.description}
                                                                </span>

                                                                {selected && (
                                                                    <CheckCircle2
                                                                        size={16}
                                                                        className="absolute right-2 top-2 text-indigo-600"
                                                                    />
                                                                )}

                                                            </button>
                                                        );
                                                    })}

                                                </div>


                                                {/* CUSTOM DATE RANGE */}
                                                {reportPeriod === "CUSTOM_RANGE" && (

                                                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">

                                                        <h5 className="mb-3 text-sm font-semibold text-slate-700">
                                                            Custom Date Range
                                                        </h5>

                                                        <div className="grid gap-4 sm:grid-cols-2">

                                                            <div>
                                                                <label className="mb-2 block text-xs font-medium text-slate-500">
                                                                    From Date
                                                                </label>

                                                                <input
                                                                    type="date"
                                                                    value={reportFromDate}
                                                                    max={
                                                                        reportToDate
                                                                            ? (() => {
                                                                                const date = new Date(
                                                                                    `${reportToDate}T00:00:00`
                                                                                );

                                                                                date.setDate(
                                                                                    date.getDate() - 1
                                                                                );

                                                                                const year = date.getFullYear();
                                                                                const month = String(
                                                                                    date.getMonth() + 1
                                                                                ).padStart(2, "0");
                                                                                const day = String(
                                                                                    date.getDate()
                                                                                ).padStart(2, "0");

                                                                                return `${year}-${month}-${day}`;
                                                                            })()
                                                                            : undefined
                                                                    }
                                                                    onChange={(event) =>
                                                                        handleReportFromDateChange(
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                                                />

                                                            </div>


                                                            <div>
                                                                <label className="mb-2 block text-xs font-medium text-slate-500">
                                                                    To Date
                                                                </label>

                                                                <input
                                                                    type="date"
                                                                    value={reportToDate}
                                                                    min={
                                                                        reportFromDate
                                                                            ? (() => {
                                                                                const date = new Date(
                                                                                    `${reportFromDate}T00:00:00`
                                                                                );

                                                                                date.setDate(
                                                                                    date.getDate() + 1
                                                                                );

                                                                                const year = date.getFullYear();
                                                                                const month = String(
                                                                                    date.getMonth() + 1
                                                                                ).padStart(2, "0");
                                                                                const day = String(
                                                                                    date.getDate()
                                                                                ).padStart(2, "0");

                                                                                return `${year}-${month}-${day}`;
                                                                            })()
                                                                            : undefined
                                                                    }
                                                                    onChange={(event) =>
                                                                        handleReportToDateChange(
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                                                />

                                                            </div>

                                                        </div>

                                                        <p className="mt-3 text-[11px] text-slate-400">
                                                            To Date must be strictly greater than From Date.
                                                        </p>

                                                    </div>

                                                )}


                                                {/* SELECTED MONTHS */}
                                                {reportPeriod === "SELECTED_MONTHS" && (

                                                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">

                                                        <h5 className="mb-3 text-sm font-semibold text-slate-700">
                                                            Select Months
                                                        </h5>

                                                        <div className="flex flex-col gap-3 sm:flex-row">

                                                            <input
                                                                type="month"
                                                                value={monthToAdd}
                                                                onChange={(event) =>
                                                                    setMonthToAdd(event.target.value)
                                                                }
                                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 sm:w-64"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={addReportMonth}
                                                                disabled={!monthToAdd}
                                                                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                <Plus size={16} />
                                                                Add Month
                                                            </button>

                                                        </div>


                                                        {selectedMonths.length > 0 ? (

                                                            <div className="mt-4 flex flex-wrap gap-2">

                                                                {selectedMonths.map((month) => (

                                                                    <span
                                                                        key={month}
                                                                        className="flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700"
                                                                    >

                                                                        {new Date(
                                                                            `${month}-01T00:00:00`
                                                                        ).toLocaleDateString("en-IN", {
                                                                            month: "long",
                                                                            year: "numeric",
                                                                        })}

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                removeReportMonth(month)
                                                                            }
                                                                            className="text-indigo-500 hover:text-red-500"
                                                                            aria-label={`Remove ${month}`}
                                                                        >
                                                                            <X size={14} />
                                                                        </button>

                                                                    </span>

                                                                ))}

                                                            </div>

                                                        ) : (

                                                            <p className="mt-3 text-xs text-slate-400">
                                                                No months selected yet.
                                                            </p>

                                                        )}

                                                    </div>

                                                )}

                                            </div>


                                            <div className="border-t border-slate-100" />


                                            {/* 2. CATEGORY FILTER */}
                                            <div>

                                                <div className="mb-4">
                                                    <h4 className="text-sm font-bold text-slate-800">
                                                        2. Category Filters
                                                    </h4>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Select one or multiple expense categories.
                                                    </p>
                                                </div>


                                                <div className="flex flex-wrap gap-2">

                                                    {categories.map((category) => {

                                                        const selected =
                                                            reportCategories.includes(
                                                                Number(category.id)
                                                            );

                                                        return (
                                                            <button
                                                                key={category.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleReportCategoryChange(
                                                                        category.id
                                                                    )
                                                                }
                                                                className={`rounded-xl border px-4 py-2 text-xs font-medium transition ${selected
                                                                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                                                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                                                                    }`}
                                                            >
                                                                {selected && (
                                                                    <CheckCircle2
                                                                        size={13}
                                                                        className="mr-1 inline"
                                                                    />
                                                                )}

                                                                {category.name}

                                                            </button>
                                                        );
                                                    })}

                                                    {categories.length === 0 && (
                                                        <p className="text-xs text-slate-400">
                                                            No categories available.
                                                        </p>
                                                    )}

                                                </div>


                                                <p className="mt-3 text-[11px] text-slate-400">
                                                    Leave all categories unselected to include every category.
                                                </p>

                                            </div>


                                            <div className="border-t border-slate-100" />


                                            {/* 3. AMOUNT FILTER */}
                                            <div>

                                                <div className="mb-4">
                                                    <h4 className="text-sm font-bold text-slate-800">
                                                        3. Amount Range
                                                    </h4>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Filter expenses according to transaction amount.
                                                    </p>
                                                </div>


                                                <div className="grid gap-4 sm:grid-cols-2">

                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-slate-500">
                                                            Minimum Amount
                                                        </label>

                                                        <div className="flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-indigo-400">

                                                            <IndianRupee
                                                                size={16}
                                                                className="text-slate-400"
                                                            />

                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={minAmount}
                                                                onChange={(event) =>
                                                                    setMinAmount(event.target.value)
                                                                }
                                                                placeholder="0.00"
                                                                className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                                                            />

                                                        </div>

                                                    </div>


                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-slate-500">
                                                            Maximum Amount
                                                        </label>

                                                        <div className="flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-indigo-400">

                                                            <IndianRupee
                                                                size={16}
                                                                className="text-slate-400"
                                                            />

                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={maxAmount}
                                                                onChange={(event) =>
                                                                    setMaxAmount(event.target.value)
                                                                }
                                                                placeholder="No limit"
                                                                className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                                                            />

                                                        </div>

                                                    </div>

                                                </div>

                                            </div>


                                            <div className="border-t border-slate-100" />


                                            {/* 4. EXPORT FORMAT */}
                                            <div>

                                                <div className="mb-4">
                                                    <h4 className="text-sm font-bold text-slate-800">
                                                        4. Export Format
                                                    </h4>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Select your preferred download format.
                                                    </p>
                                                </div>


                                                <div className="grid grid-cols-3 gap-3">

                                                    {[
                                                        {
                                                            id: "PDF",
                                                            label: "PDF",
                                                            description: "Formatted report",
                                                            icon: FileText,
                                                            color: "text-red-500",
                                                            active: "border-red-300 bg-red-50",
                                                        },
                                                        {
                                                            id: "CSV",
                                                            label: "CSV",
                                                            description: "Spreadsheet data",
                                                            icon: FileSpreadsheet,
                                                            color: "text-emerald-600",
                                                            active: "border-emerald-300 bg-emerald-50",
                                                        },
                                                        {
                                                            id: "XML",
                                                            label: "XML",
                                                            description: "Structured data",
                                                            icon: FileCode,
                                                            color: "text-indigo-600",
                                                            active: "border-indigo-300 bg-indigo-50",
                                                        },
                                                    ].map((format) => {

                                                        const Icon = format.icon;

                                                        const selected =
                                                            reportFormat === format.id;

                                                        return (
                                                            <button
                                                                key={format.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    setReportFormat(format.id)
                                                                }
                                                                className={`flex flex-col items-center rounded-xl border p-4 transition ${selected
                                                                    ? format.active
                                                                    : "border-slate-200 hover:bg-slate-50"
                                                                    }`}
                                                            >

                                                                <Icon
                                                                    size={27}
                                                                    className={format.color}
                                                                />

                                                                <span className="mt-2 text-sm font-bold text-slate-800">
                                                                    {format.label}
                                                                </span>

                                                                <span className="mt-1 text-[10px] text-slate-400">
                                                                    {format.description}
                                                                </span>

                                                                {selected && (
                                                                    <span className="mt-2 text-[10px] font-semibold text-indigo-600">
                                                                        Selected
                                                                    </span>
                                                                )}

                                                            </button>
                                                        );
                                                    })}

                                                </div>

                                            </div>


                                            {/* ERROR MESSAGE */}
                                            {reportError && (

                                                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">

                                                    <X size={17} className="mt-0.5 shrink-0" />

                                                    {reportError}

                                                </div>

                                            )}


                                            {/* SUCCESS MESSAGE */}
                                            {reportSuccess && (

                                                <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">

                                                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />

                                                    {reportSuccess}

                                                </div>

                                            )}


                                            {/* GENERATE BUTTON */}
                                            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">

                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        Ready to generate?
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Your report will include all matching records.
                                                    </p>
                                                </div>


                                                <button
                                                    type="button"
                                                    onClick={generateExpenseReport}
                                                    disabled={reportLoading}
                                                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                >

                                                    {reportLoading ? (
                                                        <>
                                                            <RefreshCw
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                            Generating Report...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Download size={17} />
                                                            Generate & Download {reportFormat}
                                                        </>
                                                    )}

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </section>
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
                                    required
                                    maxLength={100}
                                    value={expenseForm.title}
                                    onChange={(event) =>
                                        setExpenseForm({
                                            ...expenseForm,
                                            title: event.target.value,
                                        })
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
                                        required
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={expenseForm.amount}
                                        onChange={(event) =>
                                            setExpenseForm({
                                                ...expenseForm,
                                                amount: event.target.value,
                                            })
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
                                        required
                                        type="date"
                                        value={expenseForm.expenseDate}
                                        onChange={(event) =>
                                            setExpenseForm({
                                                ...expenseForm,
                                                expenseDate: event.target.value,
                                            })
                                        }
                                        max={new Date().toLocaleDateString('en-CA')}
                                        onFocus={(e) => {
                                            if (e.target.value) {
                                                e.target.value = e.target.value.split('-').reverse().join('-');
                                            }
                                            e.target.type = 'date';
                                        }}
                                        onBlur={(e) => {
                                            e.target.type = 'text';

                                            if (!e.target.value) {
                                                e.target.placeholder = 'mm-dd-yyyy';
                                            }

                                            if (e.target.value) {
                                                e.target.value = e.target.value.split('-').reverse().join('/');
                                            }
                                        }}
                                        className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium">
                                    Category
                                </label>

                                <select
                                    required
                                    value={expenseForm.categoryId}
                                    onChange={(event) =>
                                        setExpenseForm({
                                            ...expenseForm,
                                            categoryId: event.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-indigo-500"
                                >
                                    <option value="">Select category</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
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
                                    onChange={(event) =>
                                        setExpenseForm({
                                            ...expenseForm,
                                            description: event.target.value,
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
                                {saving
                                    ? "Saving..."
                                    : editingExpenseId
                                        ? "Update Expense"
                                        : "Save Expense"}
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
                            onChange={(event) =>
                                setCategoryForm({ name: event.target.value })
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
