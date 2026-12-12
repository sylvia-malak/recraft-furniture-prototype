import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Sparkles, X, Send, Calculator, ArrowRight } from 'lucide-react';

export const AIAssistant: React.FC = () => {
  const { currentUser, products, orders, repairRequests, requestRepair } = useSystem();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ sender: 'ai' | 'user'; text: string; actionItem?: { item: string; desc: string } }[]>([
    {
      sender: 'ai',
      text: 'Hi! I am ReCraft AI Assistant. Ask me for furniture recommendations, repair cost estimates (e.g., "Estimate repair for scratched wooden table"), or order summaries!',
    },
  ]);

  const generateAIResponse = (query: string) => {
    const q = query.toLowerCase();

    // 1. Repair Cost & Time Estimator
    if (q.includes('repair') || q.includes('fix') || q.includes('estimate') || q.includes('broken') || q.includes('scratch') || q.includes('chair') || q.includes('table') || q.includes('sofa')) {
      const isMajor = q.includes('broken') || q.includes('leg') || q.includes('upholstery') || q.includes('reupholster') || q.includes('full');
      const estPrice = isMajor ? 140 : 65;
      const estDays = isMajor ? 5 : 2;
      const itemGuess = q.includes('table') ? 'Wooden Table' : q.includes('sofa') ? 'Sofa / Couch' : q.includes('chair') ? 'Vintage Chair' : 'Furniture Piece';

      return {
        text: `AI Repair Estimate for "${itemGuess}":\n• Estimated Cost: $${estPrice - 15} – $${estPrice + 20}\n• Estimated Turnaround: ${estDays}–${estDays + 1} business days\n• Recommended Service: ${isMajor ? 'Structural reinforcement & full refinishing' : 'Surface sanding, polish & minor touch-up'}.`,
        actionItem: currentUser?.role === 'Customer' ? { item: itemGuess, desc: `AI Assisted Request: ${query}` } : undefined,
      };
    }

    // 2. Product Recommendations from live catalog
    if (q.includes('recommend') || q.includes('buy') || q.includes('cheap') || q.includes('upcycled') || q.includes('catalog') || q.includes('price')) {
      const upcycled = products.filter((p) => p.isUpcycled && p.stock > 0);
      if (upcycled.length === 0) {
        return { text: 'Currently all upcycled items are out of stock, check back soon!' };
      }
      const list = upcycled.map((p) => `• ${p.name} ($${p.price} - ${p.stock} left)`).join('\n');
      return {
        text: `Here are our top available Upcycled pieces right now:\n${list}`,
      };
    }

    // 3. System / Role Insights
    if (q.includes('status') || q.includes('summary') || q.includes('report') || q.includes('order')) {
      return {
        text: `Live Platform Snapshot:\n• Available Products: ${products.length}\n• Active Orders: ${orders.length}\n• Repair Requests: ${repairRequests.length}`,
      };
    }

    return {
      text: 'I can help you with:\n1. Estimating repair costs (try: "Estimate repair for a broken wooden chair")\n2. Recommending upcycled furniture (try: "Recommend upcycled items")\n3. Checking live platform status.',
    };
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    const aiReply = generateAIResponse(userMsg);

    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userMsg },
      { sender: 'ai', text: aiReply.text, actionItem: aiReply.actionItem },
    ]);
    setInput('');
  };

  const handleQuickCreateRepair = (item: string, desc: string) => {
    requestRepair(item, desc);
    setMessages((prev) => [
      ...prev,
      { sender: 'ai', text: `Done! I've submitted a formal Repair Quote Request for "${item}" to the Workshop.` },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col">
          <div className="bg-amber-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <div>
                <h3 className="text-sm font-semibold">ReCraft AI Helper</h3>
                <p className="text-[11px] text-amber-200">Smart Estimator & Catalog Guide</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-amber-200 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3 h-72 overflow-y-auto space-y-3 bg-stone-50 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`px-3 py-2 rounded-xl max-w-[85%] whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-amber-800 text-white rounded-br-none'
                      : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.actionItem && (
                  <button
                    onClick={() => handleQuickCreateRepair(m.actionItem!.item, m.actionItem!.desc)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 font-medium px-2.5 py-1 rounded-lg transition"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Submit as Official Repair Request
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-2 bg-white border-t border-stone-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI or estimate repair..."
              className="flex-1 text-sm px-3 py-1.5 bg-stone-100 rounded-lg outline-none focus:ring-2 focus:ring-amber-600"
            />
            <button
              type="submit"
              className="p-2 bg-amber-800 hover:bg-amber-900 text-white rounded-lg transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-amber-900 hover:bg-amber-800 text-white px-4 py-3 rounded-full shadow-lg transition transform hover:scale-105"
        >
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span className="text-sm font-medium">AI Assistant</span>
        </button>
      )}
    </div>
  );
};