
import api from "./api";


const mapExpenseRequest = (expenseData) => ({
    title: expenseData.title,
    amount: Number(expenseData.amount),
    expenseDate: expenseData.expenseDate,
    notes: expenseData.description,
    categoryId: Number(expenseData.categoryId)
});

const mapExpenseResponse = (expense) => {
    if (Array.isArray(expense)) {
        return expense.map(mapExpenseResponse);
    }

    return {
        ...expense,
        description: expense.notes ?? "",
    };
};

const expenseService = {
    // Get all expenses
    getAll: async (params = {}) => {
        const response = await api.get("/expenses", { params });

        const result = {
            ...response.data,
            data: {
                ...response.data.data,
                content: mapExpenseResponse(
                    response.data.data.content
                )
            }
        };

        // console.log(response, " -----------", result);

        return result;
    },


    // Get expense by ID
    getById: async (id) => {
        const response = await api.get(`/expenses/${id}`);

        return {
            ...response.data,
            data: mapExpenseResponse(response.data.data)
        };
    },

    // Create expense
    create: async (expenseData) => {

        const payload = mapExpenseRequest(expenseData);

        // console.log("Expense request:", payload);

        const response = await api.post("/expenses", payload);

        return response.data;
    },

    // Update expense
    update: async (id, expenseData) => {

        const payload = mapExpenseRequest(expenseData);

        const response = await api.put(`/expenses/${id}`, payload);

        return response.data;
    },

    // Delete expense
    delete: async (id) => {
        const response = await api.delete(`/expenses/${id}`);
        return response.data;
    },

    // Get monthly summary
    getSummary: async (month) => {
        const response = await api.get("/expenses/summary", {
            params: { month },
        });
        return response.data;
    },
};

export default expenseService;
