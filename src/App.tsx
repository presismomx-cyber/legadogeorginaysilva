import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { 
  BookOpen, 
  Cpu, 
  Zap, 
  Network, 
  Orbit, 
  ChevronRight, 
  Globe,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  Activity,
  BarChart3,
  Download,
  Loader2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip,
  AreaChart,
  Area
} from 'recharts';

// --- Types & Constants ---

type Language = 'es' | 'zh';

interface Content {
  title: string;
  subtitle: string;
  abstract: string;
  section1: string;
  section2: string;
}

interface Chapter {
  id: string;
  icon: React.ElementType;
  color: string;
  image: string;
  data: any[];
  es: Content;
  zh: Content;
}

const chapters: Chapter[] = [
  {
    id: 'quantum',
    icon: Cpu,
    color: '#3b82f6',
    image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=1200',
    data: [
      { name: '2022', qubits: 127, fidelity: 0.98 },
      { name: '2023', qubits: 433, fidelity: 0.99 },
      { name: '2024', qubits: 1121, fidelity: 0.995 },
      { name: '2025', qubits: 2100, fidelity: 0.999 },
    ],
    es: {
      title: 'Computación Cuántica',
      subtitle: 'Supremacía N-Coded',
      abstract: 'Investigación sobre aislantes topológicos superconductores y mitigación de decoherencia.',
      section1: 'Escalamiento de Qubits',
      section2: 'Fidelidad de Puertas'
    },
    zh: {
      title: '量子计算',
      subtitle: 'N-编码霸权',
      abstract: '超导拓扑绝缘体和退相干缓解的研究。',
      section1: '量子比特扩展',
      section2: '门保真度'
    }
  },
  {
    id: 'fusion',
    icon: Zap,
    color: '#f59e0b',
    image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=1200',
    data: [
      { name: 'Start', temp: 50, pressure: 0.2 },
      { name: 'Ignition', temp: 150, pressure: 0.8 },
      { name: 'Stable', temp: 180, pressure: 1.2 },
      { name: 'Target', temp: 210, pressure: 2.0 },
    ],
    es: {
      title: 'Energía de Fusión',
      subtitle: 'El Horizonte Tokamak',
      abstract: 'Confinamiento magnético avanzado utilizando imanes superconductores de alta temperatura (HTS).',
      section1: 'Dinámica del Plasma',
      section2: 'Factor de Ganancia Q'
    },
    zh: {
      title: '聚变能源',
      subtitle: '托卡马克地平线',
      abstract: '利用高温超导（HTS）磁体的高级磁约束。',
      section1: '等离子体动力学',
      section2: 'Q 增益因子'
    }
  },
  {
    id: 'neural',
    icon: Network,
    color: '#8b5cf6',
    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=1200',
    data: [
      { name: 'v1', latency: 150, bandwidth: 2 },
      { name: 'v2', latency: 80, bandwidth: 10 },
      { name: 'v3', latency: 25, bandwidth: 40 },
      { name: 'v4', latency: 2, bandwidth: 120 },
    ],
    es: {
      title: 'Sintéticos Neurales',
      subtitle: 'Puentes Sinápticos',
      abstract: 'Integración cortical directa a través de redes de electrodos de alta densidad.',
      section1: 'Ancho de Banda Neural',
      section2: 'Reducción de Latencia'
    },
    zh: {
      title: '神经合成',
      subtitle: '突触桥接',
      abstract: '通过高密度电极阵列进行直接皮层整合。',
      section1: '神经网络带宽',
      section2: '延迟降低'
    }
  }
];

// --- Main Component ---

export default function App() {
  const [activeChapter, setActiveChapter] = useState<Chapter>(chapters[0]);
  const [lang, setLang] = useState<Language>('es');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<any>(null);
  const atlasRef = useRef<HTMLDivElement>(null);

  const t = (key: keyof Content) => activeChapter[lang][key];

  // Reset selected point when switching chapters
  const handleChapterChange = (chapter: Chapter) => {
    setActiveChapter(chapter);
    setSelectedPoint(null);
  };

  const mainDataKey = activeChapter.id === 'quantum' ? 'qubits' : activeChapter.id === 'fusion' ? 'temp' : 'bandwidth';
  const secondaryDataKey = activeChapter.id === 'quantum' ? 'fidelity' : activeChapter.id === 'fusion' ? 'pressure' : 'latency';

  const downloadPDF = async () => {
    if (!atlasRef.current) return;
    setIsExporting(true);

    try {
      // Small delay to ensure any layout changes settle
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const canvas = await html2canvas(atlasRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#f8fafc', // match slate-50
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pdfWidth - 20; // 10mm margin on each side
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      pdf.setProperties({
        title: `Aethelgard Atlas - ${activeChapter[lang].title}`,
        author: 'Juan Manuel Silva Rodriguez',
        subject: 'Emerging Technologies'
      });

      // Add a header to PDF
      pdf.setFontSize(8);
      pdf.setTextColor(150);
      pdf.text('AETHELGARD ATLAS (BETA) // DOCUMENT DATA RECOVERY // SCIENTIFIC ARCHIVE', 10, 10);
      
      pdf.addImage(imgData, 'PNG', 10, 15, imgWidth, imgHeight);
      
      // Footer
      pdf.text(`Chapter: ${activeChapter[lang].title} // Page: 112-B`, 10, pdfHeight - 5);
      pdf.text(`Digitized: ${new Date().toLocaleDateString()}`, pdfWidth - 40, pdfHeight - 5);

      pdf.save(`Aethelgard_Atlas_${activeChapter.id}.pdf`);
    } catch (error) {
      console.error('PDF Export Error:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col font-sans" id="atlas-content" ref={atlasRef}>
      
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-2 border-slate-900 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-8 h-8" />
            <h1 className="text-4xl font-serif font-bold tracking-tight uppercase">Aethelgard Atlas</h1>
          </div>
          <p className="text-subtle">
            PROYECTO: TECNOLOGÍAS CRÍTICAS 2024-2035 // VOL. 01
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-3 self-end md:self-auto">
          <div className="flex items-center gap-4 bg-slate-100 rounded p-1 border border-slate-200">
            <div className="flex gap-1">
              <button 
                onClick={() => setLang('es')}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${lang === 'es' ? 'bg-white shadow-sm' : 'opacity-40'}`}
              >
                ESPAÑOL
              </button>
              <button 
                onClick={() => setLang('zh')}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${lang === 'zh' ? 'bg-white shadow-sm' : 'opacity-40'}`}
              >
                CHINESE
              </button>
            </div>
            
            <div className="w-[1px] h-4 bg-slate-300 mx-1" />

            <button
              onClick={downloadPDF}
              disabled={isExporting}
              className={`flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase tracking-tight transition-all rounded hover:bg-slate-200 ${isExporting ? 'opacity-50 cursor-wait' : ''}`}
            >
              {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
              {lang === 'es' ? 'PDF' : 'PDF'}
            </button>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
              {lang === 'es' ? 'Fascículo Digital' : '数字分册'}
            </p>
            <p className="text-xl font-serif italic text-slate-600">
              {t('subtitle')}
            </p>
          </div>
        </div>
      </header>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 md:grid-rows-6 gap-4 flex-grow auto-rows-min md:auto-rows-fr">
        
        {/* Navigation Sidebar (Chapter Selector) */}
        <div className="col-span-full md:col-span-3 row-span-full flex flex-col gap-3">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              onClick={() => handleChapterChange(chapter)}
              className={`p-4 bento-card flex items-center gap-4 text-left group border-l-4 transition-all ${
                activeChapter.id === chapter.id 
                  ? 'border-l-slate-900 bg-slate-50' 
                  : 'border-l-transparent hover:border-l-slate-300'
              }`}
            >
              <chapter.icon 
                className={`w-6 h-6 transition-colors ${
                  activeChapter.id === chapter.id ? 'text-slate-900' : 'text-slate-300 group-hover:text-slate-500'
                }`} 
              />
              <div>
                <div className="text-xs font-bold uppercase tracking-widest">{chapter[lang].title}</div>
                <div className="text-[10px] text-slate-400 line-clamp-1">{chapter[lang].subtitle}</div>
              </div>
            </button>
          ))}

          {/* Authorship Info Block */}
          <div className="mt-auto p-4 bento-card bg-slate-900 text-orange-500 flex flex-col gap-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] font-bold text-orange-500/60 mb-2">AUTORÍA / AUTHORSHIP</p>
              <h3 className="font-serif text-lg leading-tight text-orange-500 font-bold">JUAN MANUEL SILVA RODRIGUEZ</h3>
              <p className="text-[10px] font-mono text-orange-400/80">ING. SENIOR / DR. EN TECNOLOGÍAS</p>
            </div>
            
            <div className="space-y-2 border-t border-orange-900/30 pt-4">
              <div className="flex items-start gap-2 text-[10px]">
                <MapPin className="w-3 h-3 text-orange-400 shrink-0" />
                <span className="text-orange-100/90">DR. MARQUEZ 76 ESQ VERTIZ DEP 401B</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <Mail className="w-3 h-3 text-orange-400 shrink-0" />
                <span className="break-all text-orange-100/90">NUEVASTECNOLOGIAS@GMX.COM</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <Phone className="w-3 h-3 text-orange-400 shrink-0" />
                <span className="text-orange-100/90">5641293702</span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Content: Video/Render/Image */}
        <div className="col-span-full md:col-span-6 row-span-4 bento-card p-6 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold uppercase tracking-wider flex items-center gap-3">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
              {t('title')}
            </h2>
            <span className="px-2 py-1 bg-slate-100 text-[10px] font-mono border border-slate-200 uppercase">Archive_{activeChapter.id.toUpperCase()}</span>
          </div>
          
          <div className="flex-grow overflow-hidden bg-slate-100 relative group shadow-inner">
            <img 
              src={activeChapter.image} 
              alt={activeChapter.id} 
              className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" 
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
            <div className="absolute top-4 right-4 flex gap-2">
              <div className="p-2 bg-white/80 backdrop-blur text-[10px] font-mono border border-slate-900/10">RENDER_V.29</div>
            </div>
          </div>

          <p className="mt-6 text-sm text-slate-600 leading-relaxed italic font-serif">
            "{t('abstract')}"
          </p>
        </div>

        {/* Interactive Diagram 1: Key Metrics Over Time */}
        <div className="col-span-full md:col-span-3 row-span-3 bento-card p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{t('section1')}</span>
            </div>
            {selectedPoint && (
              <button 
                onClick={() => setSelectedPoint(null)}
                className="text-[9px] font-mono text-blue-600 font-bold hover:underline"
              >
                {lang === 'es' ? '[LIMPIAR]' : '[清除]'}
              </button>
            )}
          </div>
          
          <div className="flex-grow diagram-container p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart 
                data={activeChapter.data}
                onClick={(data: any) => {
                  if (data && data.activePayload && data.activePayload.length > 0) {
                    setSelectedPoint(data.activePayload[0].payload);
                  }
                }}
              >
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeChapter.color} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={activeChapter.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis hide />
                <RechartsTooltip 
                  cursor={{ stroke: activeChapter.color, strokeWidth: 1 }}
                  contentStyle={{ 
                    fontSize: '10px', 
                    borderRadius: '0', 
                    border: '1px solid #1e293b',
                    backgroundColor: '#fff',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }} 
                  labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={mainDataKey} 
                  stroke={activeChapter.color} 
                  fillOpacity={1} 
                  fill="url(#colorValue)"
                  strokeWidth={2}
                  activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 flex justify-between items-end border-t border-slate-100 pt-4">
            <div>
              <p className="text-[9px] uppercase text-slate-400 font-bold">
                {selectedPoint ? (lang === 'es' ? `Dato: ${selectedPoint.name}` : `数据: ${selectedPoint.name}`) : (lang === 'es' ? 'Valor Actual' : '当前值')}
              </p>
              <p className="text-xl font-mono leading-none">
                {selectedPoint ? selectedPoint[mainDataKey] : activeChapter.data[3][mainDataKey]}
                <span className="text-[10px] ml-1 opacity-40 italic">
                  {activeChapter.id === 'quantum' ? 'Q-bits' : activeChapter.id === 'fusion' ? 'MK' : 'Gbps'}
                </span>
              </p>
            </div>
            <Activity className="w-5 h-5 text-slate-200" />
          </div>
        </div>

        {/* Status Indicator */}
        <div className="col-span-full md:col-span-3 row-span-1 bento-card bg-slate-900 text-white p-4 flex justify-between items-center">
          <div>
            <p className="text-[9px] font-mono uppercase opacity-50">Industrial TRL INDEX</p>
            <h4 className="text-xl font-serif italic leading-none">
              {activeChapter.id === 'quantum' ? (lang === 'es' ? 'Nivel 04' : '4 级') : (lang === 'es' ? 'Nivel 07' : '7 级')}
            </h4>
          </div>
          <div className="flex gap-1">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className={`w-3 h-3 ${i <= (activeChapter.id === 'quantum' ? 4 : 5) ? 'bg-white' : 'bg-white/20'}`} />
            ))}
          </div>
        </div>

        {/* Secondary Info: Small Diagram or Metric */}
        <div className="col-span-full md:col-span-3 row-span-2 bento-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{t('section2')}</span>
          </div>
          
          <div className="h-24 diagram-container p-2 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart 
                data={activeChapter.data}
                onClick={(data: any) => {
                  if (data && data.activePayload && data.activePayload.length > 0) {
                    setSelectedPoint(data.activePayload[0].payload);
                  }
                }}
              >
                <RechartsTooltip 
                  cursor={{ stroke: activeChapter.color, strokeDasharray: '3 3' }}
                  contentStyle={{ fontSize: '10px', border: '1px solid #e2e8f0' }}
                />
                <Line 
                  type="stepAfter" 
                  dataKey={secondaryDataKey} 
                  stroke={activeChapter.color} 
                  strokeWidth={2} 
                  dot={{ r: 3, fill: activeChapter.color, strokeWidth: 0 }}
                  activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 bg-slate-50 border border-slate-100">
              <p className="text-[8px] uppercase text-slate-400">
                {selectedPoint ? (lang === 'es' ? selectedPoint.name : selectedPoint.name) : 'NOMINAL'}
              </p>
              <p className="text-xs font-mono">
                {selectedPoint ? selectedPoint[secondaryDataKey] : '0.00'}
              </p>
            </div>
            <div className="p-2 border border-slate-100 bg-green-50">
              <p className="text-[8px] uppercase text-green-600/60 font-bold">Diff</p>
              <p className="text-xs font-mono text-green-700">
                {selectedPoint ? (selectedPoint[secondaryDataKey] > activeChapter.data[0][secondaryDataKey] ? '+' : '') : '+'}
                {selectedPoint ? ((selectedPoint[secondaryDataKey] - activeChapter.data[0][secondaryDataKey]) / activeChapter.data[0][secondaryDataKey] * 100).toFixed(1) : '0.0'}%
              </p>
            </div>
          </div>
        </div>

        {/* Footer Info Box */}
        <div className="col-span-full md:col-span-6 row-span-2 bento-card p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Archive Data Recovery Status // {selectedPoint ? `Point_${selectedPoint.name}` : 'FULL_STREAM'}</div>
            <ChevronRight className="w-4 h-4 text-slate-200" />
          </div>
          
          <div className="relative h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: chapters.indexOf(activeChapter) === 0 ? '45%' : chapters.indexOf(activeChapter) === 1 ? '72%' : '90%' }}
              className="absolute left-0 top-0 h-full bg-slate-900 transition-all duration-1000"
            />
          </div>

          <div className="flex justify-between text-[10px] font-mono mt-1">
            <span>2020</span>
            <span className="text-blue-600 font-bold">NOW</span>
            <span>2035</span>
          </div>

          <p className="text-[11px] text-slate-500 italic mt-4 border-l-2 border-slate-200 pl-4 uppercase font-bold tracking-tighter">
            {lang === 'es' ? `*Fase de Inspección: ${selectedPoint ? `Punto de Control ${selectedPoint.name} Verificado` : 'Sistemas Nominales'}` : `*检查阶段: ${selectedPoint ? `检查点 ${selectedPoint.name} 已验证` : '系统正常'}`}
          </p>
        </div>

      </div>

      {/* Global Footer */}
      <footer className="mt-8 flex flex-col md:flex-row justify-between items-center border-t border-slate-200 pt-6 gap-4">
        <div className="flex flex-wrap justify-center md:justify-start gap-6 text-[10px] font-mono text-slate-400 uppercase tracking-widest font-medium">
          <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Ref: IEEE-2024-SYNTH</span>
          <span>ISBN: 978-3-16-148410-0</span>
          <span>Digitized in Madrid Lab</span>
          <span className="text-slate-900">VER: 1.0.4-BETA</span>
        </div>
        <div className="text-[10px] font-bold text-slate-900 border border-slate-900 px-3 py-1 uppercase tracking-tighter">
          PÁGINA 112 / SECCIÓN {activeChapter.id.toUpperCase()}
        </div>
      </footer>
    </div>
  );
}

