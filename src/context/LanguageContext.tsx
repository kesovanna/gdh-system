"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

type Language = "EN" | "KH";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: any; // Translation object
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  EN: {
    // Navigation & General
    appTitle: "GDH System Management Web App",
    appSubtitle: "General Department of Housing",
    dashboard: "Dashboard",
    adminWorkflow: "Admin Workflow",
    landConcessions: "Land Concessions",
    housingDev: "Housing Dev",
    housingFund: "Housing Fund",
    security: "Security & Access",
    compliance: "Compliance",
    userRoles: "User Roles",
    searchPlaceholder: "Search resources...",
    generateReport: "Generate Report",
    viewAll: "View All",
    viewHistory: "View History",
    
    // Dashboard Stats
    dashboardOverview: "Dashboard Overview",
    monitoringSubtitle: "Monitoring core modules and real-time development metrics.",
    
    adminTitle: "Admin Workflow",
    adminSubtitle: "Public Services & E-Docs",
    adminStat: "1,116",
    adminSubStat: "92% Clearance Rate",
    
    landTitle: "Land Concessions",
    landSubtitle: "Social & Economic Land",
    landStat: "1.35M Ha",
    landSubStat: "LASED III - Phase 2",
    
    housingTitle: "Technical & Housing",
    housingSubtitle: "Happy Habitats Projects",
    housingStat: "42 Active",
    housingSubStat: "12,400 Units Total",
    
    fundTitle: "Housing Fund",
    fundSubtitle: "Credit & International Aid",
    fundStat: "$500M",
    fundSubStat: "Target Rate: 5%",
    
    // Tables
    recentWorkflows: "Recent Document Workflows",
    workflowDesc: "Documents pending departmental approval",
    docTitle: "Document Title",
    department: "Department",
    status: "Status",
    priority: "Priority",
    
    mortgageTracking: "Mortgage & Fund Tracking",
    mortgageDesc: "Real-time ledger and international aid flows",
    txnEntity: "Transaction / Entity",
    amount: "Amount",
    interest: "Interest",
    
    // Statuses
    pending: "Pending",
    approved: "Approved",
    review: "Review",
    completed: "Completed",
    processing: "Processing",
    rejected: "Rejected",
    high: "High",
    medium: "Medium",
    low: "Low"
  },
  KH: {
    // Navigation & General
    appTitle: "ប្រព័ន្ធគ្រប់គ្រងអគ្គនាយកដ្ឋានលំនៅឋាន",
    appSubtitle: "ក្រសួងរៀបចំដែនដី នគរូបនីយកម្ម និងសំណង់",
    dashboard: "ទំព័រដើម",
    adminWorkflow: "ការងារចរន្តការរដ្ឋបាល",
    landConcessions: "សម្បទានដីសង្គម និងសេដ្ឋកិច្ច",
    housingDev: "ការងារបច្ចេកទេស និងលំនៅឋាន",
    housingFund: "មូលនិធិលំនៅឋាន និងឥណទាន",
    security: "សន្តិសុខ និងការអនុវត្ត",
    compliance: "ការអនុលោមភាព",
    userRoles: "តួនាទីអ្នកប្រើប្រាស់",
    searchPlaceholder: "ស្វែងរកធនធាន...",
    generateReport: "បង្កើតរបាយការណ៍",
    viewAll: "មើលទាំងអស់",
    viewHistory: "មើលប្រវត្តិ",
    
    // Dashboard Stats
    dashboardOverview: "ទិដ្ឋភាពទូទៅនៃប្រព័ន្ធ",
    monitoringSubtitle: "ការត្រួតពិនិត្យម៉ូឌុលស្នូល និងរង្វាស់នៃការអភិវឌ្ឍន៍ជាក់ស្តែង។",
    
    adminTitle: "ការងារចរន្តការរដ្ឋបាល",
    adminSubtitle: "សេវាសាធារណៈ និងឯកសារ",
    adminStat: "១,១១៦",
    adminSubStat: "អត្រាសម្រេច ៩២%",
    
    landTitle: "សម្បទានដីសង្គម និងសេដ្ឋកិច្ច",
    landSubtitle: "ការបែងចែកដីធ្លី",
    landStat: "១.៣៥M ហិកតា",
    landSubStat: "គម្រោង LASED III",
    
    housingTitle: "ការងារបច្ចេកទេស និងលំនៅឋាន",
    housingSubtitle: "គម្រោងទ្រនំសុភមង្គល",
    housingStat: "៤២ គម្រោង",
    housingSubStat: "សរុប ១២,៤០០ ខ្នង",
    
    fundTitle: "មូលនិធិលំនៅឋាន និងឥណទាន",
    fundSubtitle: "ហិរញ្ញប្បទានអន្តរជាតិ",
    fundStat: "៥០០ លានដុល្លារ",
    fundSubStat: "អត្រាការប្រាក់ ៥%",
    
    // Tables
    recentWorkflows: "ចរន្តការឯកសារថ្មីៗ",
    workflowDesc: "ឯកសារដែលកំពុងរង់ចាំការអនុម័តពីនាយកដ្ឋាន",
    docTitle: "ចំណងជើងឯកសារ",
    department: "នាយកដ្ឋាន",
    status: "ស្ថានភាព",
    priority: "អាទិភាព",
    
    mortgageTracking: "ការតាមដានឥណទាន និងមូលនិធិ",
    mortgageDesc: "បញ្ជីហិរញ្ញវត្ថុជាក់ស្តែង និងលំហូរជំនួយអន្តរជាតិ",
    txnEntity: "ប្រតិបត្តិការ / អង្គភាព",
    amount: "ចំនួនទឹកប្រាក់",
    interest: "ការប្រាក់",
    
    // Statuses
    pending: "កំពុងរង់ចាំ",
    approved: "បានអនុម័ត",
    review: "ត្រួតពិនិត្យ",
    completed: "រួចរាល់",
    processing: "កំពុងដំណើរការ",
    rejected: "បដិសេធ",
    high: "ខ្ពស់",
    medium: "មធ្យម",
    low: "ទាប"
  }
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Language>("KH"); // Default to Khmer as requested

  const value = {
    lang,
    setLang,
    t: translations[lang]
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
