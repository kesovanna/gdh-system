"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

export default function HousingFundPage() {
  const { t } = useLanguage();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">{t.housingFund}</h1>
      <p className="mt-4 text-slate-500">
        Placeholder for Housing Fund and Credit/Mortgage Management.
      </p>
    </div>
  );
}
