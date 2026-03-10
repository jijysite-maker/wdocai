import { create } from 'zustand';

interface Feature {
  id: string;
  name: string;
  detected: boolean;
  status: 'proposed' | 'accepted' | 'refused';
  description: string;
}

interface WdocState {
  currentDoc: any | null;
  isUploading: boolean;
  isProcessing: boolean;
  brandConfig: {
    headingColor: string;
    textColor: string;
    brandColor: string;
    fontFamily: string;
    footerText: string;
    headerText: string;
    showPageNumbers: boolean;
    differentFirstPage: boolean;
    firstPageHeaderText: string;
    firstPageFooterText: string;
  };
  setDoc: (doc: any) => void;
  setUploading: (val: boolean) => void;
  setProcessing: (val: boolean) => void;
  updateBrand: (updates: Partial<WdocState['brandConfig']>) => void;
  updateAst: (blockIds: string | string[], updates: any) => void;
  mergeBlocks: (blockIds: string[]) => void;
  toggleFeature: (id: string) => void;
}

export const useWdocStore = create<WdocState>((set) => ({
  currentDoc: null,
  isUploading: false,
  isProcessing: false,
  brandConfig: {
    headingColor: '#18181b',
    textColor: '#3f3f46',
    brandColor: '#71717a',
    fontFamily: 'Inter',
    footerText: 'WDOC.AI - Document Confidentiel',
    headerText: '',
    showPageNumbers: true,
    differentFirstPage: false,
    firstPageHeaderText: '',
    firstPageFooterText: '',
  },
  setDoc: (doc) => set({ currentDoc: doc }),
  setUploading: (val) => set({ isUploading: val }),
  setProcessing: (val) => set({ isProcessing: val }),
  updateBrand: (updates) => set((state) => ({
    brandConfig: { ...state.brandConfig, ...updates }
  })),
  updateAst: (blockIds, updates) => set((state) => {
    if (!state.currentDoc) return state;
    const ids = Array.isArray(blockIds) ? blockIds : [blockIds];
    const newAst = state.currentDoc.ast.map((item: any) => {
      if (ids.includes(item.id)) {
        // Deep merge for OpenXML properties
        const newPPr = { ...item.pPr };
        if (updates.pPr) {
          Object.assign(newPPr, updates.pPr);
          if (updates.pPr.spacing) {
            newPPr.spacing = { ...item.pPr.spacing, ...updates.pPr.spacing };
          }
          if (updates.pPr.numPr !== undefined) {
            newPPr.numPr = updates.pPr.numPr === null ? null : { ...item.pPr.numPr, ...updates.pPr.numPr };
          }
          if (updates.pPr.ind) {
            newPPr.ind = { ...item.pPr.ind, ...updates.pPr.ind };
          }
        }

        const newRPr = { ...item.rPr };
        if (updates.rPr) {
          Object.assign(newRPr, updates.rPr);
        }
        
        return { 
          ...item, 
          text: updates.text !== undefined ? updates.text : item.text,
          pPr: newPPr, 
          rPr: newRPr,
          properties: { ...item.properties, ...updates } 
        };
      }
      return item;
    });
    return { currentDoc: { ...state.currentDoc, ast: newAst } };
  }),
  mergeBlocks: (blockIds) => set((state) => {
    if (!state.currentDoc || blockIds.length < 2) return state;
    
    const ast = [...state.currentDoc.ast];
    const blocksToMerge = ast.filter(b => blockIds.includes(b.id));
    
    if (blocksToMerge.length < 2) return state;

    // Sort blocks by their original order in the AST
    blocksToMerge.sort((a, b) => ast.indexOf(a) - ast.indexOf(b));
    
    const firstBlock = blocksToMerge[0];
    const mergedText = blocksToMerge.map(b => b.text).join(' '); // or '\n' depending on preference
    
    const newAst = ast.filter(b => !blockIds.includes(b.id) || b.id === firstBlock.id).map(b => {
      if (b.id === firstBlock.id) {
        return { ...b, text: mergedText };
      }
      return b;
    });

    return { currentDoc: { ...state.currentDoc, ast: newAst } };
  }),
  toggleFeature: (id) => set((state) => {
    if (!state.currentDoc) return state;
    const newFeatures = state.currentDoc.features.map((f: Feature) => {
      if (f.id === id) {
        return { ...f, status: f.status === 'accepted' ? 'refused' : 'accepted' };
      }
      return f;
    });
    return { currentDoc: { ...state.currentDoc, features: newFeatures } };
  }),
}));
