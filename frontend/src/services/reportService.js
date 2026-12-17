import api from "./api";

const reportService = {
    exportReport: (payload) =>
        api.post(
            "/expenses/reports/export",
            payload,
            {
                responseType: "blob",
            }
        ),
};

export default reportService;