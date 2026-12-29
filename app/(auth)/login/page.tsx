import LoginForm from "@/components/forms/LoginForm";

export default function LoginPage() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-5 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-2">Welcome Back</h1>
      <p className="text-slate-500 text-center mb-6">Sign in to your LabMart account</p>
      <LoginForm />
    </div>
  );
}
