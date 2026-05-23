'use client';

import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [channelId, setChannelId] = useState('');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetch('/api/discord/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        if (data.text_channels && data.text_channels.length > 0) {
          setChannelId(data.text_channels[0].id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message || !channelId) return;

    setSending(true);
    setStatusMsg('');

    try {
      const res = await fetch('/api/discord/announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId, message })
      });
      
      if (res.ok) {
        setStatusMsg('✅ تم إرسال الإعلان بنجاح!');
        setMessage('');
      } else {
        setStatusMsg('❌ حدث خطأ أثناء الإرسال');
      }
    } catch (err) {
      setStatusMsg('❌ حدث خطأ في الاتصال');
    }
    setSending(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white p-4 md:p-8 font-sans selection:bg-blue-500/30" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-8 mt-4">
        
        {/* Header */}
        <header className="flex items-center gap-6 bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md shadow-2xl">
          {stats?.icon ? (
            <img src={stats.icon} alt="Server Icon" className="w-20 h-20 md:w-24 md:h-24 rounded-2xl shadow-lg ring-4 ring-blue-500/20" />
          ) : (
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg" />
          )}
          <div className="mr-2">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              {stats?.name || 'Discord Server'}
            </h1>
            <p className="text-gray-400 mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              متصل الآن: {stats?.approximate_presence_count || 0}
            </p>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1 shadow-xl text-center md:text-right">
            <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold">إجمالي الأعضاء</h3>
            <p className="text-5xl font-black mt-2 text-blue-400">{stats?.approximate_member_count || 0}</p>
          </div>
          
          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1 shadow-xl text-center md:text-right">
            <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold">إجمالي الرومات</h3>
            <p className="text-5xl font-black mt-2 text-purple-400">{stats?.channel_count || 0}</p>
          </div>
          
          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1 shadow-xl text-center md:text-right">
            <h3 className="text-gray-400 text-sm uppercase tracking-wider font-semibold">إجمالي الرتب</h3>
            <p className="text-5xl font-black mt-2 text-pink-400">{stats?.role_count || 0}</p>
          </div>
        </div>

        {/* Announcement Form */}
        <div className="bg-white/5 p-6 md:p-8 rounded-3xl border border-white/10 backdrop-blur-md shadow-2xl">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <span>📢</span> إرسال إعلان للسيرفر
          </h2>
          
          <form onSubmit={handleSend} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">اختر الروم (Channel)</label>
              <select 
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                className="w-full bg-[#1A1F2C] border border-white/10 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
              >
                {stats?.text_channels?.map((c: any) => (
                  <option key={c.id} value={c.id}>#{c.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">نص الإعلان (Message)</label>
              <textarea 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full bg-[#1A1F2C] border border-white/10 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none placeholder-gray-600"
                placeholder="اكتب رسالتك هنا... (يدعم تنسيق الديسكورد)"
                required
              />
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-4">
              <button 
                type="submit" 
                disabled={sending}
                className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-blue-500/25 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                {sending ? 'جاري الإرسال...' : 'إرسال الإعلان 🚀'}
              </button>
              
              {statusMsg && (
                <span className={`font-medium w-full text-center md:text-right ${statusMsg.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>
                  {statusMsg}
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
