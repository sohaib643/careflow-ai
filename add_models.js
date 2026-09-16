const fs = require('fs');
const models = \
model NursingNote {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  patientId      String
  patient        Patient       @relation(fields: [patientId], references: [id])
  nurseId        String
  nurse          User          @relation(fields: [nurseId], references: [id])
  noteType       String
  content        String
  vitals         Json?
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

model EmergencyCase {
  id               String        @id @default(uuid())
  organizationId   String?
  organization     Organization? @relation(fields: [organizationId], references: [id])
  patientId        String
  patient          Patient       @relation(fields: [patientId], references: [id])
  doctorId         String?
  doctor           Doctor?       @relation(fields: [doctorId], references: [id])
  triagePriority   TriagePriority
  chiefComplaint   String
  status           EmergencyStatus @default(Active)
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
}

model Supplier {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  name           String
  contactPerson  String?
  email          String?
  phone          String?
  address        String?
  status         String        @default("Active")
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  purchaseOrders PurchaseOrder[]
}

model PurchaseOrder {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  supplierId     String
  supplier       Supplier      @relation(fields: [supplierId], references: [id])
  orderDate      DateTime      @default(now())
  expectedDate   DateTime?
  status         PurchaseOrderStatus @default(Draft)
  totalAmount    Float         @default(0)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  items          PurchaseOrderItem[]
}

model PurchaseOrderItem {
  id              String        @id @default(uuid())
  purchaseOrderId String
  purchaseOrder   PurchaseOrder @relation(fields: [purchaseOrderId], references: [id])
  medicineId      String
  medicine        Medicine      @relation(fields: [medicineId], references: [id])
  quantity        Int
  unitCost        Float
  totalCost       Float
}

model RadiologyOrder {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  patientId      String
  patient        Patient       @relation(fields: [patientId], references: [id])
  doctorId       String
  doctor         Doctor        @relation(fields: [doctorId], references: [id])
  orderDate      DateTime      @default(now())
  modality       RadiologyModality
  bodyPart       String
  status         RadiologyStatus @default(Pending)
  notes          String?
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  results        RadiologyResult[]
}

model RadiologyResult {
  id               String        @id @default(uuid())
  radiologyOrderId String
  radiologyOrder   RadiologyOrder @relation(fields: [radiologyOrderId], references: [id])
  report           String
  findings         String?
  attachments      Json?
  status           RadiologyStatus @default(Reported)
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
}

model PatientInsurance {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  patientId      String
  patient        Patient       @relation(fields: [patientId], references: [id])
  provider       String
  policyNumber   String
  coverageLimit  Float?
  expiryDate     DateTime?
  status         String        @default("Active")
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

model Expense {
  id             String        @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id])
  amount         Float
  date           DateTime      @default(now())
  category       ExpenseCategory
  description    String?
  recordedById   String
  recordedBy     User          @relation(fields: [recordedById], references: [id])
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

enum TriagePriority {
  Critical
  High
  Medium
  Low
}

enum EmergencyStatus {
  Active
  Stabilized
  Discharged
  Admitted
}

enum PurchaseOrderStatus {
  Draft
  Ordered
  Received
  Cancelled
}

enum RadiologyStatus {
  Pending
  Scheduled
  Performed
  Reported
  Cancelled
}

enum RadiologyModality {
  XRay
  MRI
  CT
  Ultrasound
  Other
}

enum ExpenseCategory {
  Salary
  Supplies
  Utilities
  Pharmacy
  Laboratory
  Maintenance
  Other
}
\;
fs.appendFileSync('prisma/schema.prisma', '\n' + models);
console.log('Added!');
