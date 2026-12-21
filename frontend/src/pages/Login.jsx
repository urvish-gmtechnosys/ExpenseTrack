
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { Wallet } from "lucide-react";
// import { useAuth } from "../context/AuthContext";
// import { AuthApiError } from "../utils/AuthApiError";

// const Login = () => {
//     const navigate = useNavigate();
//     const { login } = useAuth();

//     const [form, setForm] = useState({
//         email: "",
//         password: "",
//     });

//     // const [error, setErrors] = useState("");
//     const [errors, setErrors] = useState([]);
//     const [submitting, setSubmitting] = useState(false);

//     const handleChange = (e) => {
//         setForm({
//             ...form,
//             [e.target.name]: e.target.value,
//         });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setErrors("");
//         setSubmitting(true);

//         try {
//             const user = await login(form);

//             navigate(
//                 user.role === "ADMIN" ? "/admin" : "/dashboard",
//                 { replace: true }
//             );
//         } catch (error) {
//             // setErrors(
//             //     error.response?.data?.message ||
//             //     error.message ||
//             //     "Unable to login. Please try again."
//             // );

//             setErrors(AuthApiError(error));

//         } finally {
//             setSubmitting(false);
//         }
//     };

//     return (
//         <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
//             <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
//                 <div className="mb-7 text-center">
//                     <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
//                         <Wallet size={28} />
//                     </div>

//                     <h1 className="mt-4 text-2xl font-bold text-slate-900">
//                         ExpenseTrack
//                     </h1>

//                     <p className="mt-2 text-sm text-slate-500">
//                         Login to manage your expenses
//                     </p>
//                 </div>


//                 {errors.length > 0 && (
//                     <div className="mb-5 space-y-2">
//                         {errors.map((error, index) => (
//                             <div
//                                 key={index}
//                                 className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600"
//                             >
//                                 <span className="font-bold">!</span>
//                                 <span>{error}</span>
//                             </div>
//                         ))}
//                     </div>
//                 )}


//                 <form onSubmit={handleSubmit} className="space-y-5">
//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-700">
//                             Email
//                         </label>

//                         <input
//                             type="email"
//                             name="email"
//                             value={form.email}
//                             onChange={handleChange}
//                             placeholder="you@example.com"
//                             // required
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                         />
//                     </div>

//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-700">
//                             Password
//                         </label>

//                         <input
//                             type="password"
//                             name="password"
//                             value={form.password}
//                             onChange={handleChange}
//                             placeholder="Enter your password"
//                             // required
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                         />
//                     </div>

//                     <button
//                         type="submit"
//                         disabled={submitting}
//                         className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
//                     >
//                         {submitting ? "Logging in..." : "Login"}
//                     </button>
//                 </form>

//                 <p className="mt-6 text-center text-sm text-slate-500">
//                     Don't have an account?{" "}
//                     <Link
//                         to="/register"
//                         className="font-semibold text-indigo-600 hover:underline"
//                     >
//                         Register
//                     </Link>
//                 </p>
//             </div>
//         </div>
//     );
// };

// export default Login;



import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Wallet,
    ArrowLeft,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    CheckCircle2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { AuthApiError } from "../utils/AuthApiError";
import { forgotPasswordService } from "../services/authService";

const Login = () => {

    const navigate = useNavigate();
    const { login } = useAuth();

    // LOGIN STATES
    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    // FORGOT PASSWORD STATES
    const [forgotMode, setForgotMode] = useState(false);
    const [step, setStep] = useState(1);

    const [resetEmail, setResetEmail] = useState("");
    const [otp, setOtp] = useState(Array(6).fill(""));
    const otpRefs = useRef([]);

    const [remaining, setRemaining] = useState(0);
    const [resetToken, setResetToken] = useState("");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [successMessage, setSuccessMessage] = useState("");

    // TIMER
    useEffect(() => {

        if (!forgotMode || step !== 2 || remaining <= 0) {
            return;
        }

        const timer = setInterval(() => {
            setRemaining((prev) => Math.max(prev - 1, 0));
        }, 1000);

        return () => clearInterval(timer);

    }, [forgotMode, step, remaining]);


    // ERROR HANDLER
    const handleApiError = (error) => {

        const result = AuthApiError(error);

        const messages = Array.isArray(result)
            ? result
            : [result || "Something went wrong. Please try again."];

        setErrors(messages);

    };


    const clearMessages = () => {
        setErrors([]);
        setSuccessMessage("");
    };


    // LOGIN
    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });

        setErrors([]);

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setErrors([]);
        setSubmitting(true);

        try {

            const user = await login(form);

            navigate(
                user.role === "ADMIN" ? "/admin" : "/dashboard",
                { replace: true }
            );

        } catch (error) {

            handleApiError(error);

        } finally {

            setSubmitting(false);

        }

    };


    // OPEN FORGOT PASSWORD
    const openForgotPassword = () => {

        setForgotMode(true);
        setStep(1);

        setResetEmail(form.email.trim());

        setOtp(Array(6).fill(""));
        setRemaining(0);

        setResetToken("");

        setNewPassword("");
        setConfirmPassword("");

        clearMessages();

    };


    // BACK TO LOGIN
    const backToLogin = () => {

        setForgotMode(false);
        setStep(1);

        setOtp(Array(6).fill(""));
        setRemaining(0);

        setResetToken("");

        setNewPassword("");
        setConfirmPassword("");

        clearMessages();

    };


    // EMAIL VALIDATION
    const validateEmail = () => {

        const email = resetEmail.trim();

        if (!email) {
            setErrors(["Please enter your email address."]);
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            setErrors(["Please enter a valid email address."]);
            return false;
        }

        return true;

    };


    // SEND OTP
    const handleSendOtp = async (e) => {

        e.preventDefault();

        clearMessages();

        if (!validateEmail()) return;

        setSubmitting(true);

        try {

            await forgotPasswordService.sendOtp(
                resetEmail.trim().toLowerCase()
            );

            setOtp(Array(6).fill(""));
            setRemaining(60);

            setStep(2);

            setSuccessMessage(
                "If the account exists, an OTP will be sent to your email."
            );

        } catch (error) {

            handleApiError(error);

        } finally {

            setSubmitting(false);

        }

    };


    // OTP INPUT HANDLING
    const handleOtpChange = (index, value) => {

        const digits = value.replace(/\D/g, "");

        if (!digits) {

            const updated = [...otp];
            updated[index] = "";

            setOtp(updated);

            return;
        }

        const updated = [...otp];

        // Handle pasted OTP
        if (digits.length > 1) {

            const pastedDigits = digits.slice(0, 6);

            pastedDigits.split("").forEach((digit, i) => {

                if (i < 6) {
                    updated[i] = digit;
                }

            });

            setOtp(updated);

            const nextIndex = Math.min(pastedDigits.length, 5);

            otpRefs.current[nextIndex]?.focus();

            return;
        }

        updated[index] = digits[0];

        setOtp(updated);

        if (index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

    };


    // OTP BACKSPACE AND ARROW NAVIGATION
    const handleOtpKeyDown = (index, e) => {

        if (e.key === "Backspace" && !otp[index] && index > 0) {

            otpRefs.current[index - 1]?.focus();

        }

        if (e.key === "ArrowLeft" && index > 0) {

            otpRefs.current[index - 1]?.focus();

        }

        if (e.key === "ArrowRight" && index < 5) {

            otpRefs.current[index + 1]?.focus();

        }

    };


    // VERIFY OTP
    const handleVerifyOtp = async (e) => {

        e.preventDefault();

        clearMessages();

        const enteredOtp = otp.join("");

        if (enteredOtp.length !== 6) {

            setErrors(["Please enter the complete 6-digit OTP."]);

            return;
        }

        if (remaining <= 0) {

            setErrors(["OTP has expired. Please request a new OTP."]);

            return;
        }

        setSubmitting(true);

        try {

            const response = await forgotPasswordService.verifyOtp(
                resetEmail.trim().toLowerCase(),
                enteredOtp
            );

            if (!response.verified || !response.resetToken) {

                setErrors([
                    response.message || "OTP verification failed."
                ]);

                return;
            }

            setResetToken(response.resetToken);

            setStep(3);

            setErrors([]);

            setSuccessMessage(
                "Email verified successfully. You can now reset your password."
            );

        } catch (error) {

            handleApiError(error);

        } finally {

            setSubmitting(false);

        }

    };


    // RESEND OTP
    const handleResendOtp = async () => {

        clearMessages();

        if (remaining > 0) {
            return;
        }

        setSubmitting(true);

        try {

            await forgotPasswordService.resendOtp(
                resetEmail.trim().toLowerCase()
            );

            setOtp(Array(6).fill(""));

            setRemaining(60);

            setSuccessMessage(
                "If the account exists, a new OTP will be sent."
            );

            otpRefs.current[0]?.focus();

        } catch (error) {

            handleApiError(error);

        } finally {

            setSubmitting(false);

        }

    };


    // PASSWORD VALIDATION
    const validatePasswords = () => {

        if (!newPassword) {

            setErrors(["Please enter your new password."]);

            return false;
        }

        if (newPassword.length < 8) {

            setErrors([
                "Password must contain at least 8 characters."
            ]);

            return false;
        }

        if (!confirmPassword) {

            setErrors(["Please confirm your new password."]);

            return false;
        }

        if (newPassword !== confirmPassword) {

            setErrors([
                "New password and confirm password do not match."
            ]);

            return false;
        }

        return true;

    };


    // RESET PASSWORD
    const handleResetPassword = async (e) => {

        e.preventDefault();

        clearMessages();

        if (!validatePasswords()) return;

        setSubmitting(true);

        try {

            const response =
                await forgotPasswordService.resetPassword(
                    resetEmail.trim().toLowerCase(),
                    resetToken,
                    newPassword
                );

            setSuccessMessage(
                response.message ||
                "Password changed successfully. Please login with your new password."
            );

            setStep(4);

            setResetToken("");

            setNewPassword("");
            setConfirmPassword("");

        } catch (error) {

            handleApiError(error);

        } finally {

            setSubmitting(false);

        }

    };


    const formatTimer = (seconds) => {

        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    };


    return (

        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                {/* HEADER */}

                <div className="mb-7 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                        <Wallet size={28} />
                    </div>

                    <h1 className="mt-4 text-2xl font-bold text-slate-900">
                        ExpenseTrack
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">

                        {!forgotMode
                            ? "Login to manage your expenses"
                            : "Reset your account password"
                        }

                    </p>

                </div>


                {/* STEP INDICATOR */}

                {forgotMode && step < 4 && (

                    <div className="mb-7 flex items-center justify-center gap-2">

                        {[1, 2, 3].map((item) => (

                            <div
                                key={item}
                                className={`h-1.5 flex-1 rounded-full transition-all ${
                                    step >= item
                                        ? "bg-indigo-600"
                                        : "bg-slate-200"
                                }`}
                            />

                        ))}

                    </div>

                )}


                {/* ERROR MESSAGES */}

                {errors.length > 0 && (

                    <div className="mb-5 space-y-2">

                        {errors.map((error, index) => (

                            <div
                                key={index}
                                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600"
                            >

                                <span className="font-bold">!</span>

                                <span>{error}</span>

                            </div>

                        ))}

                    </div>

                )}


                {/* SUCCESS MESSAGE */}

                {successMessage && (

                    <div className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-700">

                        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

                        <span>{successMessage}</span>

                    </div>

                )}


                {/* NORMAL LOGIN */}

                {!forgotMode && (

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Email
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                        </div>


                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                        </div>


                        <div className="flex justify-end">

                            <button
                                type="button"
                                onClick={openForgotPassword}
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                            >
                                Forgot password?
                            </button>

                        </div>


                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {submitting ? "Logging in..." : "Login"}

                        </button>

                    </form>

                )}


                {/* STEP 1: EMAIL */}

                {forgotMode && step === 1 && (

                    <form
                        onSubmit={handleSendOtp}
                        className="space-y-5"
                    >

                        <div className="mb-5 text-center">

                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Mail size={24} />
                            </div>

                            <h2 className="font-bold text-slate-900">
                                Forgot Password?
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Enter your registered email address. We'll send you a verification OTP.
                            </p>

                        </div>


                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={resetEmail}
                                onChange={(e) => {
                                    setResetEmail(e.target.value);
                                    clearMessages();
                                }}
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                        </div>


                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                        >

                            {submitting ? "Sending OTP..." : "Send OTP"}

                        </button>

                    </form>

                )}


                {/* STEP 2: OTP */}

                {forgotMode && step === 2 && (

                    <form
                        onSubmit={handleVerifyOtp}
                        className="space-y-5"
                    >

                        <div className="text-center">

                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <ShieldCheck size={25} />
                            </div>

                            <h2 className="font-bold text-slate-900">
                                Verify Your Email
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Enter the 6-digit OTP sent to
                            </p>

                            <p className="mt-1 break-all text-sm font-semibold text-indigo-600">
                                {resetEmail}
                            </p>

                        </div>


                        {/* OTP BOXES */}

                        <div className="flex justify-center gap-2 sm:gap-3">

                            {otp.map((digit, index) => (

                                <input
                                    key={index}
                                    ref={(element) => {
                                        otpRefs.current[index] = element;
                                    }}
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete={index === 0 ? "one-time-code" : "off"}
                                    maxLength={6}
                                    value={digit}
                                    onChange={(e) =>
                                        handleOtpChange(index, e.target.value)
                                    }
                                    onKeyDown={(e) =>
                                        handleOtpKeyDown(index, e)
                                    }
                                    onPaste={(e) => {
                                        e.preventDefault();

                                        const pasted = e.clipboardData
                                            .getData("text")
                                            .replace(/\D/g, "")
                                            .slice(0, 6);

                                        if (!pasted) return;

                                        const updated = Array(6).fill("");

                                        pasted.split("").forEach((char, i) => {
                                            updated[i] = char;
                                        });

                                        setOtp(updated);

                                        otpRefs.current[
                                            Math.min(pasted.length, 5)
                                        ]?.focus();
                                    }}
                                    className="h-12 w-10 rounded-xl border border-slate-200 text-center text-lg font-bold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:h-14 sm:w-12"
                                />

                            ))}

                        </div>


                        {/* TIMER */}

                        <div className="text-center">

                            {remaining > 0 ? (

                                <p className="text-sm text-slate-500">

                                    OTP expires in{" "}

                                    <span className="font-bold text-indigo-600">
                                        {formatTimer(remaining)}
                                    </span>

                                </p>

                            ) : (

                                <p className="text-sm font-semibold text-red-500">
                                    OTP expired. Please request a new OTP.
                                </p>

                            )}

                        </div>


                        <button
                            type="submit"
                            disabled={submitting || otp.join("").length !== 6 || remaining <= 0}
                            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {submitting ? "Verifying..." : "Verify OTP"}

                        </button>


                        <div className="text-center">

                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={submitting || remaining > 0}
                                className="text-sm font-semibold text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                            >

                                {remaining > 0
                                    ? `Resend OTP in ${formatTimer(remaining)}`
                                    : "Resend OTP"
                                }

                            </button>

                        </div>

                    </form>

                )}


                {/* STEP 3: RESET PASSWORD */}

                {forgotMode && step === 3 && (

                    <form
                        onSubmit={handleResetPassword}
                        className="space-y-5"
                    >

                        <div className="mb-5 text-center">

                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <LockKeyhole size={24} />
                            </div>

                            <h2 className="font-bold text-slate-900">
                                Create New Password
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Your email has been verified. Set a new password for your account.
                            </p>

                        </div>


                        {/* NEW PASSWORD */}

                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                New Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => {
                                        setNewPassword(e.target.value);
                                        clearMessages();
                                    }}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >

                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }

                                </button>

                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                                Minimum 8 characters.
                            </p>

                        </div>


                        {/* CONFIRM PASSWORD */}

                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        clearMessages();
                                    }}
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >

                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }

                                </button>

                            </div>

                            {confirmPassword &&
                                newPassword !== confirmPassword && (

                                    <p className="mt-1 text-xs text-red-500">
                                        Passwords do not match.
                                    </p>

                                )}

                        </div>


                        <button
                            type="submit"
                            disabled={
                                submitting ||
                                !newPassword ||
                                !confirmPassword ||
                                newPassword !== confirmPassword
                            }
                            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {submitting
                                ? "Updating password..."
                                : "Reset Password"
                            }

                        </button>

                    </form>

                )}


                {/* STEP 4: SUCCESS */}

                {forgotMode && step === 4 && (

                    <div className="space-y-5 text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
                            <CheckCircle2 size={36} />
                        </div>

                        <h2 className="text-xl font-bold text-slate-900">
                            Password Changed!
                        </h2>

                        <p className="text-sm leading-relaxed text-slate-500">
                            Your password has been successfully updated.
                            A confirmation email will be sent to your registered email address.
                        </p>

                        <button
                            type="button"
                            onClick={backToLogin}
                            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Back to Login
                        </button>

                    </div>

                )}


                {/* FOOTER */}

                {forgotMode && step < 4 && (

                    <button
                        type="button"
                        onClick={backToLogin}
                        disabled={submitting}
                        className="mt-6 flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600 disabled:opacity-50"
                    >

                        <ArrowLeft size={16} />

                        Back to Login

                    </button>

                )}


                {!forgotMode && (

                    <p className="mt-6 text-center text-sm text-slate-500">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="font-semibold text-indigo-600 hover:underline"
                        >
                            Register
                        </Link>

                    </p>

                )}

            </div>

        </div>

    );

};

export default Login;
