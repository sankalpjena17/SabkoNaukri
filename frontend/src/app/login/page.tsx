"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiPost, ApiError } from "@/lib/api";

interface AuthPayload {
  token: string;
}

interface OtpSendResponse {
  message: string;
  otp?: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState("");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const nextPath = useMemo(() => searchParams.get("next") || undefined, [searchParams]);

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      return;
    }

    login(token, nextPath);
  }, [searchParams, login, nextPath]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await apiPost<AuthPayload>("/auth/login", { email, password });
      await login(data.token, nextPath);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Invalid credentials.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phoneNumber.trim()) {
      return;
    }

    setLoading(true);
    setError("");
    setDebugOtp("");

    try {
      const response = await apiPost<OtpSendResponse>(`/auth/phone/send-otp?phoneNumber=${encodeURIComponent(phoneNumber)}`);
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

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await apiPost<AuthPayload>(
        `/auth/phone/login?phoneNumber=${encodeURIComponent(phoneNumber)}&otp=${encodeURIComponent(otp)}`
      );
      await login(data.token, nextPath);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Invalid OTP.");
      } else {
        setError("Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md border-slate-200 dark:border-slate-800 dark:bg-slate-900/80">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription>
            {method === "email" ? "Use your email and password" : "Use phone OTP login"}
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

          {method === "email" ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">Forgot password?</Link>
                </div>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Logging in..." : "Login"}</Button>
            </form>
          ) : (
            <form onSubmit={handlePhoneLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    id="phone"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91XXXXXXXXXX"
                    disabled={isOtpSent || loading}
                    required
                  />
                  {!isOtpSent ? (
                    <Button type="button" onClick={handleSendOtp} disabled={loading || !phoneNumber.trim()}>
                      Send OTP
                    </Button>
                  ) : null}
                </div>
              </div>

              {isOtpSent ? (
                <div className="space-y-2">
                  <Label htmlFor="otp">OTP</Label>
                  <Input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} required />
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
                      setOtp("");
                      setDebugOtp("");
                    }}
                  >
                    Change phone number
                  </button>
                </div>
              ) : null}

              {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}

              {isOtpSent ? (
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Verifying..." : "Verify & Login"}
                </Button>
              ) : null}
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t bg-muted/20 py-4 text-sm">
          New here? <Link href="/register" className="ml-1 font-semibold text-primary hover:underline">Create account</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
