const fs = require('fs');
const pages = ['Emergency', 'Nursing', 'Suppliers', 'Radiology', 'Expenses', 'Insurance', 'Users', 'AuditLogs', 'Laboratory', 'Billing'];

pages.forEach(page => {
  const code = \import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter } from 'lucide-react';

export const \ = () => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">\ Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage \ workflows and records.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Record
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        <div className="p-8 text-center text-gray-500">
          <div className="animate-pulse">Loading data...</div>
        </div>
      </div>
    </div>
  );
};
\;
  fs.writeFileSync(\src/pages/\.tsx\, code);
});
console.log("Pages generated!");
