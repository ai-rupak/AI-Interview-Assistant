// src/components/resume-upload.tsx
import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { FileText, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface ResumeData {
  name?: string;
  email?: string;
  phone?: string;
  rawText?: string;
}

export const ResumeUpload = ({ onExtract }: { onExtract: (data: ResumeData) => void }) => {
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    let textContent = "";

    try {
      if (file.type === "application/pdf") {
        // Parse PDF
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const text = await page.getTextContent();
          textContent += text.items.map((s: any) => s.str).join(" ") + "\n";
        }
      } else if (
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        // Parse DOCX
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        textContent = result.value;
      } else {
        alert("Please upload PDF or DOCX only!");
        setLoading(false);
        return;
      }

      // Extract fields with regex
      const emailMatch = textContent.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/);
      const phoneMatch = textContent.match(/(\+?\d{1,3}[-.\s]?)?\d{10}/);
      const nameMatch = textContent.split("\n")[0]?.trim(); // crude: assume first line = name

      const extracted: ResumeData = {
        name: nameMatch,
        email: emailMatch?.[0],
        phone: phoneMatch?.[0],
        rawText: textContent,
      };

      onExtract(extracted);
    } catch (err) {
      console.error("Resume parsing failed:", err);
      alert("Could not parse resume. Try another file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    
        <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Upload Resume
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <Upload className="w-6 h-6 mx-auto mb-4 text-gray-400" />
          <label htmlFor="resume-upload" className="cursor-pointer">
            <span className="text-sm text-gray-600">
              Click to upload PDF or DOCX file
            </span>
      <Input type="file" accept=".pdf,.docx" onChange={handleFileUpload} disabled={loading} className="" id="resume-upload"/>
      {loading && <p className="text-gray-500">Processing resume...</p>}
      {/* <Button disabled={loading}>Upload Resume</Button> */}
      </label>
          {loading && <p className="mt-2 text-sm text-blue-600">Processing...</p>}
        </div>
      </CardContent>
    </Card>
    
  );
};
