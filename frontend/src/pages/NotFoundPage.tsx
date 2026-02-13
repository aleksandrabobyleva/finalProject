import React from "react";
import Layout from "../components/layout/Layout";
import img404 from "../images/404.png";

const NotFoundPage: React.FC = () => {
  return (
    <Layout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="flex items-start gap-[44px]">
         
          <img
            src={img404}
            alt="404"
            className="w-[300px] h-[460px] object-contain"
          />

      
          <div className="flex flex-col gap-[20px] pt-[60px]">
            <h2 className="w-[625px] text-[36px] font-semibold leading-[1.2]">
              Oops! Page Not Found (404 Error)
            </h2>

            <p className="w-[475px] text-[16px] font-medium leading-[20px] text-gray-500">
              We&apos;re sorry, but the page you&apos;re looking for
              doesn&apos;t seem to exist. If you typed the URL manually, please
              double-check the spelling. If you clicked a link, it may be
              outdated or broken.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default NotFoundPage;
