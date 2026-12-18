
import React, { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";

const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const barColors = [
    "bg-indigo-500",
    "bg-violet-500",
    "bg-blue-500",
    "bg-cyan-500",
    "bg-purple-500",
    "bg-fuchsia-500",
    "bg-indigo-600",
    "bg-sky-500",
    "bg-violet-600",
    "bg-blue-600",
    "bg-purple-600",
    "bg-indigo-400"
];

const Analytics = ({
    month,
    expenses = [],
    formatAmount
}) => {
    const [selectedMonth, setSelectedMonth] = useState(month);
    const [selectedYear, setSelectedYear] = useState(() =>
        month ? month.slice(0, 4) : String(new Date().getFullYear())
    );

    useEffect(() => {
        if (month) {
            setSelectedMonth(month);
            setSelectedYear(month.slice(0, 4));
        }
    }, [month]);

    // GROUP EXPENSES BY YEAR AND MONTH
    const monthlyData = useMemo(() => {
        const grouped = {};

        expenses.forEach((expense) => {
            const date = String(expense.expenseDate || "").slice(0, 10);

            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

            const yearMonth = date.slice(0, 7);
            const amount = Number(expense.amount || 0);

            grouped[yearMonth] = (grouped[yearMonth] || 0) + amount;
        });

        return grouped;
    }, [expenses]);


    // BUILD 12 MONTHS FOR EVERY AVAILABLE YEAR
    const yearlyData = useMemo(() => {
        const years = new Set(
            Object.keys(monthlyData).map((key) => key.slice(0, 4))
        );

        if (selectedMonth) {
            years.add(selectedMonth.slice(0, 4));
        }

        return [...years]
            .sort((a, b) => Number(a) - Number(b))
            .map((year) => {

                const values = monthNames.map((_, index) => {
                    const monthNumber = String(index + 1).padStart(2, "0");
                    const key = `${year}-${monthNumber}`;

                    return monthlyData[key] || 0;
                });

                return {
                    year,
                    values,
                    total: values.reduce((sum, value) => sum + value, 0)
                };
            });
    }, [monthlyData, selectedMonth]);


    // SELECTED MONTH TOTAL
    const totalSpent = monthlyData[selectedMonth] || 0;


    // CATEGORY BREAKDOWN FOR SELECTED MONTH
    const categoryData = useMemo(() => {

        const categories = {};

        expenses.forEach((expense) => {

            const date = String(expense.expenseDate || "").slice(0, 10);

            if (!date.startsWith(selectedMonth)) return;

            const categoryId =
                expense.categoryId ??
                expense.category?.id ??
                expense.categoryName ??
                "uncategorized";

            const categoryName =
                expense.categoryName ??
                expense.category?.name ??
                "Uncategorized";

            const amount = Number(expense.amount || 0);

            if (!categories[categoryId]) {
                categories[categoryId] = {
                    id: categoryId,
                    name: categoryName,
                    amount: 0
                };
            }

            categories[categoryId].amount += amount;
        });

        return Object.values(categories)
            .map((category) => ({
                ...category,
                percent: totalSpent > 0
                    ? (category.amount / totalSpent) * 100
                    : 0
            }))
            .sort((a, b) => b.amount - a.amount);

    }, [expenses, selectedMonth, totalSpent]);


    const selectedMonthLabel = selectedMonth
        ? `${monthNames[Number(selectedMonth.slice(5, 7)) - 1]} ${selectedMonth.slice(0, 4)}`
        : "";

    const activeYearIndex = yearlyData.findIndex(
        (item) => item.year === selectedYear
    );
    const currentYearIndex = activeYearIndex >= 0
        ? activeYearIndex
        : Math.max(yearlyData.length - 1, 0);
    const activeYearData = yearlyData[currentYearIndex];
    const hasPrevYear = currentYearIndex > 0;
    const hasNextYear = currentYearIndex < yearlyData.length - 1;


    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <h3 className="text-lg font-bold text-slate-900">
                        Monthly Spending Report
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Understand where your money goes.
                    </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                    <CalendarDays size={17} className="text-slate-400" />

                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(event) => {
                            const nextMonth = event.target.value;
                            setSelectedMonth(nextMonth);
                            if (nextMonth) {
                                setSelectedYear(nextMonth.slice(0, 4));
                            }
                        }}
                        className="max-w-[160px] bg-transparent py-2.5 text-sm outline-none"
                    />
                </div>

            </div>


            {/* SELECTED MONTH SUMMARY */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-5 text-white shadow-lg shadow-indigo-100 sm:p-7">

                <div className="relative z-10">

                    <div className="flex items-center gap-2 text-sm text-indigo-100">
                        <TrendingUp size={17} />
                        Total spending in {selectedMonthLabel}
                    </div>

                    <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                        {formatAmount(totalSpent)}
                    </h2>

                    <p className="mt-2 text-xs text-indigo-100">
                        Across {categoryData.length} spending categories
                    </p>

                </div>

                <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
                <div className="absolute -bottom-20 right-20 h-40 w-40 rounded-full bg-white/10" />

            </div>


            {/* MONTHLY SPENDING */}
            <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="font-bold text-slate-900">
                            Monthly Spending Trends
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Select any month to view its spending breakdown.
                        </p>
                    </div>

                    {activeYearData && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    hasPrevYear && setSelectedYear(yearlyData[currentYearIndex - 1].year)
                                }
                                disabled={!hasPrevYear}
                                aria-label="Previous year"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="min-w-[68px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-center text-sm font-bold text-slate-800">
                                {activeYearData.year}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    hasNextYear && setSelectedYear(yearlyData[currentYearIndex + 1].year)
                                }
                                disabled={!hasNextYear}
                                aria-label="Next year"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>


                {activeYearData ? (

                    (() => {
                        const maxAmount = Math.max(
                            ...activeYearData.values,
                            0
                        );

                        const yearlyTotal = activeYearData.total;

                        return (

                            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5">

                                <div className="mb-4 flex items-center justify-between">

                                    <h4 className="text-sm font-bold text-slate-800">
                                        {activeYearData.year} Overview
                                    </h4>

                                    <span className="text-xs font-medium text-slate-500">
                                        Total: {formatAmount(yearlyTotal)}
                                    </span>

                                </div>


                                <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">

                                    {activeYearData.values.map((amount, index) => {

                                        const monthNumber = String(index + 1).padStart(2, "0");

                                        const currentMonth =
                                            `${activeYearData.year}-${monthNumber}`;

                                        const isSelected = selectedMonth === currentMonth;

                                        const percent = yearlyTotal > 0
                                            ? (amount / yearlyTotal) * 100
                                            : 0;

                                        const height = maxAmount > 0
                                            ? Math.max(
                                                (amount / maxAmount) * 120,
                                                amount > 0 ? 6 : 3
                                            )
                                            : 3;

                                        const barColor = barColors[index];

                                        return (

                                            <button
                                                key={currentMonth}
                                                type="button"
                                                onClick={() => setSelectedMonth(currentMonth)}
                                                title={`${monthNames[index]} ${activeYearData.year} | ${formatAmount(amount)} | ${percent.toFixed(1)}%`}
                                                className={`group flex flex-col items-center rounded-xl px-1 pt-2 transition-colors ${isSelected
                                                    ? "bg-indigo-50 ring-1 ring-indigo-200"
                                                    : "hover:bg-white"
                                                    }`}
                                            >

                                                <span className={`mb-2 whitespace-nowrap text-[10px] font-bold sm:text-xs ${isSelected
                                                    ? "text-indigo-600"
                                                    : "text-slate-500"
                                                    }`}>
                                                    {percent.toFixed(1)}%
                                                </span>


                                                <div className="flex h-[125px] w-full items-end justify-center">

                                                    <div
                                                        className={`w-full max-w-[32px] rounded-t-lg transition-all duration-300 group-hover:brightness-90 ${barColor
                                                            } ${isSelected
                                                                ? "ring-2 ring-indigo-300 ring-offset-2"
                                                                : ""
                                                            }`}
                                                        style={{
                                                            height: `${height}px`
                                                        }}
                                                    />

                                                </div>


                                                <span className={`mb-2 mt-3 text-[10px] font-semibold sm:text-xs ${isSelected
                                                    ? "text-indigo-600"
                                                    : "text-slate-500"
                                                    }`}>
                                                    {monthNames[index]}
                                                </span>

                                            </button>

                                        );

                                    })}

                                </div>

                            </div>

                        );
                    })()

                ) : (

                    <p className="py-12 text-center text-sm text-slate-400">
                        No monthly spending history available.
                    </p>

                )}

                <p className="mt-2 text-center text-[11px] text-slate-400 sm:hidden">
                    Swipe horizontally and tap a month to explore →
                </p>

            </section>


            {/* CATEGORY BREAKDOWN */}
            <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">

                <div className="mb-6">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <h3 className="font-bold text-slate-900">
                            Category Breakdown
                        </h3>

                        <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                            {selectedMonthLabel}
                        </span>

                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                        Spending distribution for the selected month.
                    </p>

                </div>


                {categoryData.length > 0 ? (

                    <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin">

                        {categoryData.map((item, index) => {

                            const maxAmount = Math.max(
                                ...categoryData.map((category) => category.amount),
                                0
                            );

                            const height = maxAmount > 0
                                ? Math.max(
                                    (item.amount / maxAmount) * 120,
                                    6
                                )
                                : 6;

                            return (

                                <div
                                    key={item.id}
                                    title={`${item.name}: ${formatAmount(item.amount)} (${item.percent.toFixed(1)}%)`}
                                    className="group flex w-[76px] shrink-0 snap-start flex-col items-center"
                                >

                                    <span className="mb-2 whitespace-nowrap text-[10px] font-bold text-slate-500 sm:text-xs">
                                        {item.percent.toFixed(1)}%
                                    </span>


                                    <div className="flex h-[125px] w-full items-end justify-center">

                                        <div
                                            className={`w-full max-w-[40px] rounded-t-lg transition-all duration-300 group-hover:brightness-90 ${barColors[index % barColors.length]
                                                }`}
                                            style={{
                                                height: `${height}px`
                                            }}
                                        />

                                    </div>


                                    <span
                                        className="mt-3 w-full truncate text-center text-[10px] font-semibold text-slate-600 sm:text-xs"
                                        title={item.name}
                                    >
                                        {item.name}
                                    </span>

                                </div>

                            );

                        })}

                    </div>

                ) : (

                    <p className="py-10 text-center text-sm text-slate-400">
                        No spending data available for {selectedMonthLabel}.
                    </p>

                )}

                <p className="mt-2 text-center text-[11px] text-slate-400 sm:hidden">
                    Swipe horizontally to explore categories →
                </p>

            </section>

        </div>
    );

};

export default Analytics;
