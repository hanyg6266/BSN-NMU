"use client";

import {
  BookOpen,
  Calculator,
  ChevronDown,
  GraduationCap,
  ListChecks,
  Mail,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Status = "active" | "withdrawn" | "noncredit" | "incomplete";
type AppMode = "preset" | "custom" | "first50";

type Subject = {
  id: string;
  code: string;
  title: string;
  theoryCredits: number;
  labCredits: number;
  clinicalCredits: number;
  theoryMarks: number;
  labMarks: number;
  clinicalMarks: number;
  firstAggregate: number;
  plannedFinalMarks: number;
  status: Status;
};

type SemesterPreset = {
  label: string;
  totalCredits: number;
  subjects: Omit<
    Subject,
    "id" | "theoryMarks" | "labMarks" | "clinicalMarks" | "firstAggregate" | "plannedFinalMarks" | "status"
  >[];
};

type PresetSubjectInput = [string, string, number, number, number];

type PriorSemester = {
  id: string;
  label: string;
  credits: number;
  gpa: number;
};

type First50Component = {
  id: string;
  label: string;
  obtained: number;
  total: number;
};

const DEFAULT_MARK = 78;
const DEFAULT_FIRST_AGGREGATE = 39;
const DEFAULT_FINAL_MARKS = 39;

const semesterPresets: SemesterPreset[] = [
  {
    label: "1st Semester",
    totalCredits: 21,
    subjects: makePresetSubjects([
      ["BSN-00101", "Arts and Humanities", 2, 0, 0],
      ["BSN-00102", "Natural Sciences", 2, 1, 0],
      ["BSN-00103", "Functional English", 3, 0, 0],
      ["BSN-00104", "Ideology and Constitution of Pakistan", 2, 0, 0],
      ["BSN-00105", "Quantitative Reasoning I", 3, 0, 0],
      ["BSN-00106", "Basic Anatomy", 3, 0, 0],
      ["BSN-00107", "Fundamental of Nursing-I", 2, 2, 0],
      ["BSN-00108", "PERLS 01", 1, 0, 0],
    ]),
  },
  {
    label: "2nd Semester",
    totalCredits: 22,
    subjects: makePresetSubjects([
      ["BSN-00201", "Social Sciences", 2, 0, 0],
      ["BSN-00202", "Expository Writing", 3, 0, 0],
      ["BSN-00203", "Quantitative Reasoning II", 3, 0, 0],
      ["BSN-00204", "Islamic Studies", 2, 0, 0],
      ["BSN-00205", "Basic Biochemistry", 3, 0, 0],
      ["BSN-00206", "Basic Physiology", 3, 0, 0],
      ["BSN-00207", "Fundamental of Nursing-II", 2, 0, 3],
      ["NCL", "Noncredit Clinical Training", 0, 0, 1],
      ["BSN-00208", "PERLS 02", 1, 0, 0],
    ]),
  },
  {
    label: "3rd Semester",
    totalCredits: 22,
    subjects: makePresetSubjects([
      ["BSN-00301", "General Pathology / Pathophysiology I", 3, 0, 0],
      ["BSN-00302", "ICT / Computer Sciences", 2, 1, 0],
      ["BSN-00303", "Civics and Community Engagement", 2, 0, 0],
      ["BSN-00304", "Entrepreneurship", 2, 0, 0],
      ["BSN-00305", "Adult Health Nursing-I", 2, 0, 2],
      ["BSN-00306", "Health Assessment-I", 1, 1, 0],
      ["BSN-00307", "Pharmacology-I", 2, 0, 0],
      ["BSN-00308", "Microbiology", 1, 0, 0],
      ["BSN-00309", "English Proficiency Course-1", 2, 0, 0],
      ["BSN-00310", "PERLS 03", 1, 0, 0],
    ]),
  },
  {
    label: "4th Semester",
    totalCredits: 20,
    subjects: makePresetSubjects([
      ["BSN-00401", "Special Pathology / Pathophysiology II", 3, 0, 0],
      ["BSN-00402", "Adult Health Nursing-II", 4, 0, 4],
      ["BSN-00403", "Health Assessment-II", 1, 1, 0],
      ["BSN-00404", "Pharmacology-II", 2, 0, 0],
      ["BSN-00405", "Developmental Psychology", 2, 0, 0],
      ["BSN-00406", "English Proficiency Course-2", 2, 0, 0],
      ["BSN-00407", "PERLS 04", 1, 0, 0],
    ]),
  },
  {
    label: "5th Semester",
    totalCredits: 19,
    subjects: makePresetSubjects([
      ["BSN-00501", "Pediatric Health Nursing-I", 2, 0, 2],
      ["BSN-00502", "Community Health Nursing I", 2, 0, 1],
      ["BSN-00503", "Reproductive Health", 2, 0, 3],
      ["BSN-00504", "Teaching/Learning: Principles/Practices", 3, 0, 0],
      ["BSN-00505", "Nursing Ethics", 1, 0, 0],
      ["BSN-00506", "English Proficiency Course-3", 2, 0, 0],
      ["BSN-00507", "PERLS 05", 1, 0, 0],
    ]),
  },
  {
    label: "6th Semester",
    totalCredits: 21,
    subjects: makePresetSubjects([
      ["BSN-00601", "Pediatric Health Nursing-II", 2, 0, 2],
      ["BSN-00602", "Mental Health Nursing", 3, 0, 3],
      ["BSN-00603", "Epidemiology", 2, 0, 0],
      ["BSN-00604", "Nursing Theories & Models", 2, 0, 0],
      ["BSN-00605", "Leadership/Management in Nursing", 2, 0, 1],
      ["BSN-00606", "Applied Nutrition", 1, 0, 0],
      ["BSN-00607", "English Proficiency Course-4", 2, 0, 0],
      ["BSN-00608", "PERLS 06", 1, 0, 0],
    ]),
  },
  {
    label: "7th Semester",
    totalCredits: 19,
    subjects: makePresetSubjects([
      ["BSN-00701", "Nursing Research", 3, 0, 0],
      ["BSN-00702", "Critical Nursing Care", 4, 0, 4],
      ["BSN-00703", "Diagnostic Procedures", 2, 0, 0],
      ["BSN-00704", "English Proficiency Course-5", 2, 0, 0],
      ["BSN-00705", "PERLS 07", 1, 0, 0],
      ["BSN-00706", "Internship / Field Experience", 0, 0, 3],
    ]),
  },
  {
    label: "8th Semester",
    totalCredits: 18,
    subjects: makePresetSubjects([
      ["BSN-00801", "Community Health Nursing-II", 2, 0, 3],
      ["BSN-00802", "Oncology and Palliative Care Nursing", 2, 0, 2],
      ["BSN-00803", "English Proficiency Course-6", 2, 0, 0],
      ["BSN-00804", "PERLS 08", 1, 0, 0],
      ["BSN-00805", "Arabic Language Course", 2, 1, 0],
      ["BSN-00806", "Capstone Project", 3, 0, 0],
    ]),
  },
];

const gradePointsByMark = new Map<number, number>([
  [84, 3.9],
  [83, 3.8],
  [82, 3.7],
  [81, 3.6],
  [80, 3.5],
  [79, 3.4],
  [78, 3.4],
  [77, 3.3],
  [76, 3.3],
  [75, 3.2],
  [74, 3.2],
  [73, 3.1],
  [72, 3.0],
  [71, 2.9],
  [70, 2.8],
  [69, 2.7],
  [68, 2.6],
  [67, 2.5],
  [66, 2.5],
  [65, 2.4],
  [64, 2.4],
  [63, 2.3],
  [62, 2.2],
  [61, 2.1],
  [60, 2.0],
  [59, 1.9],
  [58, 1.8],
  [57, 1.7],
  [56, 1.6],
  [55, 1.5],
  [54, 1.4],
  [53, 1.3],
  [52, 1.2],
  [51, 1.1],
  [50, 1.0],
]);

function toPresetSubject([
  code,
  title,
  theoryCredits,
  labCredits,
  clinicalCredits,
]: PresetSubjectInput) {
  return { code, title, theoryCredits, labCredits, clinicalCredits };
}

function makePresetSubjects(subjects: PresetSubjectInput[]) {
  return subjects.map(toPresetSubject);
}

function uid(prefix = "subject") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function withMarks(
  subject: SemesterPreset["subjects"][number],
  index: number,
): Subject {
  return {
    ...subject,
    id: uid(`${subject.code || "custom"}-${index}`),
    theoryMarks: DEFAULT_MARK,
    labMarks: subject.labCredits > 0 ? DEFAULT_MARK : 0,
    clinicalMarks: subject.clinicalCredits > 0 ? DEFAULT_MARK : 0,
    firstAggregate: DEFAULT_FIRST_AGGREGATE,
    plannedFinalMarks: DEFAULT_FINAL_MARKS,
    status: subject.code === "NCL" ? "noncredit" : "active",
  };
}

function customSubject(index: number): Subject {
  return {
    id: uid(`custom-${index}`),
    code: "",
    title: `Subject ${index + 1}`,
    theoryCredits: 3,
    labCredits: 0,
    clinicalCredits: 0,
    theoryMarks: DEFAULT_MARK,
    labMarks: 0,
    clinicalMarks: 0,
    firstAggregate: DEFAULT_FIRST_AGGREGATE,
    plannedFinalMarks: DEFAULT_FINAL_MARKS,
    status: "active",
  };
}

function defaultFirst50Components(): First50Component[] {
  return [
    { id: uid("first50"), label: "Midterm / send-up", obtained: 28, total: 40 },
    { id: uid("first50"), label: "Quiz / test", obtained: 8, total: 10 },
    { id: uid("first50"), label: "Assignment / presentation", obtained: 8, total: 10 },
    { id: uid("first50"), label: "Attendance / professionalism", obtained: 4, total: 5 },
  ];
}

function clampNumber(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function normalizeFirst50Component(component: First50Component, index: number): First50Component {
  const total = clampNumber(Number(component.total), 0, 500);
  return {
    id: component.id || uid(`first50-${index}`),
    label: component.label?.trim() ? component.label : `Component ${index + 1}`,
    total,
    obtained: clampNumber(Number(component.obtained), 0, total || 500),
  };
}

function normalizeFirst50Components(components: First50Component[] | undefined) {
  if (!Array.isArray(components) || components.length === 0) return defaultFirst50Components();
  return components.map(normalizeFirst50Component);
}

function first50AggregateFromComponents(components: First50Component[]) {
  const usable = components.filter((component) => component.total > 0);
  const total = usable.reduce((sum, component) => sum + component.total, 0);
  const obtained = usable.reduce((sum, component) => sum + clampNumber(component.obtained, 0, component.total), 0);
  return total > 0 ? clampNumber((obtained / total) * 50, 0, 50) : 0;
}

function roundedMark(mark: number) {
  return clampNumber(Math.floor(mark + 0.5), 0, 100);
}

function gradePointForMark(mark: number) {
  const rounded = roundedMark(mark);
  if (rounded >= 85) return 4.0;
  if (rounded <= 49) return 0.0;
  return gradePointsByMark.get(rounded) ?? 0;
}

function letterForMark(mark: number) {
  const rounded = roundedMark(mark);
  if (rounded >= 85) return "A";
  if (rounded >= 72) return "B";
  if (rounded >= 60) return "C";
  if (rounded >= 50) return "D";
  return "F";
}

function totalCredits(subject: Subject) {
  return subject.theoryCredits + subject.labCredits + subject.clinicalCredits;
}

function weightedMark(subject: Subject) {
  const credits = totalCredits(subject);
  if (credits === 0) return 0;
  const sum =
    subject.theoryCredits * subject.theoryMarks +
    subject.labCredits * subject.labMarks +
    subject.clinicalCredits * subject.clinicalMarks;
  return sum / credits;
}

function normalizeSubject(subject: Subject, index: number): Subject {
  const normalized = {
    ...subject,
    id: subject.id || uid(`subject-${index}`),
    code: subject.code ?? "",
    title: subject.title?.trim() ? subject.title : `Subject ${index + 1}`,
    theoryCredits: clampNumber(Number(subject.theoryCredits), 0, 12),
    labCredits: clampNumber(Number(subject.labCredits), 0, 12),
    clinicalCredits: clampNumber(Number(subject.clinicalCredits), 0, 12),
    theoryMarks: clampNumber(Number(subject.theoryMarks), 0, 100),
    labMarks: clampNumber(Number(subject.labMarks), 0, 100),
    clinicalMarks: clampNumber(Number(subject.clinicalMarks), 0, 100),
    status: subject.status ?? "active",
  };
  const fallbackFirst = clampNumber(Math.round(weightedMark(normalized) / 2), 0, 50);

  return {
    ...normalized,
    firstAggregate:
      typeof subject.firstAggregate === "number"
        ? clampNumber(subject.firstAggregate, 0, 50)
        : fallbackFirst,
    plannedFinalMarks:
      typeof subject.plannedFinalMarks === "number"
        ? clampNumber(subject.plannedFinalMarks, 0, 50)
        : fallbackFirst,
  };
}

function subjectSummary(subject: Subject) {
  const credits = totalCredits(subject);
  const mark = weightedMark(subject);
  const excluded = subject.status !== "active" || credits === 0;
  const point = excluded ? 0 : gradePointForMark(mark);
  const gradePoints = excluded ? 0 : point * credits;

  return {
    credits,
    mark,
    rounded: roundedMark(mark),
    point,
    grade: excluded
      ? subject.status === "withdrawn"
        ? "W"
        : subject.status === "incomplete"
          ? "I"
          : "P"
      : letterForMark(mark),
    gradePoints,
    excluded,
  };
}

type FinalPlanItem = {
  subjectId: string;
  requiredFinal: number | null;
  projectedTotal: number;
  point: number;
};

type FinalPlan = {
  possible: boolean;
  projectedGpa: number;
  balancedFinal: number | null;
  items: FinalPlanItem[];
};

function examTotalMark(subject: Subject, finalMarks = subject.plannedFinalMarks) {
  return clampNumber(subject.firstAggregate + finalMarks, 0, 100);
}

function projectedSubjectSummary(subject: Subject) {
  const credits = totalCredits(subject);
  const excluded = subject.status !== "active" || credits === 0;
  const mark = examTotalMark(subject);
  const point = excluded ? 0 : gradePointForMark(mark);

  return {
    credits,
    mark,
    rounded: roundedMark(mark),
    point,
    gradePoints: excluded ? 0 : point * credits,
    excluded,
  };
}

function findBalancedFinal(subjects: Subject[], targetGpa: number) {
  const activeSubjects = subjects.filter((subject) => subject.status === "active" && totalCredits(subject) > 0);
  const credits = activeSubjects.reduce((sum, subject) => sum + totalCredits(subject), 0);
  if (credits === 0) return null;

  for (let finalMarks = 0; finalMarks <= 50; finalMarks += 1) {
    const points = activeSubjects.reduce((sum, subject) => {
      return sum + gradePointForMark(examTotalMark(subject, finalMarks)) * totalCredits(subject);
    }, 0);
    if (points / credits >= targetGpa) return finalMarks;
  }

  return null;
}

function buildFinalPlan(subjects: Subject[], targetGpa: number): FinalPlan {
  const activeSubjects = subjects.filter((subject) => subject.status === "active" && totalCredits(subject) > 0);
  const credits = activeSubjects.reduce((sum, subject) => sum + totalCredits(subject), 0);
  const projectedPoints = activeSubjects.reduce((sum, subject) => {
    return sum + projectedSubjectSummary(subject).gradePoints;
  }, 0);
  const projectedGpa = credits > 0 ? projectedPoints / credits : 0;
  const balancedFinal = findBalancedFinal(activeSubjects, targetGpa);

  if (credits === 0) {
    return {
      possible: false,
      projectedGpa: 0,
      balancedFinal: null,
      items: [],
    };
  }

  if (balancedFinal === null) {
    return {
      possible: false,
      projectedGpa,
      balancedFinal,
      items: activeSubjects.map((subject) => ({
        subjectId: subject.id,
        requiredFinal: null,
        projectedTotal: examTotalMark(subject, 50),
        point: gradePointForMark(examTotalMark(subject, 50)),
      })),
    };
  }

  return {
    possible: true,
    projectedGpa,
    balancedFinal,
    items: activeSubjects.map((subject) => {
      const projectedTotal = examTotalMark(subject, balancedFinal);
      return {
        subjectId: subject.id,
        requiredFinal: balancedFinal,
        projectedTotal,
        point: gradePointForMark(projectedTotal),
      };
    }),
  };
}

function formatNumber(value: number, digits = 2) {
  return value.toFixed(digits);
}

function formatMarks(value: number | null, suffix = "") {
  if (value === null || Number.isNaN(value)) return "Not possible";
  const rounded = Number.isInteger(value) ? value.toString() : value.toFixed(1);
  return `${rounded}${suffix}`;
}

export default function Home() {
  const assetBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";
  const [mode, setMode] = useState<AppMode>("preset");
  const [semesterIndex, setSemesterIndex] = useState(0);
  const [subjects, setSubjects] = useState<Subject[]>(() =>
    semesterPresets[0].subjects.map(withMarks),
  );
  const [subjectCount, setSubjectCount] = useState(8);
  const [first50SubjectId, setFirst50SubjectId] = useState("");
  const [first50Components, setFirst50Components] = useState<First50Component[]>(() =>
    defaultFirst50Components(),
  );
  const [previousCredits, setPreviousCredits] = useState(0);
  const [previousCgpa, setPreviousCgpa] = useState(0);
  const [targetCgpa, setTargetCgpa] = useState(3.2);
  const [targetSemesterGpa, setTargetSemesterGpa] = useState(3.2);
  const [priorSemesters, setPriorSemesters] = useState<PriorSemester[]>([
    { id: uid("prior"), label: "Previous semesters", credits: 0, gpa: 0 },
  ]);
  const [showScale, setShowScale] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem("bsn-gpa-studio");
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved) as {
          mode?: AppMode;
          semesterIndex?: number;
          subjects?: Subject[];
          subjectCount?: number;
          first50SubjectId?: string;
          first50Components?: First50Component[];
          previousCredits?: number;
          previousCgpa?: number;
          targetCgpa?: number;
          targetSemesterGpa?: number;
          priorSemesters?: PriorSemester[];
        };
        if (parsed.mode === "preset" || parsed.mode === "custom" || parsed.mode === "first50") {
          setMode(parsed.mode);
        }
        if (typeof parsed.semesterIndex === "number") setSemesterIndex(parsed.semesterIndex);
        if (Array.isArray(parsed.subjects) && parsed.subjects.length > 0) {
          setSubjects(parsed.subjects.map(normalizeSubject));
        }
        if (typeof parsed.subjectCount === "number") setSubjectCount(parsed.subjectCount);
        if (typeof parsed.first50SubjectId === "string") setFirst50SubjectId(parsed.first50SubjectId);
        if (Array.isArray(parsed.first50Components)) {
          setFirst50Components(normalizeFirst50Components(parsed.first50Components));
        }
        if (typeof parsed.previousCredits === "number") setPreviousCredits(parsed.previousCredits);
        if (typeof parsed.previousCgpa === "number") setPreviousCgpa(parsed.previousCgpa);
        if (typeof parsed.targetCgpa === "number") setTargetCgpa(parsed.targetCgpa);
        if (typeof parsed.targetSemesterGpa === "number") setTargetSemesterGpa(parsed.targetSemesterGpa);
        if (Array.isArray(parsed.priorSemesters) && parsed.priorSemesters.length > 0) {
          setPriorSemesters(parsed.priorSemesters);
        }
      } catch {
        window.localStorage.removeItem("bsn-gpa-studio");
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "bsn-gpa-studio",
      JSON.stringify({
        mode,
        semesterIndex,
        subjects,
        subjectCount,
        first50SubjectId,
        first50Components,
        previousCredits,
        previousCgpa,
        targetCgpa,
        targetSemesterGpa,
        priorSemesters,
      }),
    );
  }, [
    mode,
    semesterIndex,
    subjects,
    subjectCount,
    first50SubjectId,
    first50Components,
    previousCredits,
    previousCgpa,
    targetCgpa,
    targetSemesterGpa,
    priorSemesters,
  ]);

  const summaries = useMemo(() => subjects.map(subjectSummary), [subjects]);
  const currentCredits = summaries.reduce((sum, item) => sum + (item.excluded ? 0 : item.credits), 0);
  const currentGradePoints = summaries.reduce((sum, item) => sum + item.gradePoints, 0);
  const currentGpa = currentCredits > 0 ? currentGradePoints / currentCredits : 0;
  const activeSubjects = summaries.filter((item) => !item.excluded).length;
  const first50Subjects = useMemo(
    () => subjects.filter((subject) => subject.status === "active" && totalCredits(subject) > 0),
    [subjects],
  );
  const selectedFirst50Subject =
    first50Subjects.find((subject) => subject.id === first50SubjectId) ?? first50Subjects[0] ?? null;
  const calculatedFirst50 = first50AggregateFromComponents(first50Components);
  const first50ComponentTotal = first50Components.reduce((sum, component) => sum + component.total, 0);
  const first50ComponentObtained = first50Components.reduce(
    (sum, component) => sum + clampNumber(component.obtained, 0, component.total || 500),
    0,
  );
  const projectedExamSummaries = useMemo(() => subjects.map(projectedSubjectSummary), [subjects]);
  const projectedExamCredits = projectedExamSummaries.reduce((sum, item) => sum + (item.excluded ? 0 : item.credits), 0);
  const projectedExamPoints = projectedExamSummaries.reduce((sum, item) => sum + item.gradePoints, 0);
  const projectedSemesterGpa = projectedExamCredits > 0 ? projectedExamPoints / projectedExamCredits : 0;
  const firstAggregate = projectedExamCredits
    ? subjects.reduce((sum, subject) => {
        const credits = totalCredits(subject);
        return subject.status === "active" && credits > 0 ? sum + subject.firstAggregate * credits : sum;
      }, 0) / projectedExamCredits
    : 0;
  const finalPlan = useMemo(
    () => buildFinalPlan(subjects, targetSemesterGpa),
    [subjects, targetSemesterGpa],
  );
  const finalPlanItems = useMemo(
    () => new Map(finalPlan.items.map((item) => [item.subjectId, item])),
    [finalPlan],
  );
  const finalPlannerStatus = finalPlan.possible
    ? finalPlan.balancedFinal === null
      ? "Smart subject plan is ready"
      : `Balanced final needed: ${formatMarks(finalPlan.balancedFinal, "/50")} in each active subject`
    : "Target is not reachable with 50/50 finals";

  const detailedPriorCredits = priorSemesters.reduce((sum, item) => sum + item.credits, 0);
  const detailedPriorPoints = priorSemesters.reduce((sum, item) => sum + item.credits * item.gpa, 0);
  const simplePriorPoints = previousCredits * previousCgpa;
  const effectivePriorCredits = detailedPriorCredits > 0 ? detailedPriorCredits : previousCredits;
  const effectivePriorPoints = detailedPriorCredits > 0 ? detailedPriorPoints : simplePriorPoints;
  const liveCredits = mode === "first50" ? projectedExamCredits : currentCredits;
  const liveGradePoints = mode === "first50" ? projectedExamPoints : currentGradePoints;
  const liveSemesterGpa = mode === "first50" ? projectedSemesterGpa : currentGpa;
  const liveGpaLabel = mode === "first50" ? "Projected semester GPA" : "Estimated semester GPA";
  const cgpaCredits = effectivePriorCredits + liveCredits;
  const estimatedCgpa = cgpaCredits > 0 ? (effectivePriorPoints + liveGradePoints) / cgpaCredits : liveSemesterGpa;
  const neededGpa =
    liveCredits > 0
      ? (targetCgpa * (effectivePriorCredits + liveCredits) - effectivePriorPoints) / liveCredits
      : 0;

  const confidence = Math.min(100, Math.max(8, (liveSemesterGpa / 4) * 100));
  const targetStatus =
    neededGpa <= 0
      ? "Already above target"
      : neededGpa > 4
        ? "Target needs more than 4.00 this semester"
        : `${formatNumber(neededGpa)} semester GPA needed`;

  const updateSubject = (id: string, patch: Partial<Subject>) => {
    setSubjects((current) =>
      current.map((subject) => (subject.id === id ? { ...subject, ...patch } : subject)),
    );
  };

  const updateFirst50Component = (id: string, patch: Partial<First50Component>) => {
    setFirst50Components((current) =>
      current.map((component, index) =>
        component.id === id
          ? normalizeFirst50Component({ ...component, ...patch }, index)
          : component,
      ),
    );
  };

  const addFirst50Component = () => {
    setFirst50Components((current) => [
      ...current,
      { id: uid("first50"), label: `Component ${current.length + 1}`, obtained: 0, total: 10 },
    ]);
  };

  const removeFirst50Component = (id: string) => {
    setFirst50Components((current) => {
      if (current.length === 1) return current;
      return current.filter((component) => component.id !== id);
    });
  };

  const applyFirst50Aggregate = () => {
    if (!selectedFirst50Subject) return;
    updateSubject(selectedFirst50Subject.id, {
      firstAggregate: Number(calculatedFirst50.toFixed(1)),
    });
  };

  const applyPreset = (index: number) => {
    setMode("preset");
    setSemesterIndex(index);
    setSubjects(semesterPresets[index].subjects.map(withMarks));
    setSubjectCount(semesterPresets[index].subjects.length);
  };

  const resizeCustomSubjects = (nextCount: number) => {
    const count = clampNumber(Math.round(nextCount), 1, 14);
    setMode("custom");
    setSubjectCount(count);
    setSubjects((current) => {
      const next = current.slice(0, count);
      while (next.length < count) next.push(customSubject(next.length));
      return next.map((subject, index) => ({
        ...subject,
        title: subject.title.trim() ? subject.title : `Subject ${index + 1}`,
      }));
    });
  };

  const removeSubject = (id: string) => {
    setMode("custom");
    setSubjects((current) => {
      if (current.length === 1) return current;
      return current.filter((subject) => subject.id !== id);
    });
    setSubjectCount((current) => Math.max(1, current - 1));
  };

  const resetMarks = () => {
    setSubjects((current) =>
      current.map((subject) => ({
        ...subject,
        theoryMarks: subject.theoryCredits > 0 ? DEFAULT_MARK : 0,
        labMarks: subject.labCredits > 0 ? DEFAULT_MARK : 0,
        clinicalMarks: subject.clinicalCredits > 0 ? DEFAULT_MARK : 0,
        firstAggregate: DEFAULT_FIRST_AGGREGATE,
        plannedFinalMarks: DEFAULT_FINAL_MARKS,
        status: subject.code === "NCL" ? "noncredit" : "active",
      })),
    );
  };

  const addPriorSemester = () => {
    setPriorSemesters((current) => [
      ...current,
      { id: uid("prior"), label: `Semester ${current.length + 1}`, credits: 18, gpa: 3 },
    ]);
  };

  const gradeRows = [
    "85+ = 4.0 A",
    "84 = 3.9",
    "83 = 3.8",
    "82 = 3.7",
    "81 = 3.6",
    "80 = 3.5",
    "78-79 = 3.4",
    "76-77 = 3.3",
    "74-75 = 3.2",
    "72-73 = 3.0-3.1",
    "60-71 = 2.0-2.9",
    "50-59 = 1.0-1.9",
    "49 or below = 0.0 F",
  ];

  return (
    <main className="app-shell">
      <section className="top-band" aria-label="BS Nursing GPA studio">
        <div className="brand-line">
          <div className="brand-logo-wrap" aria-label="Nishtar Medical University logo">
            <div className="logo-orbit">
              <span className="orbit-ring orbit-ring-one" />
              <span className="orbit-ring orbit-ring-two" />
              <Image
                className="static-logo"
                src={`${assetBasePath}/nmu-logo-impression-clean.png`}
                alt="Nishtar Medical University logo"
                width={1207}
                height={1303}
                priority
              />
            </div>
          </div>
          <div className="brand-copy">
            <p className="eyebrow">NMU BS Nursing</p>
            <h1>GPA Studio</h1>
            <p>Semester GPA, CGPA, and final-marks planning in one clean workspace.</p>
          </div>
        </div>
        <div className="top-actions">
          <button className="ghost-button" type="button" onClick={() => setShowScale((value) => !value)}>
            <BookOpen size={17} />
            Scale
            <ChevronDown size={15} className={showScale ? "chevron open" : "chevron"} />
          </button>
          <button className="ghost-button" type="button" onClick={resetMarks}>
            <RotateCcw size={17} />
            Reset
          </button>
        </div>
      </section>

      <section className="workspace">
        <div className="calculator-panel">
          <div className="mode-tabs" role="tablist" aria-label="Calculator mode">
            <button
              className={mode === "preset" ? "mode-tab active" : "mode-tab"}
              type="button"
              onClick={() => applyPreset(semesterIndex)}
            >
              <GraduationCap size={17} />
              BSN semester
            </button>
            <button
              className={mode === "custom" ? "mode-tab active" : "mode-tab"}
              type="button"
              onClick={() => resizeCustomSubjects(subjectCount)}
            >
              <Calculator size={17} />
              Custom subjects
            </button>
            <button
              className={mode === "first50" ? "mode-tab active" : "mode-tab"}
              type="button"
              onClick={() => setMode("first50")}
            >
              <ListChecks size={17} />
              First 50%
            </button>
          </div>

          {mode !== "first50" && (
            <>
              {mode === "preset" && (
                <div className="controls-grid compact-controls">
                  <label className="field">
                    <span>Semester preset</span>
                    <select
                      value={semesterIndex}
                      onChange={(event) => applyPreset(Number(event.target.value))}
                    >
                      {semesterPresets.map((semester, index) => (
                        <option value={index} key={semester.label}>
                          {semester.label} - {semester.totalCredits} credits
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="quiet-summary">
                    <span>Active credits</span>
                    <strong>{currentCredits}</strong>
                  </div>
                </div>
              )}

              {mode === "custom" && (
                <div className="controls-grid compact-controls">
                  <label className="field">
                    <span>Number of subjects</span>
                    <div className="stepper">
                      <button type="button" onClick={() => resizeCustomSubjects(subjectCount - 1)} aria-label="Remove one subject">
                        <Minus size={16} />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={14}
                        value={subjectCount}
                        onChange={(event) => resizeCustomSubjects(Number(event.target.value))}
                      />
                      <button type="button" onClick={() => resizeCustomSubjects(subjectCount + 1)} aria-label="Add one subject">
                        <Plus size={16} />
                      </button>
                    </div>
                  </label>
                  <div className="quiet-summary">
                    <span>Custom credits</span>
                    <strong>{currentCredits}</strong>
                  </div>
                </div>
              )}

              {showScale && (
                <div className="scale-strip">
                  {gradeRows.map((row) => (
                    <span key={row}>{row}</span>
                  ))}
                </div>
              )}

              <div className="mobile-score-bar" aria-label="Current GPA summary">
                <span>
                  GPA <strong>{formatNumber(liveSemesterGpa)}</strong>
                </span>
                <span>
                  CGPA <strong>{formatNumber(estimatedCgpa)}</strong>
                </span>
                <span>
                  Credits <strong>{liveCredits}</strong>
                </span>
              </div>

              <div className="subject-list" aria-label="Subject marks and credits">
            {subjects.map((subject, index) => {
              const summary = summaries[index];
              return (
                <article className="subject-row" key={subject.id}>
                  <div className="subject-main">
                    <div className="subject-title">
                      <span>{index + 1}</span>
                      <input
                        aria-label={`Subject ${index + 1} title`}
                        value={subject.title}
                        onChange={(event) => updateSubject(subject.id, { title: event.target.value })}
                      />
                    </div>
                    <input
                      className="code-input"
                      aria-label={`Subject ${index + 1} code`}
                      placeholder="Code"
                      value={subject.code}
                      onChange={(event) => updateSubject(subject.id, { code: event.target.value })}
                    />
                  </div>

                  <div className="component-grid">
                    <CreditBox
                      label="Theory"
                      credits={subject.theoryCredits}
                      marks={subject.theoryMarks}
                      onCredits={(value) => updateSubject(subject.id, { theoryCredits: value })}
                      onMarks={(value) => updateSubject(subject.id, { theoryMarks: value })}
                    />
                    <CreditBox
                      label="Lab"
                      credits={subject.labCredits}
                      marks={subject.labMarks}
                      onCredits={(value) => updateSubject(subject.id, { labCredits: value })}
                      onMarks={(value) => updateSubject(subject.id, { labMarks: value })}
                    />
                    <CreditBox
                      label="Clinical"
                      credits={subject.clinicalCredits}
                      marks={subject.clinicalMarks}
                      onCredits={(value) => updateSubject(subject.id, { clinicalCredits: value })}
                      onMarks={(value) => updateSubject(subject.id, { clinicalMarks: value })}
                    />
                  </div>

                  <div className="subject-footer">
                    <label>
                      <span>Status</span>
                      <select
                        value={subject.status}
                        onChange={(event) => updateSubject(subject.id, { status: event.target.value as Status })}
                      >
                        <option value="active">Active</option>
                        <option value="withdrawn">Withdrawal</option>
                        <option value="incomplete">Incomplete</option>
                        <option value="noncredit">Non-credit</option>
                      </select>
                    </label>
                    <div className="subject-score">
                      <strong>{summary.grade}</strong>
                      <span>
                        {summary.excluded
                          ? "Excluded"
                          : `${summary.rounded}% - ${formatNumber(summary.point, 1)} GP`}
                      </span>
                    </div>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Delete ${subject.title}`}
                      onClick={() => removeSubject(subject.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
              </div>
            </>
          )}

          {mode === "first50" && (
            <div className="first50-panel">
              <section className="first50-card" aria-label="First 50 percent aggregate calculator">
                <div className="first50-head">
                  <div>
                    <p className="eyebrow">First 50% calculator</p>
                    <h2>Internal aggregate</h2>
                  </div>
                  <div className="first50-total">
                    <span>{formatNumber(first50ComponentObtained, 1)} / {formatNumber(first50ComponentTotal, 1)}</span>
                    <strong>{formatNumber(calculatedFirst50, 1)}/50</strong>
                  </div>
                </div>

                <div className="first50-setup">
                  <label className="field">
                    <span>Apply to subject</span>
                    <select
                      value={selectedFirst50Subject?.id ?? ""}
                      onChange={(event) => setFirst50SubjectId(event.target.value)}
                    >
                      {first50Subjects.length === 0 && <option value="">No active subjects</option>}
                      {first50Subjects.map((subject) => (
                        <option value={subject.id} key={subject.id}>
                          {subject.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="apply-button"
                    type="button"
                    onClick={applyFirst50Aggregate}
                    disabled={!selectedFirst50Subject}
                  >
                    Use calculated aggregate
                  </button>
                </div>

                <div className="first50-components">
                  {first50Components.map((component) => {
                    const componentPercent = component.total > 0 ? (component.obtained / component.total) * 100 : 0;
                    return (
                      <div className="first50-row" key={component.id}>
                        <input
                          aria-label="First 50 component name"
                          value={component.label}
                          onChange={(event) => updateFirst50Component(component.id, { label: event.target.value })}
                        />
                        <label>
                          <span>Obtained</span>
                          <input
                            type="number"
                            min={0}
                            max={component.total || 500}
                            step={0.1}
                            value={component.obtained}
                            onChange={(event) =>
                              updateFirst50Component(component.id, {
                                obtained: clampNumber(Number(event.target.value), 0, component.total || 500),
                              })
                            }
                          />
                        </label>
                        <label>
                          <span>Out of</span>
                          <input
                            type="number"
                            min={0}
                            max={500}
                            step={0.1}
                            value={component.total}
                            onChange={(event) =>
                              updateFirst50Component(component.id, {
                                total: clampNumber(Number(event.target.value), 0, 500),
                              })
                            }
                          />
                        </label>
                        <div className="component-score">
                          <span>{formatNumber(componentPercent, 0)}%</span>
                        </div>
                        <button
                          className="icon-button"
                          type="button"
                          aria-label={`Remove ${component.label}`}
                          onClick={() => removeFirst50Component(component.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button className="add-component-button" type="button" onClick={addFirst50Component}>
                  <Plus size={16} />
                  Add component
                </button>
              </section>

              <section className="first50-card compact" aria-label="Subject first 50 and final exam entries">
                <div className="first50-head">
                  <div>
                    <p className="eyebrow">Final inputs</p>
                    <h2>Subject scores</h2>
                  </div>
                </div>
                <div className="subject-final-list">
                  {subjects.map((subject, index) => {
                    const summary = summaries[index];
                    return (
                      <div className={summary.excluded ? "subject-final-row muted" : "subject-final-row"} key={subject.id}>
                        <div>
                          <strong>{subject.title}</strong>
                          <span>{summary.excluded ? "Excluded from GPA" : `${summary.credits} credits counted`}</span>
                        </div>
                        <label>
                          <span>First /50</span>
                          <input
                            type="number"
                            min={0}
                            max={50}
                            step={0.1}
                            value={subject.firstAggregate}
                            disabled={summary.excluded}
                            onChange={(event) =>
                              updateSubject(subject.id, {
                                firstAggregate: clampNumber(Number(event.target.value), 0, 50),
                              })
                            }
                          />
                        </label>
                        <label>
                          <span>Final /50</span>
                          <input
                            type="number"
                            min={0}
                            max={50}
                            step={0.1}
                            value={subject.plannedFinalMarks}
                            disabled={summary.excluded}
                            onChange={(event) =>
                              updateSubject(subject.id, {
                                plannedFinalMarks: clampNumber(Number(event.target.value), 0, 50),
                              })
                            }
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>

        <aside className="results-panel" aria-label="Estimated GPA results">
          <div className="estimator-head">
            <div>
              <p className="eyebrow">Live estimators</p>
              <h2>Study forecast</h2>
            </div>
            <span>{mode === "preset" ? semesterPresets[semesterIndex].label : mode === "custom" ? "Custom plan" : "First 50%"}</span>
          </div>

          <div className="score-card primary-score">
            <p>{liveGpaLabel}</p>
            <strong>{formatNumber(liveSemesterGpa)}</strong>
            <div className="meter" aria-hidden="true">
              <span style={{ width: `${confidence}%` }} />
            </div>
            <small>
              {activeSubjects} active subjects - {liveCredits} GPA credits
            </small>
          </div>

          <div className="score-grid">
            <div className="score-card">
              <p>Grade points</p>
              <strong>{formatNumber(liveGradePoints)}</strong>
              <small>Weighted by credit hours</small>
            </div>
            <div className="score-card">
              <p>Estimated CGPA</p>
              <strong>{formatNumber(estimatedCgpa)}</strong>
              <small>{cgpaCredits} total credits counted</small>
            </div>
          </div>

          <div className="exam-card">
            <div className="planner-head">
              <Target size={18} />
              <h2>Final exam planner</h2>
            </div>
            <div className="planner-grid">
              <label className="field">
                <span>Target semester GPA</span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.01}
                  value={targetSemesterGpa}
                  onChange={(event) => setTargetSemesterGpa(clampNumber(Number(event.target.value), 0, 4))}
                />
              </label>
              <div className="mini-metric hero-metric">
                <span>Final needed</span>
                <strong>{formatMarks(finalPlan.balancedFinal, "/50")}</strong>
              </div>
              <div className="mini-metric">
                <span>First 50 aggregate</span>
                <strong>{formatNumber(firstAggregate, 1)}/50</strong>
              </div>
              <div className="mini-metric">
                <span>Projected GPA</span>
                <strong>{formatNumber(projectedSemesterGpa)}</strong>
              </div>
            </div>
            <div className={finalPlan.possible ? "target-note" : "target-note warning"}>
              {finalPlannerStatus}
            </div>
            <div className="final-plan-list" aria-label="Subject wise final marks target">
              {activeSubjects === 0 && <div className="empty-plan">No active GPA subjects selected</div>}
              {subjects.map((subject, index) => {
                const summary = summaries[index];
                if (summary.excluded) return null;
                const finalPlanItem = finalPlanItems.get(subject.id);
                const needed = finalPlanItem?.requiredFinal ?? null;
                const projected = projectedExamSummaries[index];
                return (
                  <div className={needed === null ? "final-plan-row warning" : "final-plan-row"} key={subject.id}>
                    <div>
                      <strong>{subject.title}</strong>
                      <span>
                        First {formatNumber(subject.firstAggregate, 1)}/50 - planned total {projected.rounded}%
                      </span>
                    </div>
                    <div>
                      <span>Need</span>
                      <strong>{formatMarks(needed, "/50")}</strong>
                      <small>
                        {needed === null
                          ? `Max total ${roundedMark(examTotalMark(subject, 50))}%`
                          : `${roundedMark(finalPlanItem?.projectedTotal ?? 0)}% - ${formatNumber(finalPlanItem?.point ?? 0, 1)} GP`}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="planner-card">
            <div className="planner-head">
              <Sparkles size={18} />
              <h2>CGPA planner</h2>
            </div>
            <div className="planner-grid">
              <label className="field">
                <span>Previous credits</span>
                <input
                  type="number"
                  min={0}
                  value={previousCredits}
                  onChange={(event) => setPreviousCredits(clampNumber(Number(event.target.value), 0, 200))}
                />
              </label>
              <label className="field">
                <span>Previous CGPA</span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.01}
                  value={previousCgpa}
                  onChange={(event) => setPreviousCgpa(clampNumber(Number(event.target.value), 0, 4))}
                />
              </label>
              <label className="field">
                <span>Target CGPA</span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.01}
                  value={targetCgpa}
                  onChange={(event) => setTargetCgpa(clampNumber(Number(event.target.value), 0, 4))}
                />
              </label>
            </div>
            <div className="target-note">{targetStatus}</div>
          </div>

          <div className="prior-card">
            <div className="prior-head">
              <h2>Semester history</h2>
              <button type="button" onClick={addPriorSemester}>
                <Plus size={15} />
                Add
              </button>
            </div>
            <div className="prior-list">
              {priorSemesters.map((semester) => (
                <div className="prior-row" key={semester.id}>
                  <input
                    aria-label="Previous semester label"
                    value={semester.label}
                    onChange={(event) =>
                      setPriorSemesters((current) =>
                        current.map((item) =>
                          item.id === semester.id ? { ...item, label: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label="Previous semester credits"
                    type="number"
                    min={0}
                    max={30}
                    value={semester.credits}
                    onChange={(event) =>
                      setPriorSemesters((current) =>
                        current.map((item) =>
                          item.id === semester.id
                            ? { ...item, credits: clampNumber(Number(event.target.value), 0, 30) }
                            : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label="Previous semester GPA"
                    type="number"
                    min={0}
                    max={4}
                    step={0.01}
                    value={semester.gpa}
                    onChange={(event) =>
                      setPriorSemesters((current) =>
                        current.map((item) =>
                          item.id === semester.id
                            ? { ...item, gpa: clampNumber(Number(event.target.value), 0, 4) }
                            : item,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove previous semester"
                    onClick={() =>
                      setPriorSemesters((current) =>
                        current.length === 1
                          ? [{ ...current[0], credits: 0, gpa: 0 }]
                          : current.filter((item) => item.id !== semester.id),
                      )
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <footer className="studio-footer" aria-label="Eagle Soft branding">
        <div className="eagle-brand-card">
          <div className="eagle-brand-logo" aria-hidden="true">
            <span className="eagle-ring eagle-ring-one" />
            <span className="eagle-ring eagle-ring-two" />
            <Image
              src={`${assetBasePath}/eagle-soft-logo.png`}
              alt=""
              width={760}
              height={760}
            />
          </div>
          <div className="eagle-brand-copy">
            <p className="footer-kicker">Designed by Eagle Soft</p>
            <h2>Eagle Soft</h2>
            <p className="dedication-line">A gift to my beloved and talented sister Zahra</p>
            <a className="brand-mail" href="mailto:shahbaz.ahmad444@gmail.com">
              <Mail size={16} />
              Email: shahbaz.ahmad444@gmail.com
            </a>
          </div>
          <div className="brand-assurance">
            <ShieldCheck size={16} />
            <span>Academic planning only. No student data leaves this browser.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

function CreditBox({
  label,
  credits,
  marks,
  onCredits,
  onMarks,
}: {
  label: string;
  credits: number;
  marks: number;
  onCredits: (value: number) => void;
  onMarks: (value: number) => void;
}) {
  const disabled = credits <= 0;
  return (
    <fieldset className={disabled ? "credit-box muted" : "credit-box"}>
      <legend>{label}</legend>
      <label>
        <span>Credit</span>
        <input
          type="number"
          min={0}
          max={8}
          step={1}
          value={credits}
          onChange={(event) => onCredits(clampNumber(Number(event.target.value), 0, 8))}
        />
      </label>
      <label>
        <span>Marks</span>
        <input
          type="number"
          min={0}
          max={100}
          step={0.1}
          value={marks}
          disabled={disabled}
          onChange={(event) => onMarks(clampNumber(Number(event.target.value), 0, 100))}
        />
      </label>
    </fieldset>
  );
}
