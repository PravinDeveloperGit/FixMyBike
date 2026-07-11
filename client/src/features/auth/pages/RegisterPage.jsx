import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import { useRegisterMutation } from "../authApiSlice";
import { setCredentials } from "../authSlice";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") === "mechanic" ? "mechanic" : "customer";
  
  const [registerUser, { isLoading }] = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    try {
      const response = await registerUser({ ...data, role }).unwrap();
      const { user, token } = response.data;
      
      dispatch(setCredentials({ user, token }));
      
      toast.success("Account created successfully!");
      
      // Navigate based on role
      const to = role === 'mechanic' ? '/mechanic/dashboard' : '/dashboard';
      navigate(to, { replace: true });
    } catch (err) {
      toast.error(err?.data?.message || "Failed to create account");
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Create an Account</h2>
        <p className="text-slate-400">
          Join as a <span className="text-primary font-bold">{role}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="John Doe"
          {...register("name")}
          error={errors.name?.message}
        />
        
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          {...register("email")}
          error={errors.email?.message}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+1 (555) 000-0000"
          {...register("phone")}
          error={errors.phone?.message}
        />
        
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          {...register("password")}
          error={errors.password?.message}
        />

        <Input
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          {...register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center h-12 mt-2"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign Up"}
        </Button>
      </form>

      <p className="mt-8 text-center text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
      
      {role === "customer" && (
        <p className="mt-4 text-center text-xs text-slate-500">
          Want to join as a mechanic?{" "}
          <Link to="/register?role=mechanic" className="underline hover:text-slate-300">
            Apply here
          </Link>
        </p>
      )}
    </div>
  );
}
