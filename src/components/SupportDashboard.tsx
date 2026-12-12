import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { BarChart3, Eye, EyeOff, PackagePlus, MessageSquare } from 'lucide-react';

export const SupportDashboard: React.FC = () => {
  const { products, orders, repairRequests, feedbacks, toggleFeedbackVisibility, addListing, updateListing } = useSystem();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Chairs');
  const [price, setPrice] = useState('250');
  const [stock, setStock] = useState('5');
  const [description, setDescription] = useState('');
  const [isUpcycled, setIsUpcycled] = useState(true);

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
    .reduce((sum, o) => sum + o.total, 0);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    addListing({
      name,
      category,
      price: Number(price),
      stock: Number(stock),
      description: description || 'Handcrafted upcycled furniture piece.',
      isUpcycled,
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
    });
    setName('');
    setDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* 1. Generate Reports (Activity 4) */}
      <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200">
          <p className="text-xs font-semibold text-stone-500 uppercase">Total Revenue</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">${totalRevenue}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-stone-200">
          <p className="text-xs font-semibold text-stone-500 uppercase">Total Orders</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-stone-200">
          <p className="text-xs font-semibold text-stone-500 uppercase">Repair Requests</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{repairRequests.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-stone-200">
          <p className="text-xs font-semibold text-stone-500 uppercase">Active Listings</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{products.length}</p>
        </div>
      </section>

      {/* 2. Manage Listings (Activity 4 & Class Diagram) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleAddProduct} className="bg-white p-5 rounded-xl border border-stone-200 space-y-3 h-fit">
          <h2 className="font-bold text-stone-900 flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-amber-800" /> Add New Product Listing
          </h2>
          <input
            type="text"
            required
            placeholder="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
            >
              <option value="Chairs">Chairs</option>
              <option value="Tables">Tables</option>
              <option value="Storage">Storage</option>
              <option value="Lighting">Lighting</option>
            </select>
            <input
              type="number"
              required
              placeholder="Price ($)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="px-3 py-2 text-sm border border-stone-300 rounded-lg"
            />
          </div>
          <input
            type="number"
            required
            placeholder="Stock Quantity"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
          />
          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input type="checkbox" checked={isUpcycled} onChange={(e) => setIsUpcycled(e.target.checked)} />
            Mark as Upcycled Item
          </label>
          <button type="submit" className="w-full py-2 bg-amber-800 text-white text-sm font-semibold rounded-lg">
            Add Listing
          </button>
        </form>

        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-stone-200">
          <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-800" /> Inventory & Price Control
          </h2>
          <div className="space-y-3">
            {products.map((p) => (
              <div key={p.id} className="p-3 border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-stone-900 text-sm">{p.name}</p>
                  <p className="text-xs text-stone-500">{p.category}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1">
                    Price: $
                    <input
                      type="number"
                      value={p.price}
                      onChange={(e) => updateListing(p.id, Number(e.target.value), p.stock)}
                      className="w-20 px-2 py-1 border border-stone-300 rounded"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    Stock:
                    <input
                      type="number"
                      value={p.stock}
                      onChange={(e) => updateListing(p.id, p.price, Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-stone-300 rounded"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Review Feedback & Moderate Content (Activity 4) */}
      <section className="bg-white p-5 rounded-xl border border-stone-200">
        <h2 className="font-bold text-stone-900 text-lg mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-amber-800" /> Review Feedback & Moderate Content
        </h2>
        <div className="space-y-3">
          {feedbacks.map((fb) => (
            <div key={fb.id} className="p-4 border border-stone-200 rounded-xl flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{fb.customerName}</span>
                  <span className="text-amber-600 text-xs font-bold">{'★'.repeat(fb.rating)}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${fb.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                    {fb.visible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-sm text-stone-700 mt-1">{fb.comment}</p>
              </div>
              <button
                onClick={() => toggleFeedbackVisibility(fb.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-300 rounded-lg text-xs font-medium hover:bg-stone-100"
              >
                {fb.visible ? <><EyeOff className="w-3.5 h-3.5" /> Hide</> : <><Eye className="w-3.5 h-3.5" /> Show</>}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};