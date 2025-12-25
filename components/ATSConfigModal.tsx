import React, { useState } from 'react';
import { X, Settings, CheckCircle, AlertCircle, Link, TestTube } from 'lucide-react';
import { ATSConfig } from '../services/atsIntegrationService';

interface ATSConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ATSConfig | null;
  onSave: (config: ATSConfig) => void;
  onTest: (config: ATSConfig) => Promise<boolean>;
}

const ATSConfigModal: React.FC<ATSConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
  onTest
}) => {
  const [formData, setFormData] = useState<ATSConfig>({
    platform: config?.platform || 'greenhouse',
    apiKey: config?.apiKey || '',
    baseUrl: config?.baseUrl || ''
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleTest = async () => {
    if (!formData.apiKey || !formData.baseUrl) {
      alert('Please fill in all fields before testing');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const success = await onTest(formData);
      setTestResult(success ? 'success' : 'error');
    } catch (error) {
      setTestResult('error');
    } finally {
      setIsTesting(false);
    }
  };

  const getPlatformDefaults = (platform: 'greenhouse' | 'lever') => {
    if (platform === 'greenhouse') {
      return {
        baseUrl: 'https://harvest.greenhouse.io',
        placeholder: 'https://harvest.greenhouse.io'
      };
    } else {
      return {
        baseUrl: 'https://api.lever.co',
        placeholder: 'https://api.lever.co'
      };
    }
  };

  const platformDefaults = getPlatformDefaults(formData.platform);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            ATS Integration
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Platform Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Platform
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="relative flex items-center p-3 border rounded-lg cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="platform"
                  value="greenhouse"
                  checked={formData.platform === 'greenhouse'}
                  onChange={(e) => setFormData({ ...formData, platform: 'greenhouse', baseUrl: 'https://harvest.greenhouse.io' })}
                  className="sr-only"
                />
                <div className={`w-full text-center ${formData.platform === 'greenhouse' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                  <div className="font-medium text-sm">Greenhouse</div>
                </div>
              </label>
              <label className="relative flex items-center p-3 border rounded-lg cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="platform"
                  value="lever"
                  checked={formData.platform === 'lever'}
                  onChange={(e) => setFormData({ ...formData, platform: 'lever', baseUrl: 'https://api.lever.co' })}
                  className="sr-only"
                />
                <div className={`w-full text-center ${formData.platform === 'lever' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                  <div className="font-medium text-sm">Lever</div>
                </div>
              </label>
            </div>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={formData.apiKey}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              placeholder="Enter your API key..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Find this in your {formData.platform} settings under API integrations
            </p>
          </div>

          {/* Base URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Base URL
            </label>
            <input
              type="url"
              value={formData.baseUrl}
              onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
              placeholder={platformDefaults.placeholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
              required
            />
          </div>

          {/* Test Connection */}
          <div className="border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={handleTest}
              disabled={isTesting || !formData.apiKey || !formData.baseUrl}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TestTube className="w-4 h-4" />
              {isTesting ? 'Testing...' : 'Test Connection'}
            </button>

            {testResult && (
              <div className={`mt-3 flex items-center gap-2 p-3 rounded-lg ${
                testResult === 'success' 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-red-50 text-red-700'
              }`}>
                {testResult === 'success' ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Connection successful!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">Connection failed. Please check your credentials.</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ATSConfigModal;
