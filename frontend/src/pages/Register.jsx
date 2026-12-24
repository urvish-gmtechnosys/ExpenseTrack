import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthApiError } from "../utils/AuthApiError";
import Mandatory from "../components/mandatory/Mandatory";

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
    });


    const [errors, setErrors] = useState([]);

    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors([]);

        // Frontend validation
        if (form.fullName.trim().length < 3) {
            setErrors(["Full name must contain at least 3 characters."]);
            return;
        }

        if (form.password.length < 8) {
            setErrors(["Password must contain at least 8 characters."]);
            return;
        }

        setSubmitting(true);

        try {
            const user = await register({
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                password: form.password,
            });

            if (user) {
                navigate(
                    user.role === "ADMIN" ? "/admin" : "/dashboard",
                    { replace: true }
                );
            } else {
                navigate("/login", { replace: true });
            }
        } catch (error) {
            const apiErrors = AuthApiError(error);

            setErrors(
                Array.isArray(apiErrors)
                    ? apiErrors
                    : [apiErrors]
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="mb-7 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                        <Wallet size={28} />
                    </div>

                    <h1 className="mt-4 text-2xl font-bold text-slate-900">
                        Create account
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Start managing your expenses today
                    </p>
                </div>

                {/* Validation Errors */}
                {errors.length > 0 && (
                    <div className="mb-5 space-y-2">
                        {errors.map((error, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600"
                            >
                                <span className="font-bold">!</span>
                                <span>{error}</span>
                            </div>
                        ))}
                    </div>
                )}



                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full name
                            <Mandatory />
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            placeholder="Your full name"
                            minLength={3}
                            maxLength={100}
                            // required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email
                            <Mandatory />

                        </label>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            // required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Password
                            <Mandatory />

                        </label>

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="At least 8 characters"
                            minLength={8}
                            maxLength={100}
                            // required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {submitting ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
