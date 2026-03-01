"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiPost, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await apiPost(`/auth/send-otp?identifier=${encodeURIComponent(email)}&type=PASSWORD_RESET`);
      setStep(2);
      setMessage("OTP sent successfully. Please check your email.");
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

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await apiPost(
        `/auth/reset-password?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}&newPassword=${encodeURIComponent(newPassword)}`
      );
      setMessage("Password reset successfully. Redirecting to login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Could not reset password.");
      } else {
        setError("Could not reset password.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md border-slate-200 dark:border-slate-800 dark:bg-slate-900/80">
        <CardHeader>
          <CardTitle>Forgot Password</CardTitle>
          <CardDescription>Recover account access using OTP verification.</CardDescription>
        </CardHeader>

        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
              {message ? <p className="text-sm text-green-600 dark:text-green-300">{message}</p> : null}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Sending OTP..." : "Send OTP"}</Button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">OTP</Label>
                <Input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
              {message ? <p className="text-sm text-green-600 dark:text-green-300">{message}</p> : null}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Resetting..." : "Reset Password"}</Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t bg-muted/20 py-4 text-sm">
          <Link href="/login" className="font-semibold text-primary hover:underline">Back to Login</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
