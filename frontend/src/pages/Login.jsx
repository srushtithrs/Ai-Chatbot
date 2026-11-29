import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  ArrowLeft
} from "lucide-react";
import {
  API_BASE_URL,
  loginStudent,
  registerStudent,
  sendEmailOtp,
  sendPhoneOtp,
  verifyEmailOtp,
  verifyPhoneOtp
} from "../services/api";

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // "password" | "signup" | "phone" | "email-otp"
  const [authMode, setAuthMode] = useState("password");

  // Username / Email + Password state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Signup extra fields
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");

  // Phone / Email OTP state
  const [phone, setPhone] = useState("");
  const [emailOtpAddress, setEmailOtpAddress] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [error, setError] = useState(() => searchParams.get("error") || "");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = searchParams.get("token");
    const studentParam = searchParams.get("student");

    if (token && studentParam) {
      localStorage.setItem("edubot_token", token);
      localStorage.setItem("edubot_student", studentParam);
      navigate("/", { replace: true });
    }
  }, [searchParams, navigate]);

  const completeLogin = (data) => {
    localStorage.setItem("edubot_token", data.token);
    localStorage.setItem("edubot_student", JSON.stringify(data.student));
    navigate("/");
  };

  const switchMode = (mode) => {
    setAuthMode(mode);
    setError("");
    setInfo("");
    setOtp("");
    setOtpSent(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const data =
        authMode === "signup"
          ? await registerStudent({
            name,
            username,
            email: signupEmail,
            phone: signupPhone,
            password
          })
          : await loginStudent(identifier, password);

      completeLogin(data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Authentication failed. Make sure MySQL and the backend server are running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const data =
        authMode === "phone"
          ? await sendPhoneOtp(phone)
          : await sendEmailOtp(emailOtpAddress);

      setOtpSent(true);
      setInfo(
        data.devOtp
          ? `${data.message} (Dev OTP: ${data.devOtp})`
          : data.message
      );
    } catch (err) {
      setError(err.response?.data?.error || "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data =
        authMode === "phone"
          ? await verifyPhoneOtp(phone, otp)
          : await verifyEmailOtp(emailOtpAddress, otp);

      completeLogin(data);
    } catch (err) {
      setError(err.response?.data?.error || "Invalid or expired verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleGithubLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/github`;
  };

  const headingMap = {
    password: {
      title: "Student Login",
      subtitle: "Sign in with your username or email ID and password."
    },
    signup: {
      title: "Create Student Account",
      subtitle: "Sign up to save your chats, notes, and quiz progress."
    },
    phone: {
      title: "Login with Phone No.",
      subtitle: "Enter your mobile number to receive a one-time code."
    },
    "email-otp": {
      title: "Login with Email ID",
      subtitle: "Receive a 6-digit login code directly in your inbox."
    }
  };

  return (
    <div className="page-container auth-wrapper auth-standalone">
      <div className="auth-brand-banner">
        <div className="brand-logo-wrap" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
            <defs>
              <linearGradient id="eduLoginGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="0.55" stopColor="#6366f1" />
                <stop offset="1" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <circle cx="20" cy="20" r="17" stroke="url(#eduLoginGrad)" strokeWidth="1.5" strokeOpacity="0.45" />
            <path d="M20 7L8 12.5L20 18L32 12.5L20 7Z" fill="url(#eduLoginGrad)" />
            <path d="M12.5 15.5V21C12.5 23.2 15.8 25 20 25C24.2 25 27.5 23.2 27.5 21V15.5" stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 27.5C13.5 26 17 26.8 20 29C23 26.8 26.5 26 30 27.5V33C26.5 31.5 23 32.3 20 34.5C17 32.3 13.5 31.5 10 33V27.5Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="brand-text">
          <span className="brand-title">
            EduBot <span className="brand-ai">AI</span>
          </span>
          <span className="brand-subtitle">Learn • Practice • Grow</span>
        </div>
      </div>

      <div className="card auth-card">
        <div className="auth-header">
          {authMode !== "password" && (
            <button
              type="button"
              className="back-link"
              onClick={() => switchMode("password")}
            >
              <ArrowLeft size={16} />
              <span>Back to Password Login</span>
            </button>
          )}
          <h2>{headingMap[authMode].title}</h2>
          <p className="muted-text">{headingMap[authMode].subtitle}</p>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {info && <div className="alert-info">{info}</div>}

        {(authMode === "password" || authMode === "signup") && (
          <form onSubmit={handlePasswordSubmit} className="auth-form">
            {authMode === "signup" ? (
              <>
                <label>
                  Full Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label>
                  Username
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose a username (optional)"
                  />
                </label>

                <label>
                  Email ID
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="student@example.com"
                    required
                  />
                </label>

                <label>
                  Phone No.
                  <input
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="+91 9876543210 (optional)"
                  />
                </label>
              </>
            ) : (
              <label>
                Username or Email ID
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter username or student@example.com"
                  required
                />
              </label>
            )}

            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <button type="submit" className="btn-primary" disabled={loading}>
              <KeyRound size={17} />
              <span>
                {loading
                  ? "Please wait..."
                  : authMode === "signup"
                    ? "Create Account"
                    : "Login"}
              </span>
            </button>
          </form>
        )}

        {(authMode === "phone" || authMode === "email-otp") && (
          <form
            onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
            className="auth-form"
          >
            {authMode === "phone" ? (
              <label>
                Phone Number
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  disabled={otpSent}
                  required
                />
              </label>
            ) : (
              <label>
                Email ID
                <input
                  type="email"
                  value={emailOtpAddress}
                  onChange={(e) => setEmailOtpAddress(e.target.value)}
                  placeholder="student@example.com"
                  disabled={otpSent}
                  required
                />
              </label>
            )}

            {otpSent && (
              <label>
                6-Digit Verification Code
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit code"
                  required
                />
              </label>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? "Please wait..."
                : otpSent
                  ? "Verify & Login"
                  : "Send Verification Code"}
            </button>

            {otpSent && (
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setInfo("");
                }}
              >
                Change {authMode === "phone" ? "phone number" : "email ID"}
              </button>
            )}
          </form>
        )}

        <div className="auth-divider">
          <span>OR LOGIN USING</span>
        </div>

        <div className="auth-methods-grid">
          <button
            type="button"
            className={`method-btn ${authMode === "phone" ? "active" : ""}`}
            onClick={() => switchMode("phone")}
          >
            <Phone size={18} />
            <span>Phone No.</span>
          </button>

          <button
            type="button"
            className="method-btn"
            onClick={handleGithubLogin}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
            </svg>
            <span>GitHub</span>
          </button>

          <button
            type="button"
            className={`method-btn ${authMode === "email-otp" ? "active" : ""}`}
            onClick={() => switchMode("email-otp")}
          >
            <Mail size={18} />
            <span>Email ID</span>
          </button>
        </div>

        <button
          type="button"
          className="text-link"
          onClick={() =>
            switchMode(authMode === "signup" ? "password" : "signup")
          }
        >
          {authMode === "signup"
            ? "Already have an account? Login"
            : "New student? Create an account"}
        </button>
      </div>
    </div>
  );
}

export default Login;
