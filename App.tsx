
import React, { useState, useEffect } from 'react';
import { Search, MapPin, Shield, Activity, Globe, Info, Zap, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import { analyzePhoneNumber, getRegionalSearch } from './services/geminiService';
import { PhoneReport } from './types';

const App: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<PhoneReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchContext, setSearchContext] = useState<{ text: string, sources: any[] } | null>(null);
  const [steps, setSteps] = useState<string[]>([]);

  const simulateProgress = async () => {
    const sequence = [
      "Inisialisasi handshake satelit...",
      "Menganalisis prefix internasional...",
      "Lookup database HLR (Home Location Register)...",
      "Triangulasi koordinat regional...",
      "Memeriksa status carrier...",
      "Finalisasi laporan intelijen..."
    ];
    
    setSteps([]);
    for (const step of sequence) {
      setSteps(prev => [...prev, step]);
      await new Promise(resolve => setTimeout(resolve, 600));
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;

    setLoading(true);
    setError(null);
    setReport(null);
    setSearchContext(null);

    try {
      // Parallelize UI simulation and real API call
      const [analysisResult] = await Promise.all([
        analyzePhoneNumber(phoneNumber),
        simulateProgress()
      ]);

      if (!analysisResult.isValid) {
        throw new Error("Nomor tidak valid atau tidak ditemukan dalam database.");
      }

      setReport(analysisResult);
      
      // Secondary fetch for regional context
      const context = await getRegionalSearch(analysisResult.region || analysisResult.country);
      setSearchContext(context);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan sistem.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-grid flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-6xl mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Globe className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight glow">GeoPulse <span className="text-blue-500">Intel</span></h1>
            <p className="text-slate-400 text-sm mono">SISTEM ANALISIS OSINT TERPADU v3.0.1</p>
          </div>
        </div>
        
        <div className="flex gap-4 mono text-xs">
          <div className="bg-slate-800/50 border border-slate-700 px-3 py-1.5 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
            SATELLITE ONLINE
          </div>
          <div className="bg-slate-800/50 border border-slate-700 px-3 py-1.5 rounded-full flex items-center gap-2">
            <Shield className="w-3 h-3 text-blue-400" />
            ENCRYPTED
          </div>
        </div>
      </header>

      {/* Search Section */}
      <section className="w-full max-w-2xl mb-12">
        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-2 flex items-center gap-2">
            <div className="pl-4">
              <Search className="w-5 h-5 text-slate-500" />
            </div>
            <input 
              type="text" 
              placeholder="Masukkan nomor HP (contoh: +62812...)" 
              className="bg-transparent border-none focus:ring-0 flex-1 py-4 text-lg mono placeholder:text-slate-600"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold px-8 py-3 rounded-xl transition-all flex items-center gap-2 active:scale-95"
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Lacak'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-center text-slate-500 text-xs mono">
          Peringatan: Gunakan alat ini secara bertanggung jawab untuk tujuan analisis data publik (OSINT).
        </p>
      </section>

      {/* Main Content Area */}
      <main className="w-full max-w-6xl">
        {loading && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 flex flex-col items-center justify-center min-h-[400px] overflow-hidden relative">
            <div className="scanner-line"></div>
            <div className="relative z-10 text-center">
              <div className="mb-8 flex justify-center">
                <div className="relative">
                  <Activity className="w-16 h-16 text-blue-500 animate-pulse" />
                  <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full animate-ping"></div>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-4">Sedang Menjalankan Scan...</h3>
              <div className="space-y-2 max-w-md">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-blue-400 text-sm mono animate-in fade-in slide-in-from-left-2 duration-300">
                    <ChevronRight className="w-4 h-4" />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex items-center gap-4 text-red-400 animate-in zoom-in-95">
            <AlertCircle className="w-8 h-8" />
            <div>
              <h4 className="font-bold">Error Terdeteksi</h4>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {report && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Left Column: Stats & Metadata */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-colors">
                <div className="flex items-center gap-2 mb-6 text-blue-400">
                  <Info className="w-5 h-5" />
                  <h3 className="font-bold uppercase tracking-wider text-sm mono">Identitas Jaringan</h3>
                </div>
                
                <div className="space-y-4">
                  <StatItem label="Nomor" value={report.phoneNumber} mono />
                  <StatItem label="Negara" value={report.country} />
                  <StatItem label="Wilayah" value={report.region} />
                  <StatItem label="Provider" value={report.carrier} />
                  <StatItem label="Tipe Jalur" value={report.technicalDetails.lineType} />
                  <StatItem label="Zona Waktu" value={report.timeZone} />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6 text-yellow-500">
                  <Shield className="w-5 h-5" />
                  <h3 className="font-bold uppercase tracking-wider text-sm mono">Analisis Risiko</h3>
                </div>
                
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-4xl font-bold text-white">{report.riskScore}%</span>
                  <span className="text-slate-400 text-sm mb-1 mono">THREAT LEVEL</span>
                </div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden mb-4">
                  <div 
                    className={`h-full transition-all duration-1000 ${report.riskScore > 70 ? 'bg-red-500' : report.riskScore > 30 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${report.riskScore}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed italic">
                  *Skor dihitung berdasarkan anomali prefix, riwayat carrier, dan kesesuaian wilayah.
                </p>
              </div>
            </div>

            {/* Middle & Right Column: Visualizer & Intelligence */}
            <div className="lg:col-span-2 space-y-6">
              {/* Map/Location Visualizer */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-[400px] relative">
                <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-xl flex items-center gap-4">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold mono">ESTIMASI TITIK PUSAT</h4>
                    <p className="text-xs text-slate-400 mono">{report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</p>
                  </div>
                </div>

                {/* Simulated Map UI */}
                <div className="w-full h-full bg-slate-800 flex items-center justify-center relative group">
                  <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center grayscale"></div>
                  <div className="relative z-0">
                     <div className="w-32 h-32 border-2 border-blue-500 rounded-full animate-ping opacity-20"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 bg-blue-500 rounded-full shadow-[0_0_20px_#3b82f6] border-2 border-white"></div>
                     </div>
                  </div>
                  
                  {/* Grid overlay */}
                  <div className="absolute inset-0 pointer-events-none opacity-10">
                    <div className="w-full h-full bg-grid"></div>
                  </div>
                </div>

                <div className="absolute bottom-4 right-4 z-10 flex gap-2">
                   <button className="bg-blue-600/80 hover:bg-blue-600 backdrop-blur px-4 py-2 rounded-lg text-xs font-bold transition-all border border-blue-400/30">
                     VIEW SATELLITE
                   </button>
                   <button className="bg-slate-800/80 hover:bg-slate-800 backdrop-blur px-4 py-2 rounded-lg text-xs font-bold transition-all border border-slate-700">
                     MAP DATA
                   </button>
                </div>
              </div>

              {/* Intelligence Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full">
                  <div className="flex items-center gap-2 mb-4 text-purple-400">
                    <Zap className="w-5 h-5" />
                    <h3 className="font-bold uppercase tracking-wider text-sm mono">Analisis Lokal</h3>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <p className="text-slate-300 leading-relaxed text-sm">
                      {report.localInsights}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full">
                  <div className="flex items-center gap-2 mb-4 text-emerald-400">
                    <Activity className="w-5 h-5" />
                    <h3 className="font-bold uppercase tracking-wider text-sm mono">Konteks Wilayah</h3>
                  </div>
                  {searchContext ? (
                    <div className="space-y-4">
                      <p className="text-slate-300 text-sm leading-relaxed line-clamp-4">
                        {searchContext.text}
                      </p>
                      {searchContext.sources.length > 0 && (
                        <div className="pt-2 border-t border-slate-800">
                          <p className="text-[10px] text-slate-500 uppercase mb-2 mono">Referensi Grounding:</p>
                          <div className="flex flex-wrap gap-2">
                            {searchContext.sources.slice(0, 2).map((source: any, idx: number) => (
                              <a 
                                key={idx}
                                href={source.web?.uri || source.maps?.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-1 rounded transition-colors text-blue-400 flex items-center gap-1"
                              >
                                {source.web?.title || "Informasi Wilayah"}
                                <ChevronRight className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-24">
                      <div className="w-6 h-6 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {!report && !loading && !error && (
          <div className="text-center py-20 opacity-50">
            <div className="mb-6 flex justify-center">
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-full">
                <Search className="w-12 h-12 text-slate-700" />
              </div>
            </div>
            <h2 className="text-xl font-bold mb-2">Belum Ada Target Aktif</h2>
            <p className="text-slate-500 max-w-sm mx-auto">
              Masukkan nomor telepon internasional di kolom pencarian untuk memulai analisis metadata geospasial.
            </p>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="mt-20 w-full max-w-6xl border-t border-slate-800/50 pt-8 pb-12 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-sm mono">
        <div>&copy; 2024 GEOPULSE INTELLIGENCE SYSTEMS. ALL RIGHTS RESERVED.</div>
        <div className="flex gap-8">
          <button className="hover:text-blue-400 transition-colors">PRIVACY POLICY</button>
          <button className="hover:text-blue-400 transition-colors">API ACCESS</button>
          <button className="hover:text-blue-400 transition-colors">OSINT GUIDELINES</button>
        </div>
      </footer>
    </div>
  );
};

const StatItem: React.FC<{ label: string, value: string, mono?: boolean }> = ({ label, value, mono }) => (
  <div className="flex justify-between items-center gap-4">
    <span className="text-slate-500 text-xs uppercase tracking-wider mono">{label}</span>
    <span className={`text-sm text-slate-200 ${mono ? 'mono' : ''} font-medium text-right`}>{value}</span>
  </div>
);

export default App;
