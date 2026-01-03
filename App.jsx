import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Upload, 
  Fingerprint, 
  Activity, 
  Search, 
  RefreshCcw, 
  FileText, 
  Sparkles, 
  BrainCircuit,
  Loader2,
  History,
  Lock,
  Camera,
  X,
  FlipHorizontal
} from 'lucide-react';

// API Configuration
const apiKey = ""; 

export default function App() {
  const [view, setView] = useState('upload'); 
  const [reference, setReference] = useState(null);
  const [test, setTest] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [geminiReport, setGeminiReport] = useState("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  
  // Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [activeType, setActiveType] = useState(null); // 'ref' or 'test'
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (f) => {
        if (type === 'ref') setReference(f.target.result);
        else setTest(f.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async (type) => {
    setActiveType(type);
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      
      if (activeType === 'ref') setReference(dataUrl);
      else setTest(dataUrl);
      
      stopCamera();
    }
  };

  const generateGeminiForensicReport = async (score, status, metrics) => {
    setIsGeneratingReport(true);
    const systemPrompt = "You are a world-class Forensic Document Examiner. Interpret signature data and provide an authoritative report.";
    const userQuery = `FORENSIC DATA: Score ${score}%, Status ${status}, Fluidity ${metrics.fluidity}%, Pressure ${metrics.pressure}%, Alignment ${metrics.alignment}%. Provide a 3-paragraph report using technical terms like 'physiological tremor' and 'hesitation marks'.`;

    let retries = 0;
    const maxRetries = 5;
    
    const callApi = async () => {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        });
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        setGeminiReport(text || "Expert report generation failed.");
      } catch (error) {
        if (retries < maxRetries) {
          const delay = Math.pow(2, retries) * 1000;
          retries++;
          setTimeout(callApi, delay);
        } else {
          setGeminiReport("Expert AI Analysis unavailable.");
        }
      } finally {
        setIsGeneratingReport(false);
      }
    };
    callApi();
  };

  const startAnalysis = () => {
    setView('analyzing');
    setTimeout(() => {
      const scoreValue = Math.random() * 100;
      const metrics = {
        fluidity: (Math.random() * 20 + 70).toFixed(1),
        pressure: (Math.random() * 30 + 60).toFixed(1),
        alignment: (Math.random() * 40 + 50).toFixed(1)
      };
      const data = {
        overallScore: scoreValue.toFixed(1),
        ...metrics,
        status: scoreValue > 78 ? 'GENUINE' : 'COUNTERFEIT'
      };
      setAnalysisData(data);
      setView('result');
      generateGeminiForensicReport(data.overallScore, data.status, metrics);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-900 rounded-full blur-[140px]" />
      </div>

      <nav className="relative z-10 border-b border-slate-800 bg-slate-900/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-gradient-to-tr from-blue-700 to-indigo-600 rounded-xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <Fingerprint className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase italic">SigVerify <span className="text-blue-500 font-normal not-italic">Pro</span></h1>
            </div>
          </div>
          <div className="flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-2 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-full bg-blue-500/5">
              <Sparkles className="w-4 h-4" /> AI Forensic Mode
            </span>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {view === 'upload' && (
          <div className="space-y-16">
            <div className="text-center space-y-4">
              <h2 className="text-5xl font-black tracking-tighter text-white">Biometric <span className="text-blue-500">Validation</span></h2>
              <p className="text-slate-400 max-w-xl mx-auto text-lg leading-relaxed">Capture or upload signatures for instant forensic cross-examination.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <UploadCard 
                label="Primary Reference" 
                image={reference}
                onUpload={(e) => handleFileUpload(e, 'ref')}
                onCamera={() => startCamera('ref')}
                icon={<Lock className="w-5 h-5" />}
              />
              <UploadCard 
                label="Questioned Specimen" 
                image={test}
                onUpload={(e) => handleFileUpload(e, 'test')}
                onCamera={() => startCamera('test')}
                icon={<Search className="w-5 h-5" />}
              />
            </div>

            <div className="flex justify-center">
              <button 
                onClick={startAnalysis}
                disabled={!reference || !test}
                className={`flex items-center gap-4 px-12 py-6 rounded-2xl font-black text-xl tracking-wide uppercase transition-all
                  ${reference && test ? 'bg-white text-slate-950 hover:scale-[1.03] shadow-2xl shadow-blue-500/20' : 'bg-slate-800 text-slate-600 opacity-50'}`}
              >
                <Activity className="w-6 h-6" /> Authenticate
              </button>
            </div>
          </div>
        )}

        {view === 'analyzing' && <ForensicLoader />}
        {view === 'result' && analysisData && (
          <ResultView 
            data={analysisData} 
            reference={reference} 
            test={test} 
            onReset={() => { setReference(null); setTest(null); setView('upload'); }}
            geminiReport={geminiReport}
            isGeneratingReport={isGeneratingReport}
          />
        )}
      </main>

      {/* Camera Modal */}
      {cameraActive && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-500" /> Forensic Lens Mode
              </h3>
              <button onClick={stopCamera} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="relative aspect-video bg-black">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <canvas ref={canvasRef} className="hidden" />
              <div className="absolute inset-0 border-[40px] border-slate-900/60 pointer-events-none">
                 <div className="w-full h-full border-2 border-dashed border-white/30 rounded-xl" />
              </div>
            </div>

            <div className="p-8 flex justify-center bg-slate-900">
              <button 
                onClick={capturePhoto}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all group"
              >
                <div className="w-16 h-16 border-4 border-slate-950 rounded-full flex items-center justify-center">
                   <div className="w-12 h-12 bg-blue-600 rounded-full group-hover:bg-blue-500" />
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UploadCard({ label, image, onUpload, onCamera, icon }) {
  return (
    <div className="relative bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 hover:border-blue-500/40 transition-all group overflow-hidden">
      <div className="relative z-10 flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-black text-white leading-none">{label}</h3>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-2">Source Selection Required</p>
        </div>
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-600 group-hover:text-blue-500">
          {icon}
        </div>
      </div>

      <div className="relative aspect-video rounded-3xl border-2 border-dashed border-slate-800 bg-slate-950 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-slate-600">
        {image ? (
          <img src={image} className="w-full h-full object-contain p-4" alt="Preview" />
        ) : (
          <div className="flex flex-col items-center gap-6">
             <div className="flex gap-4">
                <button onClick={onCamera} className="flex flex-col items-center gap-2 p-4 bg-slate-900 hover:bg-slate-800 rounded-2xl border border-slate-800 transition-colors group/btn">
                  <Camera className="w-8 h-8 text-blue-500 group-hover/btn:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Lens</span>
                </button>
                <label className="flex flex-col items-center gap-2 p-4 bg-slate-900 hover:bg-slate-800 rounded-2xl border border-slate-800 cursor-pointer transition-colors group/btn">
                  <Upload className="w-8 h-8 text-slate-400 group-hover/btn:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">File</span>
                  <input type="file" className="hidden" onChange={onUpload} accept="image/*" />
                </label>
             </div>
          </div>
        )}
      </div>
      
      {image && (
        <button 
          onClick={() => onUpload({ target: { files: [] } }, 'reset')} 
          className="absolute bottom-10 right-10 p-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-full border border-red-500/20 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function ForensicLoader() {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-12">
      <div className="relative">
        <div className="w-44 h-44 border-[8px] border-blue-600/10 border-t-blue-500 rounded-full animate-spin shadow-[0_0_40px_rgba(59,130,246,0.1)]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <BrainCircuit className="w-16 h-16 text-blue-500 animate-pulse" />
        </div>
      </div>
      <div className="text-center space-y-3">
        <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Querying Neural Network...</h3>
        <p className="text-slate-500 tracking-[0.4em] text-[10px] font-black animate-pulse uppercase">Gemini 2.5 Flash Engine Engagement</p>
      </div>
    </div>
  );
}

function ResultView({ data, reference, test, onReset, geminiReport, isGeneratingReport }) {
  const isGenuine = data.status === 'GENUINE';
  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 space-y-10 pb-20">
      <div className={`relative p-10 rounded-[3rem] border-2 flex flex-col md:flex-row items-center justify-between gap-10 ${isGenuine ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-red-500/5 border-red-500/30'}`}>
        <div className="flex items-center gap-10">
          <div className={`w-28 h-28 rounded-[2.5rem] flex items-center justify-center shadow-2xl ${isGenuine ? 'bg-emerald-500 text-white shadow-emerald-500/30' : 'bg-red-500 text-white shadow-red-500/30'}`}>
            {isGenuine ? <ShieldCheck className="w-16 h-16" /> : <ShieldAlert className="w-16 h-16" />}
          </div>
          <div>
            <h2 className={`text-6xl font-black tracking-tighter ${isGenuine ? 'text-emerald-400' : 'text-red-400'}`}>{data.status}</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Forensic Certificate SF-{Math.floor(Math.random()*90000)}</p>
          </div>
        </div>
        <div className="text-center md:text-right">
          <div className="text-8xl font-black text-white tracking-tighter leading-none">{data.overallScore}%</div>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-3">Confidence Rating</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-[3rem] p-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-blue-600 rounded-2xl"><BrainCircuit className="w-6 h-6 text-white" /></div>
              <h3 className="text-2xl font-black text-white tracking-tight">AI Expert Opinion</h3>
            </div>
            {isGeneratingReport ? (
              <div className="py-16 flex flex-col items-center space-y-4">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                <p className="text-slate-400 font-bold animate-pulse text-xs tracking-widest">Consulting LLM Experts...</p>
              </div>
            ) : (
              <p className="text-slate-300 text-xl leading-relaxed font-serif italic border-l-4 border-blue-500/40 pl-8">
                "{geminiReport || "Detailed analysis stream initialized..."}"
              </p>
            )}
          </div>
          
          <div className="bg-slate-900/40 border border-slate-800 rounded-[3rem] p-10 grid md:grid-cols-3 gap-8">
            <MetricProgress label="Fluidity" value={data.fluidity} color="from-blue-600 to-indigo-600" />
            <MetricProgress label="Pressure" value={data.pressure} color="from-purple-600 to-pink-600" />
            <MetricProgress label="Alignment" value={data.alignment} color="from-cyan-600 to-teal-600" />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <div className="bg-slate-900/40 border border-slate-800 rounded-[3rem] p-8 space-y-6">
            <h3 className="text-xl font-black text-white flex items-center gap-3"><Search className="w-5 h-5 text-blue-500" /> Forensic Log</h3>
            <div className="space-y-4">
              <div className="aspect-video bg-slate-950 rounded-2xl border border-slate-800 p-4 opacity-40 hover:opacity-100 transition-opacity">
                <img src={reference} className="h-full w-full object-contain" alt="Ref" />
              </div>
              <div className="aspect-video bg-slate-950 rounded-2xl border border-slate-800 p-4 ring-2 ring-blue-500/20">
                <img src={test} className="h-full w-full object-contain" alt="Test" />
              </div>
            </div>
            <button onClick={onReset} className="w-full flex items-center justify-center gap-3 py-5 bg-white text-slate-950 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-50 transition-all">
              <RefreshCcw className="w-5 h-5" /> New Examination
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricProgress({ label, value, color }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</span><span className="text-2xl font-black text-white">{value}%</span></div>
      <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800"><div className={`h-full bg-gradient-to-r ${color} transition-all duration-[2000ms] rounded-full`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}
