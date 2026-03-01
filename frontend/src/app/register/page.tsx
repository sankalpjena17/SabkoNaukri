"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiPost, ApiError } from "@/lib/api";
import { Role } from "@/types";

interface AuthPayload {
  token: string;
}

interface OtpSendResponse {
  message: string;
  otp?: string;
}

export default function RegisterPage() {
  const { login } = useAuth();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    otp: "",
    role: Role.CANDIDATE,
  });

  const [isOtpSent, setIsOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState("");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const nextPath = useMemo(() => searchParams.get("next") || undefined, [searchParams]);

  const updateField = (name: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      const data = await apiPost<AuthPayload>("/auth/register", payload);
      await login(data.token, nextPath);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Registration failed.");
      } else {
        setError("Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!formData.phoneNumber.trim()) {
      return;
    }

    setLoading(true);
    setError("");
    setDebugOtp("");

    try {
      const response = await apiPost<OtpSendResponse>(`/auth/phone/send-otp?phoneNumber=${encodeURIComponent(formData.phoneNumber)}`);
      setIsOtpSent(true);
      if (response?.otp) {
        setDebugOtp(response.otp);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Could not send OTP.");
      } else {
        setError("Could not send OTP.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await apiPost<AuthPayload>(
        `/auth/phone/register?phoneNumber=${encodeURIComponent(formData.phoneNumber)}&otp=${encodeURIComponent(formData.otp)}&role=${formData.role}`
      );
      await login(data.token, nextPath);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Invalid OTP or registration failed.");
      } else {
        setError("Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md border-slate-200 dark:border-slate-800 dark:bg-slate-900/80">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Create account</CardTitle>
          <CardDescription>
            {method === "email" ? "Register with email and password" : "Register quickly using phone OTP"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="mb-6 flex rounded-lg bg-muted p-1">
            <button
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all ${method === "email" ? "bg-background shadow-sm" : "hover:text-primary"}`}
              onClick={() => {
                setMethod("email");
                setError("");
              }}
            >
              Email
            </button>
            <button
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all ${method === "phone" ? "bg-background shadow-sm" : "hover:text-primary"}`}
              onClick={() => {
                setMethod("phone");
                setError("");
              }}
            >
              Phone OTP
            </button>
          </div>

          <form onSubmit={method === "email" ? handleEmailRegister : handlePhoneRegister} className="space-y-4">
            {method === "email" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={formData.email} onChange={(e) => updateField("email", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={formData.password} onChange={(e) => updateField("password", e.target.value)} required />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    id="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={(e) => updateField("phoneNumber", e.target.value)}
                    placeholder="+91XXXXXXXXXX"
                    disabled={isOtpSent || loading}
                    required
                  />
                  {!isOtpSent ? (
                    <Button type="button" onClick={handleSendOtp} disabled={loading || !formData.phoneNumber.trim()}>
                      Send OTP
                    </Button>
                  ) : null}
                </div>
                {isOtpSent ? (
                  <>
                    <Label htmlFor="otp" className="mt-2 block">OTP</Label>
                    <Input id="otp" value={formData.otp} onChange={(e) => updateField("otp", e.target.value)} required />
                    {debugOtp ? (
                      <p className="text-xs text-emerald-600 dark:text-emerald-300">
                        Dev OTP: <span className="font-bold tracking-widest">{debugOtp}</span>
                      </p>
                    ) : null}
                    <button
                      type="button"
                      className="text-xs font-semibold text-primary hover:underline"
                      onClick={() => {
                        setIsOtpSent(false);
                        setFormData((prev) => ({ ...prev, otp: "" }));
                        setDebugOtp("");
                      }}
                    >
                      Change phone number
                    </button>
                  </>
                ) : null}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="role">Account Type</Label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) => updateField("role", e.target.value as Role)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value={Role.CANDIDATE}>Candidate</option>
                <option value={Role.RECRUITER}>Recruiter</option>
              </select>
            </div>

            {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={loading || (method === "phone" && !isOtpSent)}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t bg-muted/20 py-4 text-sm">
          Already have an account? <Link href="/login" className="ml-1 font-semibold text-primary hover:underline">Login</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
