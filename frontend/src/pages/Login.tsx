import React from "react";
import LoginImage from "../images/login-image.png";
import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <div className=" flex flex-col">
      <section className="h-screen max-w-[935px] w-full mx-auto flex items-center">
        <img className="h-[450px]" src={LoginImage} alt="login-image" />

        <LoginForm />
      </section>
    </div>
  );
}
