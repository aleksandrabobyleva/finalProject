import { Link } from "react-router-dom";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
<div className="flex flex-col justify-center items-center h-screen">
      <RegisterForm />

      <div className="w-[348px] h-[70px] flex justify-center items-center border border-[#dbdbdb] mt-4 text-sm leading-5">
        <p>
          Have an account?{" "}
          <Link to="/login" className="text-[#0095F6] font-semibold no-underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
