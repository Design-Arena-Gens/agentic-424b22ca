'use client';

import { useState } from 'react';
import { FireExtinguisher, ExtinguisherType, ExtinguisherStatus, InspectionResult } from '@/types';
import { Save } from 'lucide-react';

interface ExtinguisherFormProps {
  extinguisher?: FireExtinguisher;
  onSave: (data: Partial<FireExtinguisher>) => void;
  onCancel?: () => void;
  isReadOnly?: boolean;
  mode: 'create' | 'edit' | 'inspect';
}

export default function ExtinguisherForm({ extinguisher, onSave, onCancel, isReadOnly, mode }: ExtinguisherFormProps) {
  const [formData, setFormData] = useState<Partial<FireExtinguisher>>(
    extinguisher || {
      serial_number: '',
      qr_code_id: '',
      type: 'ABC',
      capacity: '',
      manufacturing_year: new Date().getFullYear(),
      expiry_year: new Date().getFullYear() + 5,
      customer_name: '',
      site_name: '',
      building_name: '',
      floor: '',
      location_description: '',
      status: 'OK',
      inspection_result: 'Pass',
      remarks: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const updateField = (field: keyof FireExtinguisher, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isInspectionMode = mode === 'inspect';
  const showAllFields = mode === 'create' || mode === 'edit';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg shadow-md">
      {showAllFields && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Serial Number *</label>
              <input
                type="text"
                value={formData.serial_number}
                onChange={(e) => updateField('serial_number', e.target.value)}
                required
                disabled={mode === 'edit' || isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">QR Code ID *</label>
              <input
                type="text"
                value={formData.qr_code_id}
                onChange={(e) => updateField('qr_code_id', e.target.value)}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Type *</label>
              <select
                value={formData.type}
                onChange={(e) => updateField('type', e.target.value as ExtinguisherType)}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              >
                <option value="ABC">ABC</option>
                <option value="CO2">CO2</option>
                <option value="Water">Water</option>
                <option value="Foam">Foam</option>
                <option value="DCP">DCP</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Capacity *</label>
              <input
                type="text"
                value={formData.capacity}
                onChange={(e) => updateField('capacity', e.target.value)}
                placeholder="e.g., 4kg, 6kg, 9L"
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Manufacturing Year *</label>
              <input
                type="number"
                value={formData.manufacturing_year}
                onChange={(e) => updateField('manufacturing_year', parseInt(e.target.value))}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Expiry Year *</label>
              <input
                type="number"
                value={formData.expiry_year}
                onChange={(e) => updateField('expiry_year', parseInt(e.target.value))}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Customer Name *</label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => updateField('customer_name', e.target.value)}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Site Name *</label>
              <input
                type="text"
                value={formData.site_name}
                onChange={(e) => updateField('site_name', e.target.value)}
                placeholder="Mall, Factory, School, etc."
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Building Name *</label>
              <input
                type="text"
                value={formData.building_name}
                onChange={(e) => updateField('building_name', e.target.value)}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Floor *</label>
              <input
                type="text"
                value={formData.floor}
                onChange={(e) => updateField('floor', e.target.value)}
                required
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Location Description *</label>
            <textarea
              value={formData.location_description}
              onChange={(e) => updateField('location_description', e.target.value)}
              required
              disabled={isReadOnly}
              rows={3}
              className="w-full p-3 border rounded-lg text-lg"
            />
          </div>
        </>
      )}

      {isInspectionMode && extinguisher && (
        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <h3 className="font-semibold text-lg">Extinguisher Details</h3>
          <p><strong>Serial:</strong> {extinguisher.serial_number}</p>
          <p><strong>Type:</strong> {extinguisher.type} ({extinguisher.capacity})</p>
          <p><strong>Location:</strong> {extinguisher.site_name} - {extinguisher.building_name} - Floor {extinguisher.floor}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Status *</label>
          <select
            value={formData.status}
            onChange={(e) => updateField('status', e.target.value as ExtinguisherStatus)}
            required
            disabled={isReadOnly}
            className="w-full p-3 border rounded-lg text-lg"
          >
            <option value="OK">OK</option>
            <option value="Needs Refill">Needs Refill</option>
            <option value="Expired">Expired</option>
            <option value="Damaged">Damaged</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Inspection Result</label>
          <select
            value={formData.inspection_result}
            onChange={(e) => updateField('inspection_result', e.target.value as InspectionResult)}
            disabled={isReadOnly}
            className="w-full p-3 border rounded-lg text-lg"
          >
            <option value="Pass">Pass</option>
            <option value="Fail">Fail</option>
          </select>
        </div>
      </div>

      {(isInspectionMode || showAllFields) && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Next Inspection Date</label>
              <input
                type="date"
                value={formData.next_inspection_date || ''}
                onChange={(e) => updateField('next_inspection_date', e.target.value)}
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Refill Due Date</label>
              <input
                type="date"
                value={formData.refill_due_date || ''}
                onChange={(e) => updateField('refill_due_date', e.target.value)}
                disabled={isReadOnly}
                className="w-full p-3 border rounded-lg text-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Remarks</label>
            <textarea
              value={formData.remarks || ''}
              onChange={(e) => updateField('remarks', e.target.value)}
              disabled={isReadOnly}
              rows={4}
              className="w-full p-3 border rounded-lg text-lg"
              placeholder="Add any observations or notes..."
            />
          </div>
        </>
      )}

      {!isReadOnly && (
        <div className="flex gap-4">
          <button
            type="submit"
            className="flex-1 bg-green-600 text-white py-4 px-6 rounded-lg text-lg font-semibold hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <Save size={24} />
            {mode === 'inspect' ? 'Save Inspection' : 'Save'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-500 text-white py-4 px-6 rounded-lg text-lg font-semibold hover:bg-gray-600"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </form>
  );
}
