import Logo from "../images/logo.svg";
import { AuthInput } from "../components/ui/AuthInput";
import { useForm, SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";

interface RegisterFormData {
  username: string;
  full_name: string;
  email: string;
  password: string;
}

export default function RegisterForm() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    mode: "onBlur",
  });

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    try {
      const response = await registerUser(data);
      console.log("Register response:", response);
      localStorage.setItem("token", response.data.token);
      navigate("/");
    } catch (err: any) {
      console.error(err.response?.data?.message || err.message);
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="flex flex-col items-center w-[348px] h-auto border border-gray-300 px-5 py-6">
      <img src={Logo} alt="logo" className="w-[210px] mx-auto mb-1 block" />

      <div className="w-[255px] mb-5">
        <h4 className="text-center text-[16px] font-extrabold text-gray-500">
          Sign up to see photos and videos from your friends.
        </h4>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-2 w-full">
        <AuthInput
          placeholder="Username"
          register={register("username", {
            required: "Username is required.",
            minLength: {
              value: 3,
              message: "Username must be at least 3 characters.",
            },
            maxLength: {
              value: 30,
              message: "Username must be at most 30 characters.",
            },
            pattern: {
              value: /^[a-zA-Z0-9]+$/,
              message: "Username can contain only letters and numbers.",
            },
          })}
          error={errors.username}
        />

        <AuthInput
          placeholder="Full name"
          register={register("full_name", {
            required: "Full name is required.",
            minLength: {
              value: 2,
              message: "Full name must be at least 2 characters.",
            },
            maxLength: {
              value: 30,
              message: "Full name must be at most 30 characters.",
            },
            pattern: {
              value: /^[A-Za-z\s]+$/,
              message: "Full name must contain only letters and spaces.",
            },
          })}
          error={errors.full_name}
        />

        <AuthInput
          type="email"
          placeholder="Email"
          register={register("email", {
            required: "Email is required.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email format.",
            },
          })}
          error={errors.email}
        />

        <AuthInput
          type="password"
          placeholder="Password"
          register={register("password", {
            required: "Password is required.",
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters.",
            },
          })}
          error={errors.password}
          isPassword
        />

        <div className="w-full text-center text-gray-500 mt-2 mb-4 text-[11.8px]">
          <h5 className="font-thin mb-1">
            People who use our service may have uploaded your contact
            information to Snapgram.{" "}
            <a
              href="https://help.instagram.com/..."
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 hover:underline">
              Learn More
            </a>
          </h5>
          <h5 className="font-thin">
            By signing up, you agree to our{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 hover:underline">
              Terms
            </a>
            ,{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 hover:underline">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a
              href="/cookies"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 hover:underline">
              Cookies Policy
            </a>
            .
          </h5>
        </div>

        <button
          type="submit"
          className="w-full h-9 bg-[#0095f6] text-white mb-3 font-semibold rounded-lg hover:brightness-90 transition-colors">
          Sign up
        </button>
      </form>
    </div>
  );
}
