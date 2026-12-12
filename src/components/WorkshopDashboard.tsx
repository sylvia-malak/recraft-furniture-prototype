import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import type { OrderStatus } from '../types/index';
import { Truck, Wrench, RotateCcw, Check, X } from 'lucide-react';

export const WorkshopDashboard: React.FC = () => {
  const {
    orders, repairRequests, returnRequests,
    updateShipping, submitQuote, hireArtisanAndComplete, processReturnRequest
  } = useSystem();

  const [quoteInputs, setQuoteInputs] = useState<{ [id: string]: { price: string; days: string; notes: string } }>({});
  const [artisanInputs, setArtisanInputs] = useState<{ [id: string]: string }>({});

  const handleQuoteChange = (id: string, field: 'price' | 'days' | 'notes', value: string) => {
    setQuoteInputs((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || { price: '', days: '', notes: '' }), [field]: value },
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* 1. Manage Shipping (Use Case: Manage shipping) */}
      <section className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="font-bold text-stone-900 text-lg mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-800" /> Manage Order Shipping
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Items</th>
                <th className="p-3">Address</th>
                <th className="p-3">Current Status</th>
                <th className="p-3">Update Shipping</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="p-3 font-bold">{order.id}</td>
                  <td className="p-3">{order.customerName}</td>
                  <td className="p-3">{order.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}</td>
                  <td className="p-3 text-stone-500">{order.shippingAddress}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <select
                      value={order.status}
                      onChange={(e) => updateShipping(order.id, e.target.value as OrderStatus)}
                      className="px-2.5 py-1 border border-stone-300 rounded-lg text-xs bg-white"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Repair Quotes & Artisan Hiring (Activity 3) */}
      <section className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="font-bold text-stone-900 text-lg mb-4 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-amber-800" /> Repair & Upcycling Requests
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {repairRequests.map((req) => {
            const qForm = quoteInputs[req.id] || { price: '120', days: '4', notes: '' };
            return (
              <div key={req.id} className="p-4 border border-stone-200 rounded-xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-stone-400">{req.id} • {req.customerName}</span>
                    <h3 className="font-bold text-stone-900">{req.item}</h3>
                    <p className="text-xs text-stone-600 mt-1">{req.description}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {req.status}
                  </span>
                </div>

                {/* Submit Quote Form */}
                {req.status === 'Pending' && (
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Price ($)"
                        value={qForm.price}
                        onChange={(e) => handleQuoteChange(req.id, 'price', e.target.value)}
                        className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg"
                      />
                      <input
                        type="number"
                        placeholder="Days"
                        value={qForm.days}
                        onChange={(e) => handleQuoteChange(req.id, 'days', e.target.value)}
                        className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Workshop notes (optional)"
                      value={qForm.notes}
                      onChange={(e) => handleQuoteChange(req.id, 'notes', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg"
                    />
                    <button
                      onClick={() => submitQuote(req.id, Number(qForm.price), Number(qForm.days), qForm.notes)}
                      className="w-full py-1.5 bg-amber-800 text-white text-xs font-semibold rounded-lg hover:bg-amber-900"
                    >
                      Submit Quote to Customer
                    </button>
                  </div>
                )}

                {/* Hire Artisan & Complete Project */}
                {(req.status === 'Accepted' || req.status === 'InProgress') && (
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <input
                      type="text"
                      placeholder="Artisan name (e.g., Master Carpenter Hassan)"
                      value={artisanInputs[req.id] ?? req.artisanHired ?? ''}
                      onChange={(e) => setArtisanInputs((prev) => ({ ...prev, [req.id]: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg"
                    />
                    <div className="flex gap-2">
                      {req.status === 'Accepted' && (
                        <button
                          onClick={() =>
                            hireArtisanAndComplete(req.id, artisanInputs[req.id] || 'Senior Artisan', false)
                          }
                          className="flex-1 py-1.5 bg-blue-700 text-white text-xs font-semibold rounded-lg"
                        >
                          Hire Artisan
                        </button>
                      )}
                      <button
                        onClick={() =>
                          hireArtisanAndComplete(req.id, artisanInputs[req.id] || req.artisanHired || 'Senior Artisan', true)
                        }
                        className="flex-1 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                      >
                        Complete Project
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Review Return/Refund Requests (Activity 2) */}
      <section className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="font-bold text-stone-900 text-lg mb-4 flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-amber-800" /> Return & Refund Requests
        </h2>
        {returnRequests.length === 0 ? (
          <p className="text-sm text-stone-400">No return requests submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {returnRequests.map((ret) => (
              <div key={ret.id} className="p-3 border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-sm">{ret.id}</span> — Order <strong>{ret.orderId}</strong> ({ret.customerName})
                  <p className="text-xs text-stone-600">Reason: {ret.reason}</p>
                </div>
                {ret.status === 'Pending' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => processReturnRequest(ret.id, true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve & Refund
                    </button>
                    <button
                      onClick={() => processReturnRequest(ret.id, false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-stone-100">{ret.status}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};