"use client";

import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/context/LanguageContext";

interface ExportButtonProps {
  data: any[];
  filename: string;
}

export function ExportButton({ data, filename }: ExportButtonProps) {
  const { lang } = useLanguage();
  const [isExporting, setIsExporting] = useState(false);

  const exportToExcel = () => {
    setIsExporting(true);
    try {
      // Map data to bilingual headers
      const formattedData = data.map(item => ({
        "Reference / លេខយោង": item.concessionRef,
        "Beneficiary / អ្នកទទួលផល": lang === "KH" ? item.beneficiary.fullNameKh : item.beneficiary.fullNameEn,
        "ID Number / អត្តសញ្ញាណប័ណ្ណ": item.identityNumber,
        "Location / ទីតាំង": item.location,
        "Area / ផ្ទៃដី (Ha)": Number(item.areaHectares).toFixed(4),
        "Status / ស្ថានភាព": item.status,
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "GDH_Data");
      XLSX.writeFile(workbook, `${filename}_${new Date().getTime()}.xlsx`);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      
      // Font Handling Note: 
      // For production, you must add a Base64 Khmer font using doc.addFileToVFS and doc.addFont
      // doc.addFileToVFS("KhmerOS.ttf", KHMER_FONT_BASE64);
      // doc.addFont("KhmerOS.ttf", "KhmerOS", "normal");
      // doc.setFont("KhmerOS");

      const headers = [
        ["Ref #", "Beneficiary", "ID Card", "Location", "Area", "Status"]
      ];

      const body = data.map(item => [
        item.concessionRef,
        lang === "KH" ? item.beneficiary.fullNameKh : item.beneficiary.fullNameEn,
        item.identityNumber,
        item.location,
        Number(item.areaHectares).toFixed(4),
        item.status
      ]);

      autoTable(doc, {
        head: headers,
        body: body,
        theme: 'grid',
        headStyles: { fillStyle: 'DFDFDF', textColor: 0, fontStyle: 'bold' },
        // styles: { font: "KhmerOS" }, // Enable this once font is added
      });

      doc.save(`${filename}_${new Date().getTime()}.pdf`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 h-9 border-slate-200 shadow-sm" disabled={isExporting}>
          {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {lang === "KH" ? "ទាញយកទិន្នន័យ" : "Export Data"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={exportToExcel} className="gap-2 cursor-pointer">
          <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
          <span>Excel (XLSX)</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToPDF} className="gap-2 cursor-pointer">
          <FileText className="h-4 w-4 text-red-600" />
          <span>PDF Report</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
