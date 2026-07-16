import FortunaLogo from "@/assets/FortunaLogo-dark.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const Login = ({
  handleLogin,
  error,
  isLoading,
}: {
  handleLogin: (email: string) => void;
  error?: string | null;
  isLoading?: boolean;
}) => {
  const [email, setEmail] = useState("");
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-lg p-12 max-w-3xl w-full h-full flex flex-col justify-center items-center">
        {/* Logo */}
        <div className="mb-4 text-center bg-transparent">
          <div className="flex justify-center mb-4">
            <img
              src={FortunaLogo}
              alt="Fortuna Advisory Group"
              className="h-36 w-auto object-contain"
            />
          </div>
        </div>
        {/* Login Form */}
        {/* <h2 className="text-3xl font-semibold text-center mb-8 text-gray-800">
          {view === splashViews.client ? "Client Login" : "Staff Login"}
        </h2> */}



        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin(email);
          }}
          className=" w-[400px] mx-auto flex flex-col justfy-start items-center"
        >
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-6 py-4 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-400 transition-colors"
            required
          />
          {error && (
            <p className=" w-full flex justify-start mt-1 items-center text-red-700 text-start text-xs font-medium">
              <i>{`*${(() => {
                try {
                  return JSON.parse(error).message || error;
                } catch {
                  return error;
                }
              })()}`}</i>
            </p>
          )}

          <Button
            type="submit"
            className="w-full p-6 bg-black rounded-lg text-white font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl mt-6  disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            disabled={isLoading}
          >
            {isLoading ? (
              "Validating..."
            ) : (
              <div className="flex items-center justify-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 21 21"
                  className="w-5 h-5"
                >
                  <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                  <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                  <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                  <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                </svg>
                Sign in with Microsoft
              </div>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
