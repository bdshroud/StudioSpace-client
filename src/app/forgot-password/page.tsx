"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { authClient } from "../lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    try {
      setLoading(true);
      const { error } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw new Error(error.message || "Could not request password reset");
      }

      setSubmitted(true);
      toast.success("Password reset request sent");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to process password reset"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle className="mx-auto text-2xl">
                Reset your password
              </CardTitle>
              <CardDescription className="text-center">
                Enter your account email and we will generate a reset link.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="space-y-4 text-center text-sm text-slate-600 dark:text-slate-300">
                  <p>
                    If an account exists for <strong>{email}</strong>, a
                    password reset link has been dispatched.
                  </p>
                  <Link
                    href="/signin"
                    className="inline-block font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    Return to Sign In
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="reset-email">Email</FieldLabel>
                      <Input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </Field>
                    <Field>
                      <Button type="submit" disabled={loading}>
                        {loading ? "Sending link..." : "Send Reset Link"}
                      </Button>
                      <FieldDescription className="text-center">
                        Remembered your password?{" "}
                        <Link
                          href="/signin"
                          className="underline underline-offset-4"
                        >
                          Back to login
                        </Link>
                      </FieldDescription>
                    </Field>
                  </FieldGroup>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
