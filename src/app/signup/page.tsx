import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import SignUpForm from "@/components/signup-form";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <SignUpForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
