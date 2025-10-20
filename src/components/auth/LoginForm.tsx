import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../common/ui/button";
import { Card } from "../common/ui/card";
import clsx from "clsx";

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSuccess?: () => void;
  size?: "compact" | "normal" | "large";
  classname?: string;
}

const FORM_SIZES = {
  compact: { scale: 0.75, height: "25vh" },
  normal: { scale: 1.15, height: "35vh" },
  large: { scale: 1.22, height: "60vh" },
};

interface FormFieldProps {
  label: string;
  type: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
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
  icon,
  showPassword,
  onTogglePassword,
  scale,
}) => (
  <div
    className="space-y-1"
    style={{ "--scale": scale } as React.CSSProperties}>
    <label
      htmlFor={name}
      className="font-medium text-gray-700"
      style={{ fontSize: `${0.75 * scale}rem` }}>
      {label}
    </label>
    <div className="relative">
      <div
        className="absolute top-1/2 transform -translate-y-1/2 text-gray-400"
        style={{
          left: `${0.5 * scale}rem`,
          width: `${1 * scale}rem`,
          height: `${1 * scale}rem`,
          fontSize: `${1 * scale}rem`,
        }}>
        {React.cloneElement(icon as React.ReactElement, {
          width: `${1 * scale}rem`,
          height: `${1 * scale}rem`,
        })}
      </div>
      <input
        id={name}
        name={name}
        type={type}
        required
        value={value}
        onChange={onChange}
        className="w-full border focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all border-gray-200"
        style={{
          paddingLeft: `${2 * scale}rem`,
          paddingRight: onTogglePassword
            ? `${2.5 * scale}rem`
            : `${0.75 * scale}rem`,
          paddingTop: `${0.5 * scale}rem`,
          paddingBottom: `${0.5 * scale}rem`,
          fontSize: `${0.875 * scale}rem`,
          borderRadius: `${0.375 * scale}rem`,
        }}
        placeholder={placeholder}
      />
      {onTogglePassword && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          style={{
            right: `${0.5 * scale}rem`,
            width: `${1 * scale}rem`,
            height: `${1 * scale}rem`,
          }}>
          {showPassword ? (
            <EyeOff
              style={{ width: `${1 * scale}rem`, height: `${1 * scale}rem` }}
            />
          ) : (
            <Eye
              style={{ width: `${1 * scale}rem`, height: `${1 * scale}rem` }}
            />
          )}
        </button>
      )}
    </div>
  </div>
);

export const LoginForm: React.FC<LoginFormProps> = ({
  onSwitchToSignup,
  onSuccess,
  size = "normal",
  classname,
}) => {
  const { scale, height } = FORM_SIZES[size];
  const { signIn } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await signIn(
      formData.email,
      formData.password
    );

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
    } else {
      onSuccess?.();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError(null);
  };

  return (
    <div style={{ height }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <Card
          className={clsx(
            classname,
            "w-full mx-auto bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl"
          )}
          style={{
            maxWidth: `${20 * scale}rem`,
            padding: `${1 * scale}rem`,
          }}>
          <div
            className="text-center"
            style={{ marginBottom: `${1 * scale}rem` }}>
            <h2
              className="font-bold text-gray-900"
              style={{ fontSize: `${1.125 * scale}rem` }}>
              Welcome Back
            </h2>
            <p
              className="text-gray-600"
              style={{
                fontSize: `${0.875 * scale}rem`,
                marginTop: `${0.25 * scale}rem`,
              }}>
              Sign in to continue your career journey
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ gap: `${0.75 * scale}rem` }}
            className="flex flex-col">
            <FormField
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              icon={<Mail />}
              scale={scale}
            />

            <FormField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              icon={<Lock />}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              scale={scale}
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 border border-red-200"
                style={{
                  padding: `${0.5 * scale}rem`,
                  borderRadius: `${0.375 * scale}rem`,
                }}>
                <p
                  className="text-red-700"
                  style={{ fontSize: `${0.75 * scale}rem` }}>
                  {error}
                </p>
              </motion.div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="disabled:cursor-not-allowed"
              style={{
                padding: `${0.5 * scale}rem`,
                fontSize: `${0.875 * scale}rem`,
                borderRadius: `${0.375 * scale}rem`,
              }}>
              {loading ? (
                <>
                  <Loader2
                    style={{
                      width: `${0.75 * scale}rem`,
                      height: `${0.75 * scale}rem`,
                    }}
                    className="mr-2 animate-spin"
                  />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div
            className="text-center"
            style={{ marginTop: `${0.75 * scale}rem` }}>
            <p
              className="text-gray-600"
              style={{ fontSize: `${0.875 * scale}rem` }}>
              Don't have an account?{" "}
              <button
                onClick={onSwitchToSignup}
                className="text-primary-600 hover:text-primary-700 font-medium transition-colors">
                Sign up
              </button>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
