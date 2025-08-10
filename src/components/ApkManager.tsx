import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Download,
  Globe,
  ShieldCheck,
  Zap,
  Users,
  ExternalLink,
  Wifi,
  WifiOff,
  CheckCircle
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const ApkManager: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showAPKInfo, setShowAPKInfo] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsInstalled(isStandalone);

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(() => console.log('Service Worker registered'))
        .catch((error) => console.log('Service Worker registration failed'));
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallable(false);
      }
    }
  };

  const handleDownloadAPK = () => {
    const link = document.createElement('a');
    link.href = '/zuasoko-app.apk';
    link.download = 'zuasoko-app.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const features = [
    {
      icon: Zap,
      title: "Fast & Reliable",
      description: "Quick access to marketplace features on mobile"
    },
    {
      icon: ShieldCheck,
      title: "Secure",
      description: "Bank-level security for all transactions"
    },
    {
      icon: Users,
      title: "User-Friendly",
      description: "Intuitive interface designed for farmers and customers"
    },
    {
      icon: isOnline ? Wifi : WifiOff,
      title: "Works Offline",
      description: "Access key features even without internet"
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

        {isInstalled && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-green-800 justify-center">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">App Installed!</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              Zuasoko is already installed on your device.
            </p>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <feature.icon className={`w-8 h-8 mx-auto mb-2 ${
                feature.title === "Works Offline" 
                  ? (isOnline ? "text-green-600" : "text-orange-600")
                  : "text-primary-600"
              }`} />
              <h4 className="font-semibold text-gray-900 mb-1">{feature.title}</h4>
              <p className="text-xs text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Installation Options */}
        {!isInstalled && (
          <div className="space-y-4">
            {/* PWA Installation */}
            {isInstallable && (
              <div className="text-center p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Quick Install (Recommended)</h4>
                <p className="text-sm text-blue-700 mb-4">
                  Install directly from your browser - no download required!
                </p>
                <button 
                  onClick={handleInstallPWA}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  Install App
                </button>
              </div>
            )}

            {/* APK Download */}
            <div className="text-center p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Android APK Download</h4>
              <p className="text-sm text-gray-600 mb-4">
                Download and install the APK file manually
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <button 
                  onClick={handleDownloadAPK}
                  className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download APK
                </button>
                <button 
                  onClick={() => setShowAPKInfo(!showAPKInfo)}
                  className="bg-white text-primary-600 px-6 py-2 rounded-lg font-semibold border border-primary-600 hover:bg-primary-50 transition-colors inline-flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  How to Install
                </button>
              </div>
            </div>

            {/* APK Installation Instructions */}
            {showAPKInfo && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h5 className="font-semibold text-amber-900 mb-2">APK Installation Steps:</h5>
                <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
                  <li>Download the APK file to your Android device</li>
                  <li>Go to Settings → Security → Enable "Unknown Sources"</li>
                  <li>Open your file manager and locate the downloaded APK</li>
                  <li>Tap the APK file and follow installation prompts</li>
                  <li>Launch Zuasoko from your app drawer</li>
                </ol>
                <p className="text-xs text-amber-700 mt-3">
                  Compatible with Android 7.0 and above • APK Size: ~15MB
                </p>
              </div>
            )}
          </div>
        )}

        {/* Already Installed Message */}
        {isInstalled && (
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              You're using the installed version of Zuasoko!
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              {isOnline ? (
                <><Wifi className="w-4 h-4 text-green-500" /> Online Mode</>
              ) : (
                <><WifiOff className="w-4 h-4 text-orange-500" /> Offline Mode</>
              )}
            </div>
          </div>
        )}
        
        {/* Browser Compatibility */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Best experience on Chrome, Firefox, Safari, and Edge browsers
          </p>
        </div>
      </div>
    </div>
  );
};
