
import toast from "react-hot-toast";

const handleApiError = (error, fallbackMessage = "Something went wrong") => {
    const responseData = error?.response?.data;

    // No response: network error, server unavailable, etc.
    if (!responseData) {
        toast.error(
            error?.message === "Network Error"
                ? "Unable to connect to the server"
                : fallbackMessage
        );
        return;
    }

    const { message, data } = responseData;

    // Case 1: Multiple validation errors in data object
    // Example: { data: { amount: "...", expenseDate: "..." } }
    if (
        data &&
        typeof data === "object" &&
        !Array.isArray(data)
    ) {
        const messages = Object.values(data).filter(
            (value) => typeof value === "string" && value.trim()
        );

        if (messages.length > 0) {
            messages.forEach((msg) => toast.error(msg));
            return;
        }
    }

    // Case 2: Array of errors
    // Example: { data: ["Invalid amount", "Invalid date"] }
    if (Array.isArray(data) && data.length > 0) {
        data.forEach((item) => {
            const msg =
                typeof item === "string"
                    ? item
                    : item?.message || item?.defaultMessage;

            if (msg) toast.error(msg);
        });
        return;
    }

    // Case 3: Normal backend message
    if (typeof message === "string" && message.trim()) {
        toast.error(message);
        return;
    }

    // Case 4: Fallback
    toast.error(fallbackMessage);
};

export default handleApiError;
