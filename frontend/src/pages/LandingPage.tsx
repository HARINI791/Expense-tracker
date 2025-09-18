import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{
        backgroundImage: 'url("/financial-bg.jpg.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Subtle overlay to ensure text readability without blurring the background */}
      <div className="absolute inset-0 bg-white/5"></div>
      
      <div className="bg-white/95 backdrop-blur-sm p-10 rounded-lg shadow-2xl max-w-xl text-center relative z-10 border border-gray-200">
        <h1 className="text-4xl font-bold text-blue-700 mb-4">Expense Tracker</h1>
        <p className="text-gray-600 text-lg mb-6">
          Track your expenses, manage income, and gain insights into your finances — all in one app.
        </p>

        <div className="flex justify-center gap-4">
          <Link to="/register">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg shadow transition-colors duration-200">
              Get Started
            </button>
          </Link>
          <Link to="/login">
            <button className="bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-2 px-6 rounded-lg shadow transition-colors duration-200">
              Login
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
