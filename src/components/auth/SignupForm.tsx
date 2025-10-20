import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, Loader2, Check } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../common/ui/button";
import { Card } from "../common/ui/card";
import clsx from "clsx";

interface SignupFormProps {
  classname?: string;
  onSwitchToLogin: () => void;
  onSuccess?: (user: { id: string }) => void;
  size?: "compact" | "normal" | "large";
}

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const FORM_SIZES = {
  compact: { scale: 0.75, height: "auto" },
  normal: { scale: 1, height: "auto" },
  large: { scale: 1.1, height: "auto" },
};

interface FormFieldProps {
  label: string;
  type: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  error?: string;
  icon: React.ReactNode;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  scale: number;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  type,
  name,
  value,
  onChange,
  placeholder,
  error,
  icon,
  showPassword,
  onTogglePassword,
  scale,
}) => (
  <div className="space-y-2">
    <label
      htmlFor={name}
      className="block text-sm font-medium text-gray-700">
      {label}
    </label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
        {React.cloneElement(icon as React.ReactElement, {
          size: 20,
        })}
      </div>
      <input
        id={name}
        name={name}
        type={type}
        required
        value={value}
        onChange={onChange}
        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm sm:text-base ${
          error ? "border-red-300" : "border-gray-200"
        } ${onTogglePassword ? "pr-12" : ""}`}
        placeholder={placeholder}
      />
      {onTogglePassword && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
    {error && (
      <p className="text-red-600 text-sm">
        {error}
      </p>
    )}
  </div>
);

export const SignupForm: React.FC<SignupFormProps> = ({
  classname,
  onSwitchToLogin,
  onSuccess,
  size = "compact",
}) => {
  const { scale, height } = FORM_SIZES[size];
  const { signUp } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validatePassword = (password: string) => {
    const minLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);

    return {
      minLength,
      hasUpper,
      hasLower,
      hasNumber,
      isValid: minLength && hasUpper && hasLower && hasNumber,
    };
  };

  const passwordValidation = validatePassword(formData.password);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!passwordValidation.isValid) {
      newErrors.password = "Password does not meet requirements";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setGeneralError(null);
    
    sessionStorage.setItem('signup-flow-active', 'true');

    const { user, error: signUpError } = await signUp(
      formData.email,
      formData.password,
      formData.fullName
    );

    if (signUpError) {
      setGeneralError(signUpError.message);
      setLoading(false);
      sessionStorage.removeItem('signup-flow-active');
    } else if (user) {
      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        onSuccess?.(user);
      }, 2000);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }

    if (generalError) setGeneralError(null);
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}>
        <Card className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl p-6">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={32} className="text-green-600" />
            </motion.div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Account Created!
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Please check your email to verify your account before signing in.
            </p>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <Card
          className={clsx(
            classname,
            "w-full max-w-md sm:max-w-lg mx-auto bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl p-4 sm:p-6"
          )}>
          <div className="text-center mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Create Account
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-2">
              Start your career discovery journey
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col space-y-4">
            <FormField
              label="Full Name"
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              error={errors.fullName}
              icon={<User />}
              scale={scale}
            />

            <FormField
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              error={errors.email}
              icon={<Mail />}
              scale={scale}
            />

            <FormField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              error={errors.password}
              icon={<Lock />}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              scale={scale}
            />

            {formData.password && !passwordValidation.isValid && (
              <p className="text-gray-500 text-sm">
                8+ chars, uppercase, lowercase, number required
              </p>
            )}

            <FormField
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              error={errors.confirmPassword}
              icon={<Lock />}
              showPassword={showConfirmPassword}
              onTogglePassword={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              scale={scale}
            />

            {generalError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 border border-red-200 p-3 rounded-lg">
                <p className="text-red-700 text-sm">
                  {generalError}
                </p>
              </motion.div>
            )}

            <Button
              type="submit"
              disabled={loading || !passwordValidation.isValid}
              className="w-full py-3 text-sm sm:text-base disabled:cursor-not-allowed">
              {loading ? (
                <>
                  <Loader2 size={20} className="mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="text-center mt-6">
            <p className="text-gray-600 text-sm sm:text-base">
              Already have an account?{" "}
              <button
                onClick={onSwitchToLogin}
                className="text-primary-600 hover:text-primary-700 font-medium transition-colors cursor-pointer">
                Sign in
              </button>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
