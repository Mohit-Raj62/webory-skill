import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Sign Up",
    description: "Create your Webory account and start your learning journey.",
};

export default function SignupPage() {
    return (
        <AuthLayout mode="signup">
            <Suspense fallback={<div className="text-center text-zinc-400 py-10 text-sm">Loading...</div>}>
                <SignupForm />
            </Suspense>
        </AuthLayout>
    );
}
