'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ExtinguisherForm from '@/components/ExtinguisherForm';
import { FireExtinguisher, InspectionLog } from '@/types';
import { ArrowLeft, History } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function ExtinguisherDetailPage() {
  const router = useRouter();
  const params = useParams();
  const serial = params.serial as string;

  const [user, setUser] = useState<any>(null);
  const [extinguisher, setExtinguisher] = useState<FireExtinguisher | null>(null);
  const [inspectionLogs, setInspectionLogs] = useState<InspectionLog[]>([]);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(userData));

    // Load extinguisher data
    const extData = localStorage.getItem(`ext_${serial}`);
    if (extData) {
      setExtinguisher(JSON.parse(extData));
    }

    // Load inspection logs (simulated)
    const logsData = localStorage.getItem(`logs_${serial}`);
    if (logsData) {
      setInspectionLogs(JSON.parse(logsData));
    }
  }, [serial, router]);

  const handleSave = (data: Partial<FireExtinguisher>) => {
    if (!extinguisher) return;

    const updated: FireExtinguisher = {
      ...extinguisher,
      ...data,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(`ext_${serial}`, JSON.stringify(updated));

    // Create inspection log
    const log: InspectionLog = {
      id: Date.now().toString(),
      serial_number: serial,
      user_id: user.id,
      user_name: user.name,
      inspection_date: new Date().toISOString(),
      inspection_result: data.inspection_result || 'Pass',
      status: data.status || 'OK',
      remarks: data.remarks,
      created_at: new Date().toISOString(),
    };

    const logs = [...inspectionLogs, log];
    localStorage.setItem(`logs_${serial}`, JSON.stringify(logs));

    setExtinguisher(updated);
    setInspectionLogs(logs);
    setEditMode(false);
  };

  if (!user || !extinguisher) return null;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-blue-700 rounded"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">Extinguisher Details</h1>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-4xl">
        <div className="mb-6">
          {user.role === 'admin' && !editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700"
            >
              Edit Details
            </button>
          )}
        </div>

        {editMode ? (
          <ExtinguisherForm
            extinguisher={extinguisher}
            onSave={handleSave}
            onCancel={() => setEditMode(false)}
            mode="edit"
          />
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-6">Fire Extinguisher Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Basic Information</h3>
                <div className="space-y-2">
                  <p><strong>Serial Number:</strong> {extinguisher.serial_number}</p>
                  <p><strong>QR Code ID:</strong> {extinguisher.qr_code_id}</p>
                  <p><strong>Type:</strong> {extinguisher.type}</p>
                  <p><strong>Capacity:</strong> {extinguisher.capacity}</p>
                  <p><strong>Manufacturing Year:</strong> {extinguisher.manufacturing_year}</p>
                  <p><strong>Expiry Year:</strong> {extinguisher.expiry_year}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Location Information</h3>
                <div className="space-y-2">
                  <p><strong>Customer:</strong> {extinguisher.customer_name}</p>
                  <p><strong>Site:</strong> {extinguisher.site_name}</p>
                  <p><strong>Building:</strong> {extinguisher.building_name}</p>
                  <p><strong>Floor:</strong> {extinguisher.floor}</p>
                  <p><strong>Location:</strong> {extinguisher.location_description}</p>
                  {extinguisher.gps_latitude && extinguisher.gps_longitude && (
                    <p>
                      <strong>GPS:</strong> {extinguisher.gps_latitude.toFixed(6)}, {extinguisher.gps_longitude.toFixed(6)}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Inspection Information</h3>
                <div className="space-y-2">
                  <p>
                    <strong>Status:</strong>{' '}
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        extinguisher.status === 'OK'
                          ? 'bg-green-100 text-green-800'
                          : extinguisher.status === 'Needs Refill'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {extinguisher.status}
                    </span>
                  </p>
                  <p><strong>Last Inspection:</strong> {formatDate(extinguisher.last_inspection_date)}</p>
                  <p><strong>Next Inspection:</strong> {formatDate(extinguisher.next_inspection_date)}</p>
                  <p><strong>Refill Due:</strong> {formatDate(extinguisher.refill_due_date)}</p>
                  <p><strong>Inspection Result:</strong> {extinguisher.inspection_result}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Last Scan Information</h3>
                <div className="space-y-2">
                  <p><strong>Scanned By:</strong> {extinguisher.scanned_by || 'N/A'}</p>
                  <p><strong>Scan Date:</strong> {formatDate(extinguisher.scan_datetime)}</p>
                  <p><strong>Remarks:</strong> {extinguisher.remarks || 'None'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <History size={24} />
            Inspection History
          </h2>

          {inspectionLogs.length === 0 ? (
            <p className="text-gray-500">No inspection history available.</p>
          ) : (
            <div className="space-y-4">
              {inspectionLogs.map((log) => (
                <div key={log.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{formatDate(log.inspection_date)}</p>
                      <p className="text-sm text-gray-600">By: {log.user_name}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          log.inspection_result === 'Pass'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {log.inspection_result}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2"><strong>Status:</strong> {log.status}</p>
                  {log.remarks && (
                    <p className="mt-1 text-sm text-gray-600"><strong>Remarks:</strong> {log.remarks}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
