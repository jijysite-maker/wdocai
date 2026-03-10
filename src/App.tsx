import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Settings2, 
  ShieldCheck, 
  Layout, 
  Download,
  Zap,
  ArrowRight,
  History,
  Info,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Type,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  MoreVertical,
  Palette,
  Type as FontIcon,
  AlignVerticalSpaceAround,
  AlignVerticalSpaceBetween,
  List,
  Hash,
  Layers,
  Indent,
  Outdent,
  Merge
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useWdocStore } from './store/useWdocStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Header = () => (
  <header className="h-16 border-b border-zinc-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
        <Zap className="w-5 h-5 text-white" />
      </div>
      <span className="font-bold text-xl tracking-tight">WDOC.AI</span>
      <span className="text-[10px] font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-500 ml-2">V2.0</span>
    </div>
    <div className="flex items-center gap-4">
      <button className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Documentation</button>
      <div className="h-4 w-px bg-zinc-200" />
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200" />
      </div>
    </div>
  </header>
);

const UploadZone = () => {
  const { setDoc, setUploading } = useWdocStore();
  const [isDragging, setIsDragging] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setDoc(data);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div 
      className={cn(
        "max-w-2xl mx-auto mt-20 p-12 border-2 border-dashed rounded-3xl transition-all duration-300 flex flex-col items-center text-center",
        isDragging ? "border-zinc-900 bg-zinc-50 scale-[1.02]" : "border-zinc-200 bg-white"
      )}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleUpload(file);
      }}
    >
      <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6">
        <Upload className="w-8 h-8 text-zinc-900" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Déposez votre document</h2>
      <p className="text-zinc-500 mb-8 max-w-xs">
        Analyse intelligente de la structure, détection des features et harmonisation automatique.
      </p>
      <label className="bg-zinc-900 text-white px-8 py-3 rounded-full font-medium cursor-pointer hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-zinc-200">
        Choisir un fichier .docx
        <input type="file" className="hidden" accept=".docx" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
      </label>
      <p className="mt-4 text-xs text-zinc-400 font-mono">DOCX ONLY • MAX 20MB</p>
    </div>
  );
};

const FeatureCard = ({ feature }: { feature: any }) => {
  const { toggleFeature } = useWdocStore();
  const isActive = feature.status === 'accepted';

  return (
    <div 
      onClick={() => toggleFeature(feature.id)}
      className={cn(
        "p-4 rounded-2xl border transition-all cursor-pointer group",
        isActive 
          ? "bg-zinc-900 border-zinc-900 text-white shadow-md" 
          : "bg-white border-zinc-200 hover:border-zinc-400 text-zinc-900"
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center",
          isActive ? "bg-white/10" : "bg-zinc-100"
        )}>
          <Settings2 className={cn("w-4 h-4", isActive ? "text-white" : "text-zinc-600")} />
        </div>
        <div className={cn(
          "w-10 h-5 rounded-full relative transition-colors",
          isActive ? "bg-emerald-500" : "bg-zinc-200"
        )}>
          <div className={cn(
            "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
            isActive ? "left-6" : "left-1"
          )} />
        </div>
      </div>
      <h4 className="font-bold text-sm mb-1">{feature.name}</h4>
      <p className={cn("text-[11px] leading-tight", isActive ? "text-zinc-300" : "text-zinc-500")}>
        {feature.description}
      </p>
    </div>
  );
};

const ArtisticDirectionPanel = () => {
  const { brandConfig, updateBrand } = useWdocStore();

  const fonts = ['Inter', 'Playfair Display', 'JetBrains Mono', 'Montserrat', 'Cormorant Garamond'];
  const palette = [
    { name: 'Noir', color: '#000000' },
    { name: 'Gris', color: '#71717a' },
    { name: 'Bleu Foncé', color: '#1e3a8a' },
    { name: 'Bleu Clair', color: '#60a5fa' },
    { name: 'Vert', color: '#166534' },
    { name: 'Rouge', color: '#991b1b' },
    { name: 'Rose', color: '#be185d' },
    { name: 'Violet', color: '#6b21a8' },
    { name: 'Marron', color: '#78350f' },
    { name: 'Zinc', color: '#18181b' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-4 block">Couleurs de Marque</label>
        <div className="space-y-4">
          <div>
            <span className="text-[10px] text-zinc-500 mb-2 block">Titres (Headings)</span>
            <div className="grid grid-cols-5 gap-2">
              {palette.map((c) => (
                <button
                  key={`h-${c.color}`}
                  onClick={() => updateBrand({ headingColor: c.color })}
                  className={cn(
                    "w-full aspect-square rounded-lg border-2 transition-all",
                    brandConfig.headingColor === c.color ? "border-zinc-900 scale-110 shadow-md" : "border-transparent"
                  )}
                  style={{ backgroundColor: c.color }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 mb-2 block">Police Générale (Text)</span>
            <div className="grid grid-cols-5 gap-2">
              {palette.map((c) => (
                <button
                  key={`t-${c.color}`}
                  onClick={() => updateBrand({ textColor: c.color })}
                  className={cn(
                    "w-full aspect-square rounded-lg border-2 transition-all",
                    brandConfig.textColor === c.color ? "border-zinc-900 scale-110 shadow-md" : "border-transparent"
                  )}
                  style={{ backgroundColor: c.color }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 mb-2 block">Identité (Brand/Footer)</span>
            <div className="grid grid-cols-5 gap-2">
              {palette.map((c) => (
                <button
                  key={`b-${c.color}`}
                  onClick={() => updateBrand({ brandColor: c.color })}
                  className={cn(
                    "w-full aspect-square rounded-lg border-2 transition-all",
                    brandConfig.brandColor === c.color ? "border-zinc-900 scale-110 shadow-md" : "border-transparent"
                  )}
                  style={{ backgroundColor: c.color }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-3 block">Police Prioritaire</label>
        <div className="space-y-1">
          {fonts.map((f) => (
            <button
              key={f}
              onClick={() => updateBrand({ fontFamily: f })}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center justify-between",
                brandConfig.fontFamily === f ? "bg-zinc-900 text-white" : "hover:bg-zinc-100 text-zinc-600"
              )}
              style={{ fontFamily: f }}
            >
              {f}
              {brandConfig.fontFamily === f && <CheckCircle2 className="w-3 h-3" />}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-3 block">En-têtes & Pieds de Page</label>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600">Première page différente</span>
            <button 
              onClick={() => updateBrand({ differentFirstPage: !brandConfig.differentFirstPage })}
              className={cn(
                "w-10 h-5 rounded-full relative transition-colors",
                brandConfig.differentFirstPage ? "bg-zinc-900" : "bg-zinc-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                brandConfig.differentFirstPage ? "left-6" : "left-1"
              )} />
            </button>
          </div>

          {brandConfig.differentFirstPage ? (
            <div className="space-y-3 p-3 bg-zinc-50 rounded-xl border border-zinc-100">
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">En-tête (Page 1)</span>
                <input
                  type="text"
                  value={brandConfig.firstPageHeaderText}
                  onChange={(e) => updateBrand({ firstPageHeaderText: e.target.value })}
                  className="w-full bg-white border border-zinc-200 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-zinc-900"
                  placeholder="En-tête spécifique..."
                />
              </div>
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">Pied de Page (Page 1)</span>
                <input
                  type="text"
                  value={brandConfig.firstPageFooterText}
                  onChange={(e) => updateBrand({ firstPageFooterText: e.target.value })}
                  className="w-full bg-white border border-zinc-200 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-zinc-900"
                  placeholder="Pied de page spécifique..."
                />
              </div>
            </div>
          ) : null}

          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">En-tête (Standard)</span>
            <input
              type="text"
              value={brandConfig.headerText}
              onChange={(e) => updateBrand({ headerText: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-zinc-900"
              placeholder="Texte de l'en-tête..."
            />
          </div>

          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">Pied de Page (Standard)</span>
            <textarea
              value={brandConfig.footerText}
              onChange={(e) => updateBrand({ footerText: e.target.value })}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs text-zinc-600 focus:ring-2 focus:ring-zinc-900 outline-none min-h-[80px] resize-none"
              placeholder="Texte du pied de page..."
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600">Afficher numéros de page</span>
            <button 
              onClick={() => updateBrand({ showPageNumbers: !brandConfig.showPageNumbers })}
              className={cn(
                "w-10 h-5 rounded-full relative transition-colors",
                brandConfig.showPageNumbers ? "bg-zinc-900" : "bg-zinc-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                brandConfig.showPageNumbers ? "left-6" : "left-1"
              )} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Toolbar = ({ activeBlockIds }: { activeBlockIds: string[] }) => {
  const { updateAst, mergeBlocks, currentDoc } = useWdocStore();
  const activeBlock = currentDoc?.ast.find((b: any) => activeBlockIds.includes(b.id));

  const handleUpdate = (updates: any) => {
    if (activeBlockIds.length > 0) {
      updateAst(activeBlockIds, updates);
    }
  };

  const handleOpenXMLUpdate = (type: 'pPr' | 'rPr', updates: any) => {
    if (activeBlockIds.length > 0) {
      updateAst(activeBlockIds, { [type]: updates });
    }
  };

  const handleMerge = () => {
    if (activeBlockIds.length > 1) {
      mergeBlocks(activeBlockIds);
    }
  };

  const styles = [
    { id: 'Normal', icon: Type, label: 'Normal' },
    { id: 'Heading 1', icon: Heading1, label: 'Titre 1' },
    { id: 'Heading 2', icon: Heading2, label: 'Titre 2' },
    { id: 'Heading 3', icon: Heading3, label: 'Titre 3' },
    { id: 'Heading 4', icon: Heading4, label: 'Titre 4' },
    { id: 'Heading 5', icon: Heading5, label: 'Titre 5' },
    { id: 'Quote', icon: Quote, label: 'Citation' },
  ];

  const alignments = [
    { id: 'left', icon: AlignLeft },
    { id: 'center', icon: AlignCenter },
    { id: 'right', icon: AlignRight },
    { id: 'both', icon: AlignJustify },
  ];

  const bullets = [
    { id: 'none', label: 'Aucun', char: null, numId: null },
    { id: 'bullet', label: '• Puce', char: '•', numId: 2 },
    { id: 'dash', label: '- Tiret', char: '-', numId: 3 },
    { id: 'numbered', label: '1. Numéro', char: null, numId: 1 },
  ];

  const lineSpacings = [1, 1.15, 1.5, 2];
  const textColors = ['#000000', '#71717a', '#1e3a8a', '#60a5fa', '#166534', '#991b1b', '#be185d', '#6b21a8', '#78350f'];
  const highlights = [
    { name: 'Jaune', color: '#fef08a' },
    { name: 'Orange', color: '#fed7aa' },
    { name: 'Vert', color: '#bbf7d0' },
    { name: 'Bleu', color: '#bfdbfe' },
    { name: 'Rose', color: '#fbcfe8' },
    { name: 'Aucun', color: 'transparent' }
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 bg-white border border-zinc-200 p-1.5 rounded-2xl shadow-xl shadow-zinc-200/50 mb-6 sticky top-4 z-40 mx-auto w-fit max-w-full">
      {activeBlockIds.length > 1 && (
        <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
          <button
            onClick={handleMerge}
            title="Unir les blocs sélectionnés"
            className="p-2 rounded-lg transition-all hover:bg-zinc-100 text-zinc-600 flex items-center gap-1"
          >
            <Merge className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase">Unir</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
        {styles.map((s) => (
          <button
            key={s.id}
            onClick={() => handleUpdate({ style: s.id })}
            title={s.label}
            className={cn(
              "p-2 rounded-lg transition-all hover:bg-zinc-100",
              activeBlock?.properties.style === s.id ? "bg-zinc-900 text-white hover:bg-zinc-800" : "text-zinc-600"
            )}
          >
            <s.icon className="w-4 h-4" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
        <select 
          className="text-[10px] font-bold bg-zinc-100 px-2 py-1.5 rounded-lg outline-none cursor-pointer"
          value={activeBlock?.pPr?.numPr?.numId || 'none'}
          onChange={(e) => {
            const b = bullets.find(x => x.numId === (e.target.value === 'none' ? null : parseInt(e.target.value)));
            handleOpenXMLUpdate('pPr', { 
              numPr: b?.numId ? { ilvl: 0, numId: b.numId, bulletChar: b.char } : null 
            });
          }}
        >
          {bullets.map(b => <option key={b.id} value={b.numId || 'none'}>{b.label}</option>)}
        </select>
      </div>

      <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
        <button
          onClick={() => handleOpenXMLUpdate('rPr', { b: !activeBlock?.rPr?.b })}
          className={cn(
            "p-2 rounded-lg transition-all hover:bg-zinc-100",
            activeBlock?.rPr?.b ? "bg-zinc-900 text-white hover:bg-zinc-800" : "text-zinc-600"
          )}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleOpenXMLUpdate('rPr', { i: !activeBlock?.rPr?.i })}
          className={cn(
            "p-2 rounded-lg transition-all hover:bg-zinc-100",
            activeBlock?.rPr?.i ? "bg-zinc-900 text-white hover:bg-zinc-800" : "text-zinc-600"
          )}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleOpenXMLUpdate('rPr', { u: !activeBlock?.rPr?.u })}
          className={cn(
            "p-2 rounded-lg transition-all hover:bg-zinc-100",
            activeBlock?.rPr?.u ? "bg-zinc-900 text-white hover:bg-zinc-800" : "text-zinc-600"
          )}
        >
          <Underline className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
        {alignments.map((a) => (
          <button
            key={a.id}
            onClick={() => handleOpenXMLUpdate('pPr', { jc: a.id })}
            className={cn(
              "p-2 rounded-lg transition-all hover:bg-zinc-100",
              activeBlock?.pPr?.jc === a.id ? "bg-zinc-900 text-white hover:bg-zinc-800" : "text-zinc-600"
            )}
          >
            <a.icon className="w-4 h-4" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-0.5 px-1 border-r border-zinc-100">
        <button
          onClick={() => handleOpenXMLUpdate('pPr', { ind: { left: Math.max(0, (activeBlock?.pPr?.ind?.left || 0) + 20) } })}
          className="p-2 rounded-lg transition-all hover:bg-zinc-100 text-zinc-600"
          title="Augmenter le retrait"
        >
          <Indent className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleOpenXMLUpdate('pPr', { ind: { left: Math.max(0, (activeBlock?.pPr?.ind?.left || 0) - 20) } })}
          className="p-2 rounded-lg transition-all hover:bg-zinc-100 text-zinc-600"
          title="Diminuer le retrait"
        >
          <Outdent className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-1 border-r border-zinc-100">
        <select 
          className="text-[10px] font-bold bg-zinc-100 px-2 py-1.5 rounded-lg outline-none cursor-pointer"
          value={activeBlock?.pPr?.lineHeight || 1.15}
          onChange={(e) => handleOpenXMLUpdate('pPr', { lineHeight: parseFloat(e.target.value) })}
        >
          {lineSpacings.map(s => <option key={s} value={s}>{s}x</option>)}
        </select>
        <div className="flex flex-col gap-0.5">
          <button 
            onClick={() => handleOpenXMLUpdate('pPr', { spacing: { ...activeBlock?.pPr?.spacing, before: (activeBlock?.pPr?.spacing?.before || 0) + 4 } })}
            className="p-1 hover:bg-zinc-100 rounded text-[8px] font-bold"
          >
            +B
          </button>
          <button 
            onClick={() => handleOpenXMLUpdate('pPr', { spacing: { ...activeBlock?.pPr?.spacing, after: (activeBlock?.pPr?.spacing?.after || 0) + 4 } })}
            className="p-1 hover:bg-zinc-100 rounded text-[8px] font-bold"
          >
            +A
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 px-1 border-r border-zinc-100">
        <div className="grid grid-cols-3 gap-0.5">
          {textColors.map(c => (
            <button
              key={`tc-${c}`}
              onClick={() => handleOpenXMLUpdate('rPr', { color: c })}
              className={cn(
                "w-3 h-3 rounded-full border transition-all",
                activeBlock?.rPr?.color === c ? "scale-125 border-zinc-900" : "border-transparent"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1 px-1">
        <Palette className="w-3 h-3 text-zinc-400 mr-1" />
        <div className="flex gap-0.5">
          {highlights.map(h => (
            <button
              key={`hl-${h.color}`}
              onClick={() => handleOpenXMLUpdate('rPr', { highlight: h.color === 'transparent' ? null : h.color })}
              className={cn(
                "w-4 h-4 rounded border transition-all flex items-center justify-center",
                activeBlock?.rPr?.highlight === h.color ? "border-zinc-900 scale-110" : "border-zinc-200"
              )}
              style={{ backgroundColor: h.color }}
              title={h.name}
            >
              {h.color === 'transparent' && <div className="w-px h-3 bg-red-400 rotate-45" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const TableOfContents = () => {
  const { currentDoc } = useWdocStore();
  const headings = currentDoc?.ast.filter((b: any) => b.properties.style.startsWith('Heading'));

  if (!headings?.length) return null;

  return (
    <div className="mb-20 p-12 border-b border-zinc-100">
      <h2 className="text-2xl font-bold mb-8 uppercase tracking-widest text-zinc-400">Sommaire</h2>
      <div className="space-y-3">
        {headings.map((h: any) => (
          <div key={h.id} className="flex items-baseline gap-2 group cursor-pointer">
            <span className={cn(
              "text-zinc-800 font-medium",
              h.properties.style === 'Heading 1' ? "text-lg" : "text-sm ml-4"
            )}>
              {h.text}
            </span>
            <div className="flex-1 border-b border-dotted border-zinc-200" />
            <span className="text-xs font-mono text-zinc-400">P.1</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Page = ({ 
  pageNumber, 
  isFirstPage, 
  blocks, 
  brandConfig, 
  activeBlockIds, 
  onBlockClick,
  onTextChange
}: { 
  pageNumber: number, 
  isFirstPage: boolean, 
  blocks: any[], 
  brandConfig: any, 
  activeBlockIds: string[],
  onBlockClick: (id: string, e?: React.MouseEvent) => void,
  onTextChange: (id: string, text: string) => void
}) => {
  const headerText = isFirstPage && brandConfig.differentFirstPage 
    ? brandConfig.firstPageHeaderText 
    : brandConfig.headerText;
    
  const footerText = isFirstPage && brandConfig.differentFirstPage 
    ? brandConfig.firstPageFooterText 
    : brandConfig.footerText;

  return (
    <div 
      className="bg-white shadow-2xl relative overflow-hidden mb-12 flex flex-col mx-auto shrink-0"
      style={{ 
        fontFamily: brandConfig.fontFamily,
        width: '210mm',
        height: '297mm',
        padding: '2.54cm',
      }}
    >
      {/* Header */}
      <div className="absolute top-8 left-[2.54cm] right-[2.54cm] flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
        <span style={{ color: brandConfig.brandColor }}>{headerText}</span>
        <div className="w-12 h-0.5" style={{ backgroundColor: brandConfig.brandColor, opacity: 0.2 }} />
      </div>

      <div className="absolute top-0 left-0 w-full h-1.5" style={{ backgroundColor: brandConfig.brandColor }} />
      
      <div className="flex-1 overflow-hidden">
        <div className="w-full">
          {blocks.map((item: any, idx: number) => {
            const isList = !!item.pPr?.numPr;
            const numId = item.pPr?.numPr?.numId;
            const bulletChar = item.pPr?.numPr?.bulletChar;
            const indentation = item.pPr?.ind?.left || 0;
            
            return (
              <div 
                key={item.id}
                data-block-id={item.id}
                onClick={(e) => onBlockClick(item.id, e)}
                className={cn(
                  "relative group transition-all duration-200 rounded-lg -mx-4 px-4 py-1",
                  activeBlockIds.includes(item.id) ? "bg-zinc-50 ring-1 ring-zinc-200" : "hover:bg-zinc-50/50",
                  isList && "flex gap-0"
                )}
                style={{
                  textAlign: item.pPr?.jc === 'both' ? 'justify' : item.pPr?.jc,
                  fontWeight: item.rPr?.b ? 'bold' : 'normal',
                  fontStyle: item.rPr?.i ? 'italic' : 'normal',
                  textDecoration: item.rPr?.u ? 'underline' : 'none',
                  lineHeight: item.pPr?.lineHeight || 1.15,
                  marginTop: `${item.pPr?.spacing?.before || 0}px`,
                  marginBottom: `${item.pPr?.spacing?.after || 12}px`,
                  paddingLeft: `${indentation + 16}px`,
                  color: item.rPr?.color || (item.properties.style.startsWith('Heading') ? brandConfig.headingColor : brandConfig.textColor),
                  backgroundColor: item.rPr?.highlight || 'transparent',
                }}
              >
                {isList && (
                  <div 
                    className="absolute left-0 flex-shrink-0 w-8 text-right select-none font-medium"
                    style={{ left: `${indentation + 4}px` }}
                  >
                    {numId === 1 ? `${item._computedNumber || 1}.` : bulletChar || '•'}
                  </div>
                )}
                <div 
                  className="flex-1 outline-none min-h-[1em]"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => onTextChange(item.id, e.currentTarget.innerText)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      e.currentTarget.blur();
                    }
                  }}
                >
                  {item.properties.style.startsWith('Heading') ? (
                    React.createElement(`h${item.properties.style.split(' ')[1]}`, {
                      className: cn(
                        "font-bold tracking-tight",
                        item.properties.style === 'Heading 1' && "text-5xl",
                        item.properties.style === 'Heading 2' && "text-3xl",
                        item.properties.style === 'Heading 3' && "text-2xl",
                        item.properties.style === 'Heading 4' && "text-xl",
                        item.properties.style === 'Heading 5' && "text-lg",
                      ),
                      style: { color: item.rPr?.color || brandConfig.headingColor }
                    }, item.text)
                  ) : item.properties.style === 'Quote' ? (
                    <blockquote className="border-l-4 pl-6 py-2 italic text-xl my-8" style={{ borderColor: brandConfig.brandColor, color: brandConfig.brandColor }}>
                      {item.text}
                    </blockquote>
                  ) : (
                    <p className="text-lg leading-relaxed">
                      {item.text}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-8 border-t border-zinc-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
        <div className="flex items-center gap-4">
          <span style={{ color: brandConfig.brandColor }}>{footerText}</span>
        </div>
        {brandConfig.showPageNumbers && (
          <div className="flex items-center gap-2">
            <Hash className="w-3 h-3" />
            <span style={{ color: brandConfig.brandColor }}>Page {pageNumber}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const DocumentViewer = () => {
  const { currentDoc, isProcessing, setProcessing, updateAst, brandConfig } = useWdocStore();
  const [view, setView] = useState<'structure' | 'preview'>('structure');
  const [rightTab, setRightTab] = useState<'features' | 'da'>('features');
  const [activeBlockIds, setActiveBlockIds] = useState<string[]>([]);
  const [selectionRange, setSelectionRange] = useState<{ top: number, left: number, visible: boolean }>({ top: 0, left: 0, visible: false });
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width > 0) {
          setSelectionRange({
            top: rect.top + window.scrollY - 50,
            left: rect.left + rect.width / 2,
            visible: true
          });
          
          // Find all blocks within the selection
          const selectedBlocks: string[] = [];
          let node = selection.anchorNode;
          let endNode = selection.focusNode;
          
          // A simple approach: if selection is within a single block
          let currentBlockId = null;
          while (node && node !== previewRef.current) {
            if (node instanceof HTMLElement && node.dataset.blockId) {
              currentBlockId = node.dataset.blockId;
              break;
            }
            node = node.parentNode;
          }
          
          if (currentBlockId && !activeBlockIds.includes(currentBlockId)) {
             setActiveBlockIds([currentBlockId]);
          }
        }
      } else {
        setSelectionRange(prev => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [activeBlockIds]);

  if (!currentDoc) return null;

  const handleProcess = async () => {
    setProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    setProcessing(false);
    setView('preview');
  };

  const handleBlockClick = (id: string, e?: React.MouseEvent) => {
    if (e?.shiftKey || e?.metaKey || e?.ctrlKey) {
      setActiveBlockIds(prev => 
        prev.includes(id) ? prev.filter(bId => bId !== id) : [...prev, id]
      );
    } else {
      setActiveBlockIds([id]);
    }
  };

  const handleTextChange = (id: string, text: string) => {
    updateAst(id, { text });
  };

  // Pre-compute list numbers
  let listCounters: Record<number, number> = {};
  const astWithNumbers = currentDoc.ast.map((block: any) => {
    if (block.pPr?.numPr) {
      const numId = block.pPr.numPr.numId;
      if (numId === 1) {
        listCounters[numId] = (listCounters[numId] || 0) + 1;
        return { ...block, _computedNumber: listCounters[numId] };
      } else {
        listCounters = {}; // Reset on other list types
        return block;
      }
    } else {
      listCounters = {}; // Reset on normal paragraph
      return block;
    }
  });

  // Pagination Logic
  const paginate = (ast: any[]) => {
    const pages: any[][] = [[]];
    let currentHeight = 0;
    const MAX_HEIGHT = 880; // Estimated content height in pixels for A4

    ast.forEach((block) => {
      // Rough height estimation
      let blockHeight = 24; // Base height
      if (block.properties.style.startsWith('Heading 1')) blockHeight = 80;
      else if (block.properties.style.startsWith('Heading 2')) blockHeight = 60;
      else if (block.properties.style.startsWith('Heading')) blockHeight = 40;
      else if (block.properties.style === 'Quote') blockHeight = 100;
      
      // Estimate lines
      const charPerLine = 80;
      const lines = Math.ceil((block.text?.length || 0) / charPerLine);
      blockHeight += lines * 24 * (block.pPr?.lineHeight || 1.15);
      blockHeight += (block.pPr?.spacing?.before || 0) + (block.pPr?.spacing?.after || 12);

      if (currentHeight + blockHeight > MAX_HEIGHT && pages[pages.length - 1].length > 0) {
        pages.push([block]);
        currentHeight = blockHeight;
      } else {
        pages[pages.length - 1].push(block);
        currentHeight += blockHeight;
      }
    });

    return pages;
  };

  const pages = paginate(astWithNumbers);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Left: AST/Preview */}
      <div className="flex-1 overflow-y-auto bg-zinc-100 p-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-xl border border-zinc-200 shadow-sm">
                <FileText className="w-5 h-5 text-zinc-900" />
              </div>
              <div>
                <h1 className="font-bold text-lg">{currentDoc.name}</h1>
                <p className="text-xs text-zinc-500 font-mono">HASH: {currentDoc.hash.slice(0, 12)}...</p>
              </div>
            </div>
            <div className="flex bg-white rounded-full p-1 border border-zinc-200 shadow-sm">
              <button 
                onClick={() => setView('structure')}
                className={cn("px-4 py-1.5 rounded-full text-xs font-medium transition-all", view === 'structure' ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900")}
              >
                Structure
              </button>
              <button 
                onClick={() => setView('preview')}
                className={cn("px-4 py-1.5 rounded-full text-xs font-medium transition-all", view === 'preview' ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900")}
              >
                Aperçu
              </button>
            </div>
          </div>

          {view === 'preview' && <Toolbar activeBlockIds={activeBlockIds} />}

          {selectionRange.visible && (
            <div 
              className="fixed z-[100] -translate-x-1/2 flex items-center gap-0.5 bg-zinc-900 text-white p-1 rounded-xl shadow-2xl animate-in fade-in zoom-in duration-200"
              style={{ top: selectionRange.top, left: selectionRange.left }}
            >
              <button 
                onClick={() => activeBlockIds.length > 0 && updateAst(activeBlockIds, { rPr: { b: !currentDoc.ast.find((b: any) => b.id === activeBlockIds[0])?.rPr?.b } })}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => activeBlockIds.length > 0 && updateAst(activeBlockIds, { rPr: { i: !currentDoc.ast.find((b: any) => b.id === activeBlockIds[0])?.rPr?.i } })}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => activeBlockIds.length > 0 && updateAst(activeBlockIds, { rPr: { u: !currentDoc.ast.find((b: any) => b.id === activeBlockIds[0])?.rPr?.u } })}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {view === 'structure' ? (
              <motion.div 
                key="structure"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                {currentDoc.ast.map((item: any) => (
                  <div 
                    key={item.id} 
                    onClick={(e) => handleBlockClick(item.id, e)}
                    className={cn(
                      "bg-white p-4 rounded-2xl border transition-all group cursor-pointer",
                      activeBlockIds.includes(item.id) ? "border-zinc-900 ring-4 ring-zinc-900/5 shadow-lg" : "border-zinc-200 shadow-sm hover:border-zinc-400"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded">{item.id}</span>
                        <span className="text-[10px] font-mono bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded uppercase tracking-wider">{item.properties.style}</span>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-4 h-4 text-zinc-400" />
                      </div>
                    </div>
                    <p className="text-sm text-zinc-800 leading-relaxed font-mono">
                      {item.text || <span className="text-zinc-300 italic">Bloc vide</span>}
                    </p>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex flex-col items-center"
                ref={previewRef}
              >
                {pages.map((pageBlocks, index) => (
                  <Page 
                    key={index}
                    pageNumber={index + 1}
                    isFirstPage={index === 0}
                    blocks={pageBlocks}
                    brandConfig={brandConfig}
                    activeBlockIds={activeBlockIds}
                    onBlockClick={handleBlockClick}
                    onTextChange={handleTextChange}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Features & DA Panel */}
      <div className="w-80 border-l border-zinc-200 bg-white overflow-y-auto flex flex-col">
        <div className="flex border-b border-zinc-200">
          <button 
            onClick={() => setRightTab('features')}
            className={cn(
              "flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all",
              rightTab === 'features' ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-900"
            )}
          >
            Features
          </button>
          <button 
            onClick={() => setRightTab('da')}
            className={cn(
              "flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all",
              rightTab === 'da' ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-900"
            )}
          >
            Direction Artistique
          </button>
        </div>

        <div className="p-6 flex-1">
          {rightTab === 'features' ? (
            <div className="space-y-4">
              <div className="mb-6">
                <h3 className="font-bold flex items-center gap-2 mb-2">
                  <Layout className="w-4 h-4" />
                  Optimisations
                </h3>
                <p className="text-xs text-zinc-500 leading-tight">
                  {currentDoc.features.filter((f: any) => f.status === 'accepted').length}/{currentDoc.features.length} features actives.
                </p>
              </div>
              {currentDoc.features.map((feature: any) => (
                <FeatureCard key={feature.id} feature={feature} />
              ))}
            </div>
          ) : (
            <ArtisticDirectionPanel />
          )}
        </div>

        <div className="p-6 border-t border-zinc-200 bg-zinc-50/50">
          <div className="flex items-center gap-2 mb-4 text-[10px] text-zinc-500 font-medium uppercase tracking-wider">
            <ShieldCheck className="w-3 h-3" />
            Garantie d'intégrité active
          </div>
          <button 
            onClick={handleProcess}
            disabled={isProcessing}
            className={cn(
              "w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95",
              isProcessing ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" : "bg-zinc-900 text-white hover:bg-zinc-800 shadow-lg shadow-zinc-200"
            )}
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                Traitement...
              </>
            ) : (
              <>
                Appliquer la mise en page
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          
          {view === 'preview' && (
            <button className="w-full mt-3 py-3 rounded-2xl border border-zinc-200 font-bold text-sm flex items-center justify-center gap-2 hover:bg-white transition-all">
              <Download className="w-4 h-4" />
              Télécharger .docx
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const { currentDoc, isUploading } = useWdocStore();

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <Header />
      
      <main>
        {isUploading ? (
          <div className="flex flex-col items-center justify-center mt-40">
            <div className="w-12 h-12 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin mb-6" />
            <h2 className="text-xl font-bold">Analyse du document...</h2>
            <p className="text-zinc-500 mt-2">Extraction de l'AST et diagnostic des features.</p>
          </div>
        ) : !currentDoc ? (
          <UploadZone />
        ) : (
          <DocumentViewer />
        )}
      </main>

      {/* Footer Info (only on upload page) */}
      {!currentDoc && !isUploading && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-8 opacity-40 grayscale">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Sanctuarisation</span>
          </div>
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Version Control</span>
          </div>
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">GDPR Compliant</span>
          </div>
        </div>
      )}
    </div>
  );
}
