import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Bell, LogOut, Sofa, UserCog, Check } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, logout, notifications, markNotificationsRead, updateProfile } = useSystem();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [address, setAddress] = useState(currentUser?.address || '');

  if (!currentUser) return null;

  const myNotifs = notifications.filter((n) => n.userId === currentUser.id);
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(name, address);
    setShowProfile(false);
  };

  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-amber-800 text-white p-2 rounded-lg">
            <Sofa className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-stone-900 text-lg">ReCraft</span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
              {currentUser.role} Portal
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifs(!showNotifs);
                setShowProfile(false);
                if (!showNotifs) markNotificationsRead();
              }}
              className="relative p-2 text-stone-600 hover:bg-stone-100 rounded-lg transition"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-stone-200 p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100">
                  <span className="text-xs font-bold uppercase text-stone-500">Notifications</span>
                  <span className="text-xs text-stone-400">{myNotifs.length} total</span>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {myNotifs.length === 0 ? (
                    <p className="text-xs text-stone-400 text-center py-4">No notifications yet.</p>
                  ) : (
                    myNotifs.map((n) => (
                      <div key={n.id} className="p-2 bg-stone-50 rounded-lg text-xs text-stone-700 border border-stone-100">
                        <p>{n.message}</p>
                        <span className="text-[10px] text-stone-400 mt-1 block">{n.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Modal Trigger (Activity 5: Update Profile) */}
          <button
            onClick={() => {
              setName(currentUser.name);
              setAddress(currentUser.address || '');
              setShowProfile(!showProfile);
              setShowNotifs(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100 rounded-lg transition"
          >
            <UserCog className="w-4 h-4 text-amber-800" />
            <span className="hidden sm:inline font-medium">{currentUser.name}</span>
          </button>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Switch Role</span>
          </button>
        </div>
      </div>

      {/* Update Profile Drawer */}
      {showProfile && (
        <div className="bg-stone-50 border-b border-stone-200 px-4 py-4">
          <form onSubmit={handleSaveProfile} className="max-w-3xl mx-auto flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-200px">
              <label className="block text-xs font-medium text-stone-600 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 text-sm bg-white border border-stone-300 rounded-lg"
              />
            </div>
            {currentUser.role === 'Customer' && (
              <div className="flex-1 min-w-240px">
                <label className="block text-xs font-medium text-stone-600 mb-1">Shipping Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm bg-white border border-stone-300 rounded-lg"
                />
              </div>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-800 text-white text-sm font-medium rounded-lg hover:bg-amber-900"
            >
              <Check className="w-4 h-4" /> Save Changes
            </button>
          </form>
        </div>
      )}
    </header>
  );
};