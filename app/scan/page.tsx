'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import QRScanner from '@/components/QRScanner';
import ExtinguisherForm from '@/components/ExtinguisherForm';
import { FireExtinguisher } from '@/types';
import { QrCode, LogOut, List } from 'lucide-react';
import { getCurrentLocation } from '@/lib/utils';

export default function ScanPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [scanMode, setScanMode] = useState(true);
  const [scannedData, setScannedData] = useState<string>('');
  const [extinguisher, setExtinguisher] = useState<FireExtinguisher | null>(null);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(userData));

    // Get GPS location
    getCurrentLocation()
      .then((position) => {
        setGpsLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      })
      .catch((err) => {
        console.error('GPS error:', err);
      });
  }, [router]);

  const handleScan = async (data: string) => {
    setScannedData(data);
    setScanMode(false);

    // Parse QR code data (assuming format: SERIAL|TYPE|YEAR or just SERIAL)
    const parts = data.split('|');
    const serialNumber = parts[0];

    // Check if extinguisher exists in localStorage (simulating database)
    const existingData = localStorage.getItem(`ext_${serialNumber}`);

    if (existingData) {
      // Load existing record
      const existing = JSON.parse(existingData);
      setExtinguisher(existing);
      setMessage('Existing record loaded');
    } else {
      // Create new record with QR data
      const newExt: Partial<FireExtinguisher> = {
        serial_number: serialNumber,
        qr_code_id: data,
        type: parts[1] as any || 'ABC',
        manufacturing_year: parts[2] ? parseInt(parts[2]) : new Date().getFullYear(),
        expiry_year: parts[2] ? parseInt(parts[2]) + 5 : new Date().getFullYear() + 5,
        capacity: '',
        customer_name: '',
        site_name: '',
        building_name: '',
        floor: '',
        location_description: '',
        status: 'OK',
        inspection_result: 'Pass',
        gps_latitude: gpsLocation?.lat,
        gps_longitude: gpsLocation?.lng,
      };
      setExtinguisher(newExt as FireExtinguisher);
      setMessage('New record created - please fill in details');
    }
  };

  const handleSave = async (data: Partial<FireExtinguisher>) => {
    const now = new Date().toISOString();
    const updatedData: FireExtinguisher = {
      ...(extinguisher as FireExtinguisher),
      ...data,
      scanned_by: user?.name,
      scan_datetime: now,
      last_inspection_date: now.split('T')[0],
      gps_latitude: gpsLocation?.lat,
      gps_longitude: gpsLocation?.lng,
      updated_at: now,
      created_at: extinguisher?.created_at || now,
    };

    // Save to localStorage (simulating database)
    localStorage.setItem(`ext_${updatedData.serial_number}`, JSON.stringify(updatedData));

    // Also add to list of all extinguishers
    const allKeys = Object.keys(localStorage).filter(key => key.startsWith('ext_'));
    const allExtinguishers = allKeys.map(key => JSON.parse(localStorage.getItem(key) || '{}'));
    localStorage.setItem('all_extinguishers', JSON.stringify(allExtinguishers));

    setMessage('Inspection saved successfully!');
    setTimeout(() => {
      setScanMode(true);
      setExtinguisher(null);
      setScannedData('');
      setMessage('');
    }, 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <QrCode size={28} />
            QR Scanner
          </h1>
          <div className="flex gap-2">
            {user.role === 'admin' && (
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 flex items-center gap-2"
              >
                <List size={20} />
                Dashboard
              </button>
            )}
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-4xl">
        <div className="mb-6 bg-white p-4 rounded-lg shadow">
          <p className="text-gray-700">
            <strong>User:</strong> {user.name} ({user.role})
          </p>
          {gpsLocation && (
            <p className="text-gray-600 text-sm mt-1">
              GPS: {gpsLocation.lat.toFixed(6)}, {gpsLocation.lng.toFixed(6)}
            </p>
          )}
        </div>

        {message && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {message}
          </div>
        )}

        {scanMode ? (
          <div>
            <h2 className="text-2xl font-bold mb-4">Scan QR Code</h2>
            <QRScanner
              onScan={handleScan}
              onError={(error) => setMessage(`Error: ${error}`)}
            />
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Instructions:</strong> Point your camera at the QR code on the fire extinguisher.
                The app will automatically detect and process the code.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">
                {extinguisher?.created_at ? 'Update Inspection' : 'New Extinguisher'}
              </h2>
              <button
                onClick={() => {
                  setScanMode(true);
                  setExtinguisher(null);
                  setScannedData('');
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
              >
                Back to Scan
              </button>
            </div>
            <ExtinguisherForm
              extinguisher={extinguisher || undefined}
              onSave={handleSave}
              mode={extinguisher?.created_at ? 'inspect' : 'create'}
            />
          </div>
        )}
      </main>
    </div>
  );
}
