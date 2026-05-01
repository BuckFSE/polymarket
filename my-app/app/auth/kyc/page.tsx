'use client';

import { useState } from 'react';
import { Activity, Upload, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function KYCPage() {
  const router = useRouter();
  const [step, setStep] = useState<'info' | 'document' | 'selfie' | 'review' | 'approved'>('info');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    country: 'US',
    documentType: 'passport',
    documentFile: null as File | null,
    selfieFile: null as File | null,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'documentFile' | 'selfieFile') => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, [field]: file });
    }
  };

  const handleStepSubmit = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      if (step === 'info') setStep('document');
      else if (step === 'document') setStep('selfie');
      else if (step === 'selfie') setStep('review');
      else if (step === 'review') setStep('approved');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'approved') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-6">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Identity Verified!</h1>
            <p className="text-gray-400">Welcome to HoopBet. Your account is ready to go.</p>
          </div>
          <button
            onClick={() => router.push('/matches')}
            className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
          >
            Start Betting <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Activity className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Verify Your Identity</h1>
          <p className="text-gray-400">Complete KYC to unlock betting</p>
        </div>

        {/* Progress */}
        <div className="mb-8 flex gap-2">
          {(['info', 'document', 'selfie', 'review'] as const).map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                (['info', 'document', 'selfie', 'review'].indexOf(step) >= i)
                  ? 'bg-orange-500'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {/* Personal Info */}
        {step === 'info' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Date of Birth</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Country</label>
              <select
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-orange-500 focus:outline-none transition"
              >
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="GB">United Kingdom</option>
                <option value="AU">Australia</option>
              </select>
            </div>
            <button
              onClick={handleStepSubmit}
              disabled={loading}
              className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition"
            >
              {loading ? 'Processing...' : 'Continue'}
            </button>
          </div>
        )}

        {/* Document Upload */}
        {step === 'document' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Document Type</label>
              <select
                value={formData.documentType}
                onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-orange-500 focus:outline-none transition"
              >
                <option value="passport">Passport</option>
                <option value="driver_license">Driver's License</option>
                <option value="id_card">National ID Card</option>
              </select>
            </div>
            <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-orange-500/50 transition cursor-pointer">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload(e, 'documentFile')}
                className="hidden"
                id="document-upload"
              />
              <label htmlFor="document-upload" className="cursor-pointer block">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="font-semibold">Upload document</p>
                <p className="text-sm text-gray-400">PNG, JPG, or PDF (max 10MB)</p>
                {formData.documentFile && (
                  <p className="text-sm text-green-400 mt-2">✓ {formData.documentFile.name}</p>
                )}
              </label>
            </div>
            <button
              onClick={handleStepSubmit}
              disabled={loading || !formData.documentFile}
              className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition"
            >
              {loading ? 'Uploading...' : 'Continue'}
            </button>
          </div>
        )}

        {/* Selfie Upload */}
        {step === 'selfie' && (
          <div className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-300">Take a clear selfie with your face visible. Avoid sunglasses or hats.</p>
            </div>
            <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-orange-500/50 transition cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'selfieFile')}
                className="hidden"
                id="selfie-upload"
              />
              <label htmlFor="selfie-upload" className="cursor-pointer block">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="font-semibold">Upload selfie</p>
                <p className="text-sm text-gray-400">PNG or JPG (max 10MB)</p>
                {formData.selfieFile && (
                  <p className="text-sm text-green-400 mt-2">✓ {formData.selfieFile.name}</p>
                )}
              </label>
            </div>
            <button
              onClick={handleStepSubmit}
              disabled={loading || !formData.selfieFile}
              className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition"
            >
              {loading ? 'Uploading...' : 'Continue'}
            </button>
          </div>
        )}

        {/* Review */}
        {step === 'review' && (
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Name</span>
                <span className="font-semibold">{formData.firstName} {formData.lastName}</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Date of Birth</span>
                <span className="font-semibold">{formData.dateOfBirth}</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Country</span>
                <span className="font-semibold">{formData.country}</span>
              </div>
            </div>
            <button
              onClick={handleStepSubmit}
              disabled={loading}
              className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition"
            >
              {loading ? 'Verifying...' : 'Submit for Verification'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}