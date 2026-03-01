"use client";

import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiPut, ApiError } from "@/lib/api";

export default function ProfilePage() {
  const { user, token, refreshProfile } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    bio: "",
    location: "",
    resumeUrl: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    setFormData({
      fullName: user.fullName || "",
      phoneNumber: user.phoneNumber || "",
      bio: user.bio || "",
      location: user.location || "",
      resumeUrl: user.resumeUrl || "",
    });
  }, [user]);

  const completion = useMemo(() => {
    const fields = [formData.fullName, formData.phoneNumber, formData.bio, formData.location, formData.resumeUrl];
    const complete = fields.filter((value) => value.trim().length > 0).length;
    return Math.round((complete / fields.length) * 100);
  }, [formData]);

  const updateField = (name: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await apiPut("/users/profile", formData, token);
      await refreshProfile();
      setMessage("Profile updated successfully.");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not update profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />

        <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
          <Card className="border-slate-200 dark:border-slate-800 dark:bg-slate-900/70">
            <CardHeader>
              <CardTitle className="text-2xl">Profile</CardTitle>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Keep your profile complete to improve job matching and recruiter response rates.
              </p>
            </CardHeader>
            <CardContent>
              <div className="mb-5 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/70">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Completion</span>
                  <span>{completion}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${completion}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Role is locked to your account type. Contact support if you need a role migration.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} required />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input id="phoneNumber" value={formData.phoneNumber} onChange={(e) => updateField("phoneNumber", e.target.value)} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" value={formData.location} onChange={(e) => updateField("location", e.target.value)} placeholder="City, State" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="resumeUrl">Resume URL</Label>
                  <Input id="resumeUrl" value={formData.resumeUrl} onChange={(e) => updateField("resumeUrl", e.target.value)} placeholder="https://drive.google.com/..." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Professional Summary</Label>
                  <textarea
                    id="bio"
                    rows={5}
                    value={formData.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Tell employers about your strengths, experience, and preferred role"
                  />
                </div>

                {message ? (
                  <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">{message}</div>
                ) : null}

                {error ? (
                  <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</div>
                ) : null}

                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </RequireAuth>
  );
}
