"use client";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon } from "@/icons";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleMicrosoftSignIn = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      // Get the Microsoft login URL from the Rails backend
      const response = await fetch('http://localhost:4000/api/v1/auth/login_url', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        // Redirect to Microsoft login - use the full URL from Rails backend
        window.location.href = data.login_url;
      } else {
        setError('Failed to get login URL');
      }
    } catch (error) {
      console.error('Error initiating Microsoft sign-in:', error);
      setError('Failed to initiate sign-in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="w-full max-w-md sm:pt-10 mx-auto mb-5">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon />
          Back to dashboard
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign In
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Sign in with your Microsoft account to access the dashboard.
            </p>
          </div>
          <div>
            {/* Error message */}
            {error && (
              <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg dark:text-red-400 dark:bg-red-900/20 dark:border-red-800">
                {error}
              </div>
            )}
            
            {/* Microsoft Sign In Button */}
            <div className="mb-6">
              <button 
                onClick={handleMicrosoftSignIn}
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-white transition-colors bg-blue-600 rounded-lg px-7 hover:bg-blue-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M9.5 1H1V9.5H9.5V1Z" fill="#F25022"/>
                  <path d="M19 1H10.5V9.5H19V1Z" fill="#7FBA00"/>
                  <path d="M9.5 10.5H1V19H9.5V10.5Z" fill="#00A4EF"/>
                  <path d="M19 10.5H10.5V19H19V10.5Z" fill="#FFB900"/>
                </svg>
                {isLoading ? 'Signing in...' : 'Sign in with Microsoft'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
