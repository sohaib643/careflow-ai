const fs = require('fs');
let code = fs.readFileSync('final_e2e_test.js', 'utf8');

const bad1 = "\\`Dashboard patient count didn't increment. Initial: \\${initialPatients}, New: \\${newPatients}\\`";
const fix1 = "'Dashboard patient count failed'";

const bad2 = "\\`Dashboard doctor count didn't increment. Initial: \\${initialDoctors}, New: \\${newDoctors}\\`";
const fix2 = "'Dashboard doctor count failed'";

const bad3 = "\\`/api/reports/\\${cleanupIds.rep}\\`";
const bad4 = "\\`/api/prescriptions/\\${cleanupIds.pr}\\`";
const bad5 = "\\`/api/medical-records/\\${cleanupIds.mr}\\`";
const bad6 = "\\`/api/appointments/\\${cleanupIds.apt}\\`";
const bad7 = "\\`/api/patients/\\${cleanupIds.pt}\\`";
const bad8 = "\\`/api/doctors/\\${cleanupIds.doc}\\`";
const bad9 = "\\`/api/departments/\\${cleanupIds.dept}\\`";

code = code.replace(bad1, fix1);
code = code.replace(bad2, fix2);
code = code.replace(bad3, "'/api/reports/' + cleanupIds.rep");
code = code.replace(bad4, "'/api/prescriptions/' + cleanupIds.pr");
code = code.replace(bad5, "'/api/medical-records/' + cleanupIds.mr");
code = code.replace(bad6, "'/api/appointments/' + cleanupIds.apt");
code = code.replace(bad7, "'/api/patients/' + cleanupIds.pt");
code = code.replace(bad8, "'/api/doctors/' + cleanupIds.doc");
code = code.replace(bad9, "'/api/departments/' + cleanupIds.dept");

fs.writeFileSync('final_e2e_test.js', code);
