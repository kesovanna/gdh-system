import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Map, Home, DollarSign, Activity } from "lucide-react";

export default function AdministrativeDashboard() {
  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            អគ្គនាយកដ្ឋានលំនៅឋាន
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            ក្រសួងរៀបចំដែនដី នគរូបនីយកម្ម និងសំណង់
          </p>
        </div>
        <div className="flex items-center space-x-4">
           {/* Language Toggle Placeholder */}
           <button className="text-sm font-medium text-slate-600 bg-white px-3 py-1.5 rounded-md shadow-sm border hover:bg-slate-50 transition-colors">
             🌐 KH / EN
           </button>
        </div>
      </div>

      {/* Core Modules Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Module 1: Admin Workflow */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">
              Admin Workflow<br/>
              <span className="text-xs text-slate-500 font-normal">ការងារចរន្តការរដ្ឋបាល</span>
            </CardTitle>
            <div className="p-2 bg-blue-50 rounded-lg">
              <FileText className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,116</div>
            <p className="text-xs text-slate-500 mt-1">Public Services Managed</p>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-blue-600 w-[75%]"></div>
            </div>
          </CardContent>
        </Card>

        {/* Module 2: Land Concessions */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">
              Land Concessions<br/>
              <span className="text-xs text-slate-500 font-normal">សម្បទានដីសង្គម</span>
            </CardTitle>
            <div className="p-2 bg-green-50 rounded-lg">
              <Map className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.35M</div>
            <p className="text-xs text-slate-500 mt-1">Hectares Allocated</p>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-green-600 w-[50%]"></div>
            </div>
          </CardContent>
        </Card>

        {/* Module 3: Housing Development */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">
              Housing & Technical<br/>
              <span className="text-xs text-slate-500 font-normal">អភិវឌ្ឍលំនៅឋាន</span>
            </CardTitle>
            <div className="p-2 bg-orange-50 rounded-lg">
              <Home className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <p className="text-xs text-slate-500 mt-1">Active Projects (ទ្រនំសុភមង្គល)</p>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-orange-600 w-[66%]"></div>
            </div>
          </CardContent>
        </Card>

        {/* Module 4: Housing Fund */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">
              Housing Fund<br/>
              <span className="text-xs text-slate-500 font-normal">មូលនិធិលំនៅឋាន</span>
            </CardTitle>
            <div className="p-2 bg-purple-50 rounded-lg">
              <DollarSign className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$500M</div>
            <p className="text-xs text-slate-500 mt-1">UNOPS & AIIB Funding</p>
            <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-purple-600 w-[100%]"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Activity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Recent Workflows */}
         <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Document Workflows</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                  <div className="flex items-center space-x-3">
                    <div className="bg-slate-50 p-2 rounded-full">
                      <Activity className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Decree Approval #{i}042</p>
                      <p className="text-xs text-slate-500">Pending Review - ឯកសារច្បាប់</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
         </Card>

         {/* Mortgage Tracking */}
         <Card>
          <CardHeader>
            <CardTitle className="text-lg">Low-Interest Mortgage Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                  <div className="flex items-center space-x-3">
                    <div className="bg-slate-50 p-2 rounded-full">
                      <Users className="h-4 w-4 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Application KH-{i}89</p>
                      <p className="text-xs text-slate-500">5% Annual Interest (អត្រាការប្រាក់ ៥%)</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-full">
                    Approved
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
         </Card>
      </div>
    </div>
  );
}