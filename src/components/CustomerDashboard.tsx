import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import type { Product } from '../types/index';
import {
  Search, ShoppingCart, Package, Wrench, Star, RotateCcw,
  CheckCircle2, XCircle, AlertTriangle, Plus, Trash2, Eye
} from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const {
    currentUser, products, cart, orders, repairRequests, returnRequests, feedbacks,
    addToCart, removeFromCart, placeOrder, requestReturn, requestRepair, answerQuote, submitFeedback
  } = useSystem();

  const [activeTab, setActiveTab] = useState<'shop' | 'orders' | 'repairs' | 'reviews'>('shop');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Checkout states (Activity 1)
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [simulateFail, setSimulateFail] = useState(false);
  const [paymentFeedback, setPaymentFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Return modal state (Activity 2)
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Repair form state (Activity 3)
  const [repairItem, setRepairItem] = useState('');
  const [repairDesc, setRepairDesc] = useState('');

  // Feedback form state
  const [fbOrderId, setFbOrderId] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  const myOrders = orders.filter((o) => o.customerId === currentUser?.id);
  const myRepairs = repairRequests.filter((r) => r.customerId === currentUser?.id);
  const myReturns = returnRequests.filter((r) => r.customerId === currentUser?.id);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'All' || p.category === category;
    return matchesSearch && matchesCat;
  });

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    const res = placeOrder(paymentMethod, simulateFail);
    setPaymentFeedback({ ok: res.success, msg: res.message });
    if (res.success) {
      setSimulateFail(false);
    }
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderId) return;
    const res = requestReturn(returnOrderId, returnReason);
    alert(res.message);
    setReturnOrderId(null);
    setReturnReason('');
  };

  const handleRepairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairItem.trim()) return;
    requestRepair(repairItem, repairDesc);
    setRepairItem('');
    setRepairDesc('');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbComment.trim()) return;
    submitFeedback(fbOrderId || 'General', fbRating, fbComment);
    setFbComment('');
    setFbOrderId('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-stone-200 pb-3">
        <button
          onClick={() => setActiveTab('shop')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'shop' ? 'bg-amber-800 text-white' : 'bg-white text-stone-700 hover:bg-stone-100'
          }`}
        >
          <ShoppingCart className="w-4 h-4" /> Catalog & Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'orders' ? 'bg-amber-800 text-white' : 'bg-white text-stone-700 hover:bg-stone-100'
          }`}
        >
          <Package className="w-4 h-4" /> My Orders & Returns ({myOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('repairs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'repairs' ? 'bg-amber-800 text-white' : 'bg-white text-stone-700 hover:bg-stone-100'
          }`}
        >
          <Wrench className="w-4 h-4" /> Repair & Upcycling Quotes ({myRepairs.length})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'reviews' ? 'bg-amber-800 text-white' : 'bg-white text-stone-700 hover:bg-stone-100'
          }`}
        >
          <Star className="w-4 h-4" /> Community Reviews
        </button>
      </div>

      {/* TAB 1: SHOP & CHECKOUT */}
      {activeTab === 'shop' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Search & Filter */}
            <div className="flex flex-wrap gap-3 bg-white p-3 rounded-xl border border-stone-200">
              <div className="flex-1 min-w-200px relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search upcycled furniture..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-1.5 text-sm border border-stone-200 rounded-lg bg-white"
              >
                <option value="All">All Categories</option>
                <option value="Chairs">Chairs</option>
                <option value="Tables">Tables</option>
                <option value="Storage">Storage</option>
                <option value="Lighting">Lighting</option>
              </select>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col">
                  <div className="relative h-44 bg-stone-200">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    {product.isUpcycled && (
                      <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        Upcycled
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-semibold text-stone-900">{product.name}</h3>
                        <span className="font-bold text-amber-900">${product.price}</span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1 line-clamp-2">{product.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                      <span className={`text-xs font-medium ${product.stock > 0 ? 'text-stone-500' : 'text-red-600'}`}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg border border-stone-200"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          disabled={product.stock === 0}
                          onClick={() => addToCart(product)}
                          className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 disabled:bg-stone-300 text-white text-xs font-medium rounded-lg transition"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Cart & Place Order (Activity 1) */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 h-fit sticky top-20">
            <h2 className="font-bold text-stone-900 text-lg mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-800" /> Order Summary
            </h2>

            {cart.length === 0 ? (
              <p className="text-sm text-stone-400 py-8 text-center">Your cart is empty. Select items to place an order.</p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between text-sm border-b border-stone-100 pb-2">
                    <div>
                      <p className="font-medium text-stone-800">{item.product.name}</p>
                      <p className="text-xs text-stone-500">
                        ${item.product.price} × {item.quantity}
                      </p>
                    </div>
                    <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="pt-2 flex justify-between font-bold text-stone-900">
                  <span>Total</span>
                  <span>${cartTotal}</span>
                </div>

                {/* Payment Method Validation & Simulation (Activity 1) */}
                <div className="pt-3 space-y-2 border-t border-stone-200">
                  <label className="block text-xs font-semibold text-stone-600">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  >
                    <option value="credit_card">Credit / Debit Card (Valid)</option>
                    <option value="wallet">Mobile Wallet (Valid)</option>
                    <option value="invalid">Expired Card (Test Invalid Method)</option>
                  </select>

                  <label className="flex items-center gap-2 text-xs text-stone-600 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateFail}
                      onChange={(e) => setSimulateFail(e.target.checked)}
                      className="rounded text-amber-800"
                    />
                    Simulate Payment Gateway Failure (Test Retry Flow)
                  </label>

                  <button
                    onClick={handleCheckout}
                    className="w-full py-2.5 bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold rounded-lg transition mt-2"
                  >
                    Place Order & Pay
                  </button>
                </div>
              </div>
            )}

            {paymentFeedback && (
              <div
                className={`mt-4 p-3 rounded-lg text-xs border ${
                  paymentFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <p className="font-semibold flex items-center gap-1.5">
                  {paymentFeedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  {paymentFeedback.msg}
                </p>
                {!paymentFeedback.ok && cart.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setSimulateFail(false);
                        setPaymentMethod('credit_card');
                        const retry = placeOrder('credit_card', false);
                        setPaymentFeedback({ ok: retry.success, msg: retry.message });
                      }}
                      className="px-2.5 py-1 bg-red-700 text-white rounded font-medium"
                    >
                      Retry Payment
                    </button>
                    <button
                      onClick={() => setPaymentFeedback(null)}
                      className="px-2.5 py-1 bg-white border border-red-300 text-red-700 rounded font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-56 object-cover" />
            <div className="p-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-stone-900">{selectedProduct.name}</h3>
                <span className="text-xl font-bold text-amber-800">${selectedProduct.price}</span>
              </div>
              <p className="text-xs text-stone-500 mb-3">Category: {selectedProduct.category} • Stock: {selectedProduct.stock}</p>
              <p className="text-sm text-stone-700 mb-6">{selectedProduct.description}</p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 text-sm border border-stone-300 rounded-lg"
                >
                  Close
                </button>
                <button
                  disabled={selectedProduct.stock === 0}
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="px-4 py-2 text-sm bg-amber-800 text-white rounded-lg"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS & RETURNS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <h2 className="font-bold text-stone-900 mb-4">Order History & Tracking</h2>
            {myOrders.length === 0 ? (
              <p className="text-sm text-stone-400">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {myOrders.map((order) => (
                  <div key={order.id} className="p-4 border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-900">{order.id}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-900">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Date: {order.date} • Address: {order.shippingAddress}
                      </p>
                      <p className="text-sm text-stone-700 mt-1">
                        Items: {order.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-stone-900">${order.total}</span>
                      {order.status === 'Delivered' && (
                        <button
                          onClick={() => setReturnOrderId(order.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-stone-300 hover:bg-stone-100 rounded-lg"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Request Return
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {returnOrderId && (
            <form onSubmit={handleReturnSubmit} className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-amber-950 text-sm">Request Return/Refund for {returnOrderId}</h3>
              <input
                type="text"
                required
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Reason for return (e.g., Dimensions did not fit room)"
                className="w-full px-3 py-2 text-sm bg-white border border-amber-300 rounded-lg"
              />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-1.5 bg-amber-800 text-white text-xs font-semibold rounded-lg">
                  Submit Return Request
                </button>
                <button type="button" onClick={() => setReturnOrderId(null)} className="px-4 py-1.5 bg-white text-xs rounded-lg border">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {myReturns.length > 0 && (
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <h3 className="font-bold text-stone-900 mb-3">My Return/Refund Requests</h3>
              <div className="space-y-2">
                {myReturns.map((r) => (
                  <div key={r.id} className="p-3 bg-stone-50 rounded-lg flex justify-between items-center text-sm">
                    <div>
                      <span className="font-semibold">{r.id}</span> (Order: {r.orderId}) — <span className="text-stone-600">{r.reason}</span>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${r.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REPAIR & UPCYCLING QUOTES (Activity 3) */}
      {activeTab === 'repairs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleRepairSubmit} className="bg-white rounded-xl border border-stone-200 p-5 space-y-4 h-fit">
            <h2 className="font-bold text-stone-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-800" /> Request Repair / Upcycling Quote
            </h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Furniture Item Name</label>
              <input
                type="text"
                required
                value={repairItem}
                onChange={(e) => setRepairItem(e.target.value)}
                placeholder="e.g., Vintage Oak Armchair"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Damage / Upcycling Details</label>
              <textarea
                required
                rows={3}
                value={repairDesc}
                onChange={(e) => setRepairDesc(e.target.value)}
                placeholder="Describe needed repairs, wood finish, or fabric..."
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <button type="submit" className="w-full py-2 bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold rounded-lg">
              Submit Quote Request
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {myRepairs.map((req) => (
              <div key={req.id} className="bg-white rounded-xl border border-stone-200 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-stone-400">{req.id}</span>
                    <h3 className="font-bold text-stone-900 text-lg">{req.item}</h3>
                    <p className="text-sm text-stone-600 mt-1">{req.description}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {req.status}
                  </span>
                </div>

                {req.quote && (
                  <div className="mt-4 p-4 bg-stone-50 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase text-stone-500">Workshop Quote</p>
                      <p className="text-base font-bold text-stone-900">
                        ${req.quote.price} • Estimated {req.quote.days} days
                      </p>
                      {req.quote.notes && <p className="text-xs text-stone-600 mt-0.5">{req.quote.notes}</p>}
                    </div>

                    {req.status === 'Quoted' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => answerQuote(req.id, true)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Accept & Pay
                        </button>
                        <button
                          onClick={() => answerQuote(req.id, false)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg"
                        >
                          <XCircle className="w-4 h-4" /> Decline
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {req.artisanHired && (
                  <p className="mt-3 text-xs text-emerald-800 font-medium">
                    Assigned Artisan: <strong>{req.artisanHired}</strong>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REVIEWS & FEEDBACK */}
      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleFeedbackSubmit} className="bg-white rounded-xl border border-stone-200 p-5 space-y-4 h-fit">
            <h2 className="font-bold text-stone-900">Provide Feedback</h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Order ID (Optional)</label>
              <select
                value={fbOrderId}
                onChange={(e) => setFbOrderId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              >
                <option value="">General Platform Experience</option>
                {myOrders.map((o) => (
                  <option key={o.id} value={o.id}>{o.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Rating (1–5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={fbRating}
                onChange={(e) => setFbRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Comment</label>
              <textarea
                required
                rows={3}
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <button type="submit" className="w-full py-2 bg-amber-800 text-white text-sm font-semibold rounded-lg">
              Submit Feedback
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {feedbacks
              .filter((f) => f.visible)
              .map((fb) => (
                <div key={fb.id} className="bg-white rounded-xl border border-stone-200 p-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-stone-900">{fb.customerName}</span>
                    <span className="text-amber-600 font-bold text-sm">{'★'.repeat(fb.rating)}</span>
                  </div>
                  <p className="text-sm text-stone-700 mt-2">{fb.comment}</p>
                  <span className="text-[11px] text-stone-400 mt-2 block">{fb.date}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};