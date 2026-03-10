import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import AdmZip from "adm-zip";
import { parseStringPromise } from "xml2js";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- WDOC.AI Backend Logic ---

  // Mock database for documents
  const documents: Record<string, any> = {};

  app.post("/api/upload", upload.single("file"), async (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    try {
      const zip = new AdmZip(req.file.buffer);
      const documentXml = zip.readAsText("word/document.xml");
      const result = await parseStringPromise(documentXml);

      // Extract text for integrity hash
      const paragraphs = result["w:document"]["w:body"][0]["w:p"] || [];
      let fullText = "";
      const ast: any[] = [];
      let blockCounter = 0;

      paragraphs.forEach((p: any) => {
        const pPr = p["w:pPr"] ? p["w:pPr"][0] : {};
        const style = pPr["w:pStyle"] ? pPr["w:pStyle"][0].$["w:val"] : "Normal";
        const alignment = pPr["w:jc"] ? pPr["w:jc"][0].$["w:val"] : "left";
        
        const runs = p["w:r"] || [];
        let currentBlockText = "";

        const addBlock = (text: string) => {
          if (!text && currentBlockText === "") return;
          const id = `b-${blockCounter++}`;
          
          // Detect if it's a list item
          const bulletMatch = text.match(/^[\s]*[•\-\*][\s]+(.*)/) || text.match(/^[\s]*([0-9]+\.)[\s]+(.*)/);
          const isList = !!bulletMatch;
          const cleanText = isList ? bulletMatch[bulletMatch.length - 1] : text;
          
          ast.push({
            id,
            text: cleanText || currentBlockText,
            type: "paragraph",
            pPr: {
              jc: alignment === 'both' ? 'both' : alignment,
              spacing: { before: 0, after: 12 },
              lineHeight: 1.15,
              numPr: isList ? {
                ilvl: 0,
                numId: bulletMatch[1]?.includes('.') ? 1 : 2, // 1 for numbered, 2 for bullet
                bulletChar: bulletMatch[1]?.includes('.') ? null : '•'
              } : null
            },
            rPr: {
              b: false,
              i: false,
              u: false,
              color: null, // null means use brand default
              highlight: null,
              sz: 24,
            },
            properties: { 
              style: isList ? 'List Paragraph' : style, 
              alignment,
              bold: false,
              italic: false,
              underline: false,
              lineHeight: 1.15,
              spacingBefore: 0,
              spacingAfter: 12,
              color: null,
              highlight: null
            }
          });
          fullText += (cleanText || currentBlockText) + "\n";
          currentBlockText = "";
        };

        runs.forEach((r: any) => {
          // Handle text
          if (r["w:t"]) {
            const val = typeof r["w:t"][0] === "string" ? r["w:t"][0] : r["w:t"][0]._ || "";
            currentBlockText += val;
          }
          // Handle line breaks within a paragraph (w:br)
          if (r["w:br"]) {
            addBlock(currentBlockText);
          }
        });

        // Final block for the paragraph
        addBlock(currentBlockText);
      });

      const hash = crypto.createHash("sha256").update(fullText).digest("hex");
      const docId = crypto.randomUUID();

      // Detect features (MVP Simulation)
      const features = [
        { id: "FT-01", name: "Harmonisation des polices", detected: true, status: "proposed", description: "Plusieurs polices détectées (Calibri, Times)." },
        { id: "FT-02", name: "Harmonisation des tailles", detected: true, status: "proposed", description: "6 tailles de police différentes identifiées." },
        { id: "FT-06", name: "Stylisation des titres", detected: true, status: "proposed", description: "8 paragraphes identifiés comme titres potentiels." },
        { id: "FT-15", name: "Gel des champs Word", detected: true, status: "accepted", description: "Champs TOC et PAGEREF protégés." },
      ];

      documents[docId] = {
        id: docId,
        name: req.file.originalname,
        ast,
        hash,
        features,
        originalText: fullText
      };

      res.json(documents[docId]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to parse document" });
    }
  });

  app.post("/api/format", async (req, res) => {
    const { docId, acceptedFeatures, intention } = req.body;
    const doc = documents[docId];
    if (!doc) return res.status(404).json({ error: "Document not found" });

    // In a real app, we'd call Gemini here. 
    // For this prototype, we simulate the formatting instructions.
    const instructions = doc.ast.map((item: any) => {
      if (item.text.length > 0 && item.text.length < 50 && !item.text.endsWith(".")) {
         return { id: item.id, action: "set_style", value: "Heading 1" };
      }
      return null;
    }).filter(Boolean);

    res.json({ instructions, status: "success" });
  });

  // --- Vite Integration ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
