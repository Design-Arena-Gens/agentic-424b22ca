'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StatsCard from '@/components/StatsCard';
import { FireExtinguisher } from '@/types';
import {
  Package,
  AlertCircle,
  Clock,
  XCircle,
  LogOut,
  QrCode,
  Download,
  Filter
} from 'lucide-react';
import { isExpired, isExpiringSoon, formatDate, downloadCSV } from '@/lib/utils';
import { exportToCSV } from '@/lib/googlesheets';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [filteredExtinguishers, setFilteredExtinguishers] = useState<FireExtinguisher[]>([]);
  const [filterCustomer, setFilterCustomer] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      router.push('/scan');
      return;
    }
    setUser(parsedUser);

    // Load all extinguishers
    const allKeys = Object.keys(localStorage).filter(key => key.startsWith('ext_'));
    const allExt = allKeys.map(key => JSON.parse(localStorage.getItem(key) || '{}'));
    setExtinguishers(allExt);
    setFilteredExtinguishers(allExt);
  }, [router]);

  useEffect(() => {
    let filtered = [...extinguishers];

    if (filterCustomer) {
      filtered = filtered.filter(ext =>
        ext.customer_name?.toLowerCase().includes(filterCustomer.toLowerCase())
      );
    }

    if (filterStatus) {
      filtered = filtered.filter(ext => ext.status === filterStatus);
    }

    if (filterLocation) {
      filtered = filtered.filter(ext =>
        ext.site_name?.toLowerCase().includes(filterLocation.toLowerCase())
      );
    }

    setFilteredExtinguishers(filtered);
  }, [filterCustomer, filterStatus, filterLocation, extinguishers]);

  const stats = {
    total: extinguishers.length,
    dueInspection: extinguishers.filter(ext =>
      ext.next_inspection_date && isExpiringSoon(ext.next_inspection_date)
    ).length,
    dueRefill: extinguishers.filter(ext =>
      ext.refill_due_date && isExpiringSoon(ext.refill_due_date)
    ).length,
    expired: extinguishers.filter(ext => isExpired(ext.expiry_year)).length,
  };

  const customers = Array.from(new Set(extinguishers.map(ext => ext.customer_name)));

  const handleExport = async () => {
    const csv = await exportToCSV(filteredExtinguishers);
    downloadCSV(csv, `fire-extinguishers-${new Date().toISOString().split('T')[0]}.csv`);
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
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-2">
            <button
              onClick={() => router.push('/scan')}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 flex items-center gap-2"
            >
              <QrCode size={20} />
              Scan
            </button>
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

      <main className="container mx-auto p-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Extinguishers"
              value={stats.total}
              icon={Package}
              color="text-blue-600"
            />
            <StatsCard
              title="Due for Inspection"
              value={stats.dueInspection}
              icon={Clock}
              color="text-orange-600"
              highlight={stats.dueInspection > 0}
            />
            <StatsCard
              title="Due for Refill"
              value={stats.dueRefill}
              icon={AlertCircle}
              color="text-yellow-600"
              highlight={stats.dueRefill > 0}
            />
            <StatsCard
              title="Expired"
              value={stats.expired}
              icon={XCircle}
              color="text-red-600"
              highlight={stats.expired > 0}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Filter size={16} />
                Customer
              </label>
              <select
                value={filterCustomer}
                onChange={(e) => setFilterCustomer(e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="">All Customers</option>
                {customers.map(customer => (
                  <option key={customer} value={customer}>{customer}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full p-2 border rounded-lg"
              >
                <option value="">All Statuses</option>
                <option value="OK">OK</option>
                <option value="Needs Refill">Needs Refill</option>
                <option value="Expired">Expired</option>
                <option value="Damaged">Damaged</option>
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium mb-2">Location</label>
              <input
                type="text"
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                placeholder="Search by site name..."
                className="w-full p-2 border rounded-lg"
              />
            </div>

            <button
              onClick={handleExport}
              className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold">
              Fire Extinguishers ({filteredExtinguishers.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Serial Number</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Location</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Last Inspection</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Next Due</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Expiry</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredExtinguishers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No fire extinguishers found. Start by scanning QR codes.
                    </td>
                  </tr>
                ) : (
                  filteredExtinguishers.map((ext) => {
                    const isExpiredExt = isExpired(ext.expiry_year);
                    const isDueSoon = ext.next_inspection_date && isExpiringSoon(ext.next_inspection_date);
                    const rowClass = isExpiredExt || isDueSoon ? 'bg-red-50' : '';

                    return (
                      <tr
                        key={ext.serial_number}
                        className={`hover:bg-gray-50 ${rowClass}`}
                        onClick={() => router.push(`/extinguisher/${ext.serial_number}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="px-4 py-3 font-mono text-sm">{ext.serial_number}</td>
                        <td className="px-4 py-3">
                          {ext.type} ({ext.capacity})
                        </td>
                        <td className="px-4 py-3">{ext.customer_name}</td>
                        <td className="px-4 py-3 text-sm">
                          {ext.site_name}<br />
                          <span className="text-gray-500">{ext.building_name}, Floor {ext.floor}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              ext.status === 'OK'
                                ? 'bg-green-100 text-green-800'
                                : ext.status === 'Needs Refill'
                                ? 'bg-yellow-100 text-yellow-800'
                                : ext.status === 'Expired'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {ext.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{formatDate(ext.last_inspection_date)}</td>
                        <td className="px-4 py-3 text-sm">
                          {formatDate(ext.next_inspection_date)}
                          {isDueSoon && <span className="ml-2 text-red-600 font-semibold">!</span>}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {ext.expiry_year}
                          {isExpiredExt && <span className="ml-2 text-red-600 font-semibold">EXPIRED</span>}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
