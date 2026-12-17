export const AuthApiError = (error) => {
    const response = error.response?.data;

    if (response?.data && typeof response.data === "object") {
        return Object.values(response.data);
    }

    return [
        response?.message ||
        error.message ||
        "Something went wrong. Please try again."
    ];
};
