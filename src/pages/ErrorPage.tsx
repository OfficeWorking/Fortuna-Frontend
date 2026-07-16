import { useNavigate, useRouteError } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
    const error: any = useRouteError();
    const navigate = useNavigate();

    console.error(error);

    let errorMessage = "An unexpected error has occurred.";
    if (error.status === 404) {
        errorMessage = "Sorry, we couldn't find the page you're looking for.";
    } else if (error.statusText) {
        errorMessage = error.statusText;
    } else if (error.message) {
        errorMessage = error.message;
    }

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-50 px-4 text-center">
            <div className="max-w-md space-y-6">
                <div className="flex justify-center">
                    <div className="rounded-full bg-red-100 p-4">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="h-10 w-10 text-red-600"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                            />
                        </svg>
                    </div>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                    {error.status === 404 ? "Page Not Found" : "Something successfully failed"}
                </h1>

                <p className="text-lg text-gray-600">
                    {errorMessage}
                </p>

                <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                    <Button
                        onClick={() => navigate(-1)}
                        variant="outline"
                        className="w-full sm:w-auto"
                    >
                        Go Back
                    </Button>
                    <Button
                        onClick={() => navigate("/")}
                        className="w-full sm:w-auto"
                    >
                        Back to Home
                    </Button>
                </div>
            </div>
        </div>
    );
}
