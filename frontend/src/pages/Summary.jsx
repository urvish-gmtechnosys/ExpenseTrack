
// import { useEffect, useState } from "react";
// import expenseService from "../services/expenseService";
// import toast from "react-hot-toast";
// import { Wallet, CalendarDays, ChartPie } from "lucide-react";

// const Summary = () => {
//     const [month, setMonth] = useState(
//         new Date().toISOString().slice(0, 7)
//     );

//     const [summary, setSummary] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const fetchSummary = async () => {
//         try {
//             setLoading(true);

//             const response = await expenseService.getSummary(month);

//             // Your API response: { success, message, data }
//             if (response.success) {
//                 setSummary(response.data);
//             } else {
//                 setSummary(null);
//                 toast.error(response.message || "Failed to load summary");
//             }
//         } catch (error) {
//             setSummary(null);
//             toast.error(
//                 error.response?.data?.message || "Failed to load summary"
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchSummary();
//     }, [month]);

//     const formatAmount = (amount) =>
//         `₹${Number(amount ?? 0).toLocaleString("en-IN", {
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         })}`;

//     return (
//         <div className="min-h-screen bg-slate-50 p-6">
//             <div className="mx-auto max-w-5xl">

//                 {/* Header */}
//                 <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//                     <div>
//                         <h1 className="text-2xl font-bold text-slate-900">
//                             Monthly Summary
//                         </h1>
//                         <p className="mt-1 text-sm text-slate-500">
//                             Track your monthly spending and category breakdown.
//                         </p>
//                     </div>

//                     <input
//                         type="month"
//                         value={month}
//                         onChange={(e) => setMonth(e.target.value)}
//                         className="rounded-lg border border-slate-200 bg-white p-3 outline-none focus:border-indigo-500"
//                     />
//                 </div>

//                 {/* Loading */}
//                 {loading ? (
//                     <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
//                         Loading summary...
//                     </div>
//                 ) : summary ? (
//                     <>
//                         {/* Summary Cards */}
//                         <div className="mb-8 grid gap-5 sm:grid-cols-2">

//                             <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//                                 <div className="flex items-center justify-between">
//                                     <p className="text-sm font-medium text-slate-500">
//                                         Total Spent
//                                     </p>
//                                     <Wallet className="text-indigo-600" size={22} />
//                                 </div>

//                                 <h2 className="mt-4 text-3xl font-bold text-slate-900">
//                                     {formatAmount(summary.totalSpent)}
//                                 </h2>
//                             </div>

//                             <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//                                 <div className="flex items-center justify-between">
//                                     <p className="text-sm font-medium text-slate-500">
//                                         Categories Used
//                                     </p>
//                                     <ChartPie className="text-indigo-600" size={22} />
//                                 </div>

//                                 <h2 className="mt-4 text-3xl font-bold text-slate-900">
//                                     {summary.categoryBreakdown?.length ?? 0}
//                                 </h2>
//                             </div>

//                         </div>

//                         {/* Category Breakdown */}
//                         <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

//                             <div className="mb-6 flex items-center justify-between">
//                                 <div>
//                                     <h2 className="text-lg font-bold text-slate-900">
//                                         Category Breakdown
//                                     </h2>
//                                     <p className="mt-1 text-sm text-slate-500">
//                                         Spending by category for {summary.month}
//                                     </p>
//                                 </div>

//                                 <CalendarDays className="text-slate-400" size={22} />
//                             </div>

//                             {summary.categoryBreakdown?.length > 0 ? (
//                                 <div className="space-y-6">
//                                     {summary.categoryBreakdown.map((category) => {
//                                         const percentage =
//                                             summary.totalSpent > 0
//                                                 ? (category.totalSpent / summary.totalSpent) * 100
//                                                 : 0;

//                                         return (
//                                             <div key={category.categoryId}>
//                                                 <div className="mb-2 flex items-center justify-between gap-3">
//                                                     <span className="font-medium text-slate-700">
//                                                         {category.categoryName}
//                                                     </span>

//                                                     <div className="text-right">
//                                                         <span className="font-semibold text-slate-900">
//                                                             {formatAmount(category.totalSpent)}
//                                                         </span>
//                                                         <span className="ml-2 text-xs text-slate-400">
//                                                             {percentage.toFixed(1)}%
//                                                         </span>
//                                                     </div>
//                                                 </div>

//                                                 <div className="h-3 overflow-hidden rounded-full bg-slate-100">
//                                                     <div
//                                                         className="h-full rounded-full bg-indigo-600 transition-all duration-500"
//                                                         style={{ width: `${percentage}%` }}
//                                                     />
//                                                 </div>
//                                             </div>
//                                         );
//                                     })}
//                                 </div>
//                             ) : (
//                                 <p className="py-8 text-center text-slate-500">
//                                     No category expenses found for this month.
//                                 </p>
//                             )}

//                         </div>
//                     </>
//                 ) : (
//                     <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
//                         No summary data available.
//                     </div>
//                 )}

//             </div>
//         </div>
//     );
// };

// export default Summary;
