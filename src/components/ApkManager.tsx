import React from "react";
import {
  Smartphone,
  Download,
  Globe,
  Shield,
  Zap,
  Users,
} from "lucide-react";

export const ApkManager: React.FC = () => {
  const features = [
    {
      icon: Zap,
      title: "Fast & Reliable",
      description: "Quick access to marketplace features on mobile"
    },
    {
      icon: Shield,
      title: "Secure",
      description: "Bank-level security for all transactions"
    },
    {
      icon: Users,
      title: "User-Friendly",
      description: "Intuitive interface designed for farmers and customers"
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Smartphone className="w-8 h-8 text-primary-600" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Zuasoko Mobile App
        </h3>
        
        <p className="text-gray-600 mb-6">
          Experience the full power of Zuasoko on your mobile device. 
          Access the marketplace, manage orders, and connect with farmers anywhere.
        </p>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <feature.icon className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <h4 className="font-medium text-gray-900 mb-1">{feature.title}</h4>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Current Status */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-center text-blue-700 mb-2">
            <Globe className="w-5 h-5 mr-2" />
            <span className="font-medium">Web App Available Now</span>
          </div>
          <p className="text-sm text-blue-600">
            Access Zuasoko through your mobile browser for the best mobile experience. 
            Native mobile apps coming soon!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => window.open(window.location.origin, '_blank')}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center"
          >
            <Globe className="w-5 h-5 mr-2" />
            Open Web App
          </button>
          
          <button
            disabled
            className="w-full bg-gray-100 text-gray-500 py-3 px-4 rounded-lg cursor-not-allowed flex items-center justify-center"
          >
            <Download className="w-5 h-5 mr-2" />
            Native App (Coming Soon)
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-left">
          <h4 className="font-medium text-gray-900 mb-2">How to use on mobile:</h4>
          <ol className="text-sm text-gray-600 space-y-1">
            <li>1. Open your mobile browser (Chrome, Safari, etc.)</li>
            <li>2. Navigate to {window.location.origin}</li>
            <li>3. Add to home screen for app-like experience</li>
            <li>4. Enjoy full marketplace functionality</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
