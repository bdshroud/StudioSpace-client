"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { toast } from "sonner";
import { authClient, signInWithGoogle } from "@/app/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function SignUpForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const { refetch: refetchSession } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
      }
      setImageUrl(data.url);
      toast.success("Profile image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || uploading) return;

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters long");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setPasswordError("Password must contain at least one uppercase letter");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setPasswordError("Password must contain at least one lowercase letter");
      return;
    }

    setPasswordError("");
    setLoading(true);

    try {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        ...(imageUrl.trim() ? { image: imageUrl.trim() } : {}),
      });

      if (data) {
        await refetchSession();
        toast.success("Account created successfully");
        router.push("/");
        router.refresh();
        return;
      }

      if (error) {
        toast.error(error.message || "Registration failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const { error } = await signInWithGoogle("/");

      if (error) {
        toast.error(error.message || "Google sign-up failed");
        setLoading(false);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Google sign-up failed"
      );
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="mx-auto text-2xl">
            Register your account
          </CardTitle>
          <CardDescription className="mx-auto text-center">
            Create your StudioSpace account to book or list creative studios
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Full Name</FieldLabel>
                <Input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Your name"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="image">
                  Profile Image URL (optional)
                </FieldLabel>
                <Input
                  id="image"
                  type="url"
                  name="image"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="mt-1.5 text-xs text-slate-500 file:mr-2 file:cursor-pointer file:rounded file:border-0 file:bg-emerald-500/15 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-emerald-700 dark:text-slate-400 dark:file:text-emerald-300"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                />
              </Field>

              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                </div>

                <Input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Enter at least 6 characters"
                  required
                  onChange={() => setPasswordError("")}
                />

                {passwordError && (
                  <p className="text-sm text-red-500">{passwordError}</p>
                )}

                <FieldDescription>
                  Must contain an uppercase letter, a lowercase letter and at
                  least 6 characters.
                </FieldDescription>
              </Field>

              <Field>
                <Button
                  type="submit"
                  className="hover:bg-black hover:text-white"
                  disabled={loading || uploading}
                >
                  {loading
                    ? "Registering..."
                    : uploading
                      ? "Uploading photo..."
                      : "Register"}
                </Button>

                <Button
                  variant="outline"
                  className="hover:bg-black hover:text-white"
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSignUp}
                >
                  {loading ? "Redirecting..." : "Register with Google"}
                </Button>

                <FieldDescription className="text-center">
                  Already have an account?{" "}
                  <Link href="/signin" className="underline underline-offset-4">
                    Sign in
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
