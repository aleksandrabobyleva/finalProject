import Logo from "../images/logo.svg";
import { Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthInput } from "./ui/AuthInput";
import { useLogin } from "../hooks/authHooks.tsx";

export const LoginForm = () => {
  const { register, handleSubmit, errors, onSubmit, isLoading, error } =
    useLogin();

  return (
    <div className="flex flex-col gap-2 mt-8">
      <div className="flex flex-col items-center w-[350px] min-h-[412px] relative border border-gray-300 rounded-sm bg-white">
        <img className="w-[210px] mt-12 mb-6" src={Logo} alt="logo" />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col items-center gap-2 w-[268px]">
          <AuthInput
            placeholder="Username or email"
            register={register("login", {
              required: "Email or username is required",
              maxLength: { value: 20, message: "Max length is 20" },
            })}
            error={errors.login}
          />

          <AuthInput
            placeholder="Password"
            register={register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Min length is 6" },
            })}
            error={errors.password}
            isPassword
          />

          <button
            disabled={isLoading}
            type="submit"
            className="bg-[#0095f6] text-white font-semibold rounded-lg w-[268px] h-9 mt-3  hover:brightness-90 disabled:opacity-60">
            Log in
          </button>

          {error && (
            <p className="text-red-600 text-xs mt-2">
              Login or password is incorrect
            </p>
          )}

          <div className="relative w-full mt-6">
            <div className="border-t border-gray-300"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-sm font-semibold text-gray-500 ">
              OR
            </div>
          </div>
        </form>

        <Link
          to="/reset"
          className="absolute bottom-6 text-xs text-[#00376b] hover:underline ">
          Forgot password?
        </Link>
      </div>

      <div className="flex justify-center items-center border border-gray-300 rounded-sm h-[63px] bg-white">
        <p className="text-sm">
          <span>Don't have an account?</span>{" "}
          <Link to="/register" className="text-[#0095f6] font-semibold">
            Sign up
          </Link>
        </p>
      </div>

      <Toaster />
    </div>
  );
};

export default LoginForm;
