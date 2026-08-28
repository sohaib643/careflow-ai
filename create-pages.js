import fs from 'fs';
import path from 'path';

const pages = [
  'Dashboard', 'Patients', 'Doctors', 'Appointments',
  'Departments', 'MedicalRecords', 'Prescriptions',
  'Reports', 'Analytics', 'AIAssistant', 'Settings'
];

const dirs = [
  'src/components/layout',
  'src/components/ui',
  'src/pages',
  'src/routes',
  'src/hooks',
  'src/lib',
  'src/types'
];

dirs.forEach(dir => {
  fs.mkdirSync(path.join(process.cwd(), dir), { recursive: true });
});

pages.forEach(page => {
  const content = `import React from 'react';

export function ${page}() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">${page.replace(/([A-Z])/g, ' $1').trim()}</h1>
      <p className="mt-4 text-gray-500">Placeholder page for ${page.replace(/([A-Z])/g, ' $1').trim()}.</p>
    </div>
  );
}
`;
  fs.writeFileSync(path.join(process.cwd(), `src/pages/${page}.tsx`), content);
});
