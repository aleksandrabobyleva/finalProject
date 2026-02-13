import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";
import { useState } from "react";

interface AuthInputProps {
  type?: string;
  placeholder?: string;
  register: UseFormRegisterReturn;  
  error?: FieldError;
  isPassword?: boolean;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  type = "text",
  placeholder,
  register,
  error,
  isPassword = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full relative">
      <input
        type={inputType}
        placeholder={placeholder}
        className="w-full h-[38px] bg-[#fafafa] border border-gray-300 text-xs text-gray-500 px-2 py-2 rounded-md outline-none focus:ring-1 focus:ring-gray-400"
        {...register}  
      />

      {isPassword && (
        <span
          className="absolute right-2 top-2 text-gray-500 cursor-pointer text-lg"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
        </span>
      )}

      {error && <p className="text-red-600 text-[10px] mt-1 px-2">{error.message}</p>}
    </div>
  );
};
