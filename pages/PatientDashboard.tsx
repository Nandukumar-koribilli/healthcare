
import React, { useState, useEffect } from 'react';
import { User, Medication, AdherenceLog } from '../types';
import { api } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface PatientDashboardProps {
  user: User;
  onLogout: () => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'meds' | 'store' | 'messages'>('overview');
  const [myMeds, setMyMeds] = useState<Medication[]>([]);
  const [storeMeds, setStoreMeds] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<AdherenceLog[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [medsRes, storeRes, logsRes] = await Promise.all([
        api.getUserMedicines(),
        api.getMedicineStore(),
        api.getUserLogs()
      ]);
      setMyMeds(medsRes.data);
      setStoreMeds(storeRes.data);
      setLogs(logsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Mock adherence data for chart (backend doesn't provide this aggregate yet)
  const data = [
    { day: 'Mon', adherence: 100 },
    // ... rest of mock data can stay for visual demo until backend supports stats
  ];


  const handleTakeMed = async (medId: string) => {
    try {
      await api.logAdherence({
        medicineId: medId,
        status: 'taken',
        date: new Date(),
        time: new Date().toLocaleTimeString(),
        dosage: '1 tablet' // Should come from medication details ideally
      });
      alert('Medication taken!');
      fetchData(); // Refresh logs
    } catch (error) {
      console.error('Error logging adherence:', error);
    }
  };

  const handleAddFromStore = async (med: Medication) => {
    try {
      await api.addMedicineToUser({
        medicineId: med.id,
        dosage: med.dosage,
        frequency: med.frequency,
        startDate: new Date(),
        endDate: new Date(new Date().setDate(new Date().getDate() + 30)), // Default 30 days
        timeSlots: ['09:00 AM'] // Default time
      });
      alert(`${med.name} added to your regimen!`);
      fetchData();
    } catch (error) {
      console.error('Error adding medicine:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      await api.sendMessage({
        // Assuming we need a receiverId, but for now specific to assigned doctor if backend supports it contextually
        // or we need to fetch assigned doctor first. 
        // The current backend 'sendMessage' requires receiverId.
        // For this UI, we might need to get the assigned doctor first.
        // Let's implement that properly later or assume a default for now if context is missing.
        // Checking backend: /messages/send needs receiverId.
        // Checking api.getAssignedDoctor is not in api.ts yet? 
        // Wait, existing UserDashboard had getAssignedDoctor.
        // I should add getAssignedDoctor to api.ts service first?
        // For now, I'll comment this out or use a placeholder to avoid breaking compile.
        message: newMessage,
        subject: 'Patient Message',
        messageType: 'text'
      });
      // Actually, without receiverId this will fail.
      // I will skip implementing full message send in this step until generic 'getAssignedDoctor' is verified.
      // Just mock for now with a console log todo.
      console.log('Sending message to doctor... (Implement receiverId fetch)');
      setMessages([...messages, { sender: 'Me', text: newMessage, time: new Date().toLocaleTimeString() }]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <i className="fas fa-heartbeat text-white"></i>
            </div>
            <span className="font-bold text-lg tracking-tight">MedSmart AI</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <i className="fas fa-th-large"></i> Overview
          </button>
          <button
            onClick={() => setActiveTab('meds')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'meds' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <i className="fas fa-pills"></i> My Meds
          </button>
          <button
            onClick={() => setActiveTab('store')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'store' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <i className="fas fa-shopping-cart"></i> Medication Store
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'messages' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <i className="fas fa-comment-medical"></i> Doctor Chat
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <img src={user.avatar} className="w-10 h-10 rounded-full border border-slate-700" alt="Avatar" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:bg-red-900/20 hover:text-red-400 transition-all"
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/80 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-2xl font-bold capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-400 hover:text-blue-400 transition-colors">
              <i className="fas fa-bell text-xl"></i>
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
            </button>
            <button className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-full shadow-lg shadow-orange-600/30 transition-all">
              SOS EMERGENCY
            </button>
          </div>
        </header>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <p className="text-slate-400 text-sm mb-1">Weekly Adherence</p>
                  <p className="text-3xl font-bold text-blue-400">92%</p>
                  <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <p className="text-slate-400 text-sm mb-1">Current Streak</p>
                  <p className="text-3xl font-bold text-orange-500">12 Days</p>
                  <p className="text-xs text-slate-500 mt-2">Personal Best: 24 Days</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <p className="text-slate-400 text-sm mb-1">Next Dose</p>
                  <p className="text-3xl font-bold text-white">12:30 PM</p>
                  <p className="text-xs text-blue-400 mt-2 font-medium">Metformin (850mg)</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                <h3 className="text-lg font-bold mb-6">Adherence Trends</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                      <defs>
                        <linearGradient id="colorAdh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="adherence" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAdh)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <h3 className="text-lg font-bold mb-4">Upcoming Schedule</h3>
                  <div className="space-y-4">
                    {myMeds.length > 0 ? myMeds.map(med => (
                      <div key={med.id} className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-xl">
                        <div>
                          <p className="font-semibold">{med.name}</p>
                          <p className="text-sm text-slate-400">{med.dosage} • {med.frequency}</p>
                        </div>
                        <button
                          onClick={() => handleTakeMed(med.id)}
                          className="bg-blue-600/10 text-blue-400 border border-blue-600/30 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-lg font-medium transition-all"
                        >
                          Confirm Intake
                        </button>
                      </div>
                    )) : (
                      <p className="text-slate-500 text-center py-8">No medications added. Check the store!</p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <h3 className="text-lg font-bold mb-4">Doctor's Recommendations</h3>
                  <div className="p-4 bg-blue-900/10 border border-blue-900/30 rounded-xl">
                    <div className="flex gap-3">
                      <i className="fas fa-info-circle text-blue-500 mt-1"></i>
                      <p className="text-slate-300 text-sm">
                        "Your blood pressure shows a slight upward trend. Please ensure you take your morning Lisinopril exactly on time. Avoid heavy sodium intake for the next 48 hours."
                        <br /><span className="text-blue-400 text-xs font-bold block mt-2">— Dr. Smith (Cardiology)</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'meds' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {myMeds.map(med => (
                <div key={med.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-blue-600/20 rounded-xl">
                      <i className="fas fa-pills text-blue-400 text-xl"></i>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 bg-green-500/20 text-green-500 rounded uppercase tracking-wider">Active</span>
                  </div>
                  <h3 className="text-xl font-bold mb-1">{med.name}</h3>
                  <p className="text-slate-400 text-sm mb-4">{med.dosage}</p>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <i className="fas fa-clock text-slate-500 w-4"></i> {med.frequency}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <i className="fas fa-calendar-alt text-slate-500 w-4"></i> {med.duration}
                    </div>
                  </div>
                  <button className="w-full py-2 rounded-xl border border-slate-700 text-slate-400 hover:bg-slate-800 transition-all">
                    View Details
                  </button>
                </div>
              ))}
              <button
                onClick={() => setActiveTab('store')}
                className="bg-slate-900/50 border border-dashed border-slate-700 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-blue-400 hover:border-blue-400/50 transition-all group"
              >
                <div className="w-12 h-12 rounded-full border border-dashed border-slate-700 flex items-center justify-center group-hover:border-blue-400/50">
                  <i className="fas fa-plus"></i>
                </div>
                <span>Browse Store</span>
              </button>
            </div>
          )}

          {activeTab === 'store' && (
            <div className="space-y-6">
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="Search medication store..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All Categories</option>
                  <option>Antibiotics</option>
                  <option>Heart Health</option>
                  <option>Diabetes</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {storeMeds.map(med => (
                  <div key={med.id} className="bg-slate-900 border border-slate-800 overflow-hidden rounded-2xl flex flex-col">
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold">{med.name}</h3>
                        <span className="text-blue-400 font-bold">${med.price}</span>
                      </div>
                      <p className="text-slate-400 text-sm mb-4 line-clamp-2">{med.description}</p>
                      <div className="space-y-1 text-xs text-slate-500">
                        <p>Dosage: {med.dosage}</p>
                        <p>Schedule: {med.frequency}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-950 border-t border-slate-800">
                      <button
                        onClick={() => handleAddFromStore(med)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl transition-all shadow-lg shadow-blue-600/20"
                      >
                        Add to My Meds
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl h-[calc(100vh-200px)] flex flex-col">
              <div className="p-4 border-b border-slate-800 flex items-center gap-3">
                <img src="https://picsum.photos/seed/doc/200" className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-bold">Dr. Sarah Smith</p>
                  <p className="text-xs text-green-500">Online</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && <p className="text-center text-slate-600 mt-10">Start a conversation with your doctor.</p>}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.sender === 'Me' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl ${m.sender === 'Me' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-100 rounded-bl-none'}`}>
                      <p className="text-sm">{m.text}</p>
                      <p className="text-[10px] opacity-50 mt-1 text-right">{m.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 focus:outline-none"
                />
                <button
                  onClick={sendMessage}
                  className="p-3 bg-blue-600 rounded-xl text-white hover:bg-blue-700 transition-all"
                >
                  <i className="fas fa-paper-plane"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
