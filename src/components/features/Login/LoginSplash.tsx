import { splashViews } from "@/constants/Login";
import FortunaLogo from "@/assets/FortunaLogo-dark.png";

const LoginSplash = ({ setView }: { setView: (view: string) => void }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-lg p-12 max-w-md w-full">
        {/* Logo */}
        <div className="mb-12 text-center">
          <div className="flex justify-center mb-4">
            <img
              src={FortunaLogo}
              alt="Fortuna Advisory Group"
              className="h-25 w-auto"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-4 ">
          {/* Client Button */}
          <button
            onClick={() => setView(splashViews.client)}
            className="w-full bg-linear-to-r from-[#0479bf] via-[#39988b] to-[#7ec247] py-4 rounded-lg text-white font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl "
          >
            CLIENT
          </button>

          {/* Staff Button */}
          <button
            onClick={() => setView(splashViews.staff)}
            className="w-full py-4 bg-linear-to-r from-[#0479bf] via-[#39988b] to-[#7ec247] rounded-lg text-white font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            STAFF
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginSplash;
