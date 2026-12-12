import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import type { Role } from '../types/index';
import { Hammer, UserCheck, ShieldCheck, Sofa, AlertCircle } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, signUp } = useSystem();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('customer@demo.com');
  const [password, setPassword] = useState('123');
  const [role, setRole] = useState<Role>('Customer');
  const [address, setAddress] = useState('15 El-Moez St, Cairo');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isSignUp) {
      const res = signUp(name, email, password, role, address);
      if (!res.success) setError(res.message || 'Sign up failed.');
    } else {
      const res = login(email, password);
      if (!res.success) setError(res.message || 'Login failed.');
    }
  };

  const quickLogin = (demoEmail: string) => {
    setError('');
    login(demoEmail, '123');
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-stone-200 p-8">
        <div className="flex items-center justify-center gap-2 text-amber-800 mb-2">
          <Sofa className="w-8 h-8" />
          <h1 className="text-2xl font-bold tracking-tight">ReCraft Furniture</h1>
        </div>
        <p className="text-center text-stone-500 text-sm mb-6">
          Furniture E-commerce, Upcycling & Repair Platform
        </p>

        {/* Quick Demo Role Switcher */}
        <div className="mb-6 bg-amber-50/70 border border-amber-200 rounded-xl p-3">
          <p className="text-xs font-semibold text-amber-900 uppercase tracking-wider mb-2 text-center">
            1-Click Prototype Demo Login
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickLogin('customer@demo.com')}
              className="flex flex-col items-center gap-1 p-2 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-medium text-stone-700 transition"
            >
              <UserCheck className="w-4 h-4 text-amber-700" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => quickLogin('workshop@demo.com')}
              className="flex flex-col items-center gap-1 p-2 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-medium text-stone-700 transition"
            >
              <Hammer className="w-4 h-4 text-amber-700" />
              Workshop
            </button>
            <button
              type="button"
              onClick={() => quickLogin('support@demo.com')}
              className="flex flex-col items-center gap-1 p-2 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-medium text-stone-700 transition"
            >
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              Support
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Account Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
                >
                  <option value="Customer">Customer</option>
                  <option value="Workshop">Workshop</option>
                  <option value="SupportTeam">Support Team</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
            />
          </div>

          {isSignUp && role === 'Customer' && (
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Shipping Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 bg-amber-800 hover:bg-amber-900 text-white font-medium rounded-lg transition"
          >
            {isSignUp ? 'Create Account' : 'Login'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-sm text-amber-800 hover:underline font-medium"
          >
            {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
};