import { jsPDF } from 'jspdf';
import { CAREER_MAP } from '../data/careers';
import { calculateRoadmapProgress } from './scoring';
import { GeneratedRoadmap, StudentProfile } from '../types';

export function exportRoadmapPdf(
  roadmap: GeneratedRoadmap,
  profile: StudentProfile,
  completedTopicIds: string[]
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const career = CAREER_MAP[roadmap.config.careerId];
  const progress = calculateRoadmapProgress(roadmap, completedTopicIds);
  const completedSet = new Set(completedTopicIds);

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxLineWidth = pageWidth - margin * 2;
  let y = 48;

  const checkPageBreak = (neededHeight: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (y + neededHeight > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(6, 7, 11);
  doc.rect(0, 0, pageWidth, 94, 'F');
  doc.setTextColor(138, 107, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CHIPPATH — Personalized EC / ECE Career Roadmap', margin, 36);

  doc.setTextColor(201, 210, 220);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const displayName = profile.name.trim() || 'EC/ECE Student';
  const careerLabel = profile.customCareerTitle
    ? `${profile.customCareerTitle} (Template: ${career.title})`
    : career.title;
  doc.text(
    `Student: ${displayName} (${profile.branch}, Sem ${profile.semester}, ${profile.academicYear})  |  Track: ${careerLabel}`,
    margin,
    56
  );
  doc.text(
    `Budget: ${roadmap.feasibility.availableHours} hrs (${roadmap.config.hoursPerDay}h/day × 6d/wk × ${roadmap.config.targetWeeks} wks)  |  Progress: ${progress.completedCount}/${progress.totalCount} (${progress.percentage}%)`,
    margin,
    74
  );

  y = 114;

  doc.setTextColor(17, 21, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Deterministic Plan Reasoning (Rule-Based Engine)', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);
  const whyLines = doc.splitTextToSize(roadmap.planReasoning, maxLineWidth) as string[];
  doc.text(whyLines, margin, y);
  y += whyLines.length * 13 + 16;

  for (const phase of roadmap.phases) {
    checkPageBreak(70);

    doc.setFillColor(238, 234, 255);
    doc.rect(margin, y - 12, maxLineWidth, 24, 'F');
    doc.setTextColor(96, 65, 220);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(
      `Phase ${phase.phaseNumber}: ${phase.title} (${phase.estimatedHours} hrs)`,
      margin + 8,
      y + 4
    );
    y += 22;

    if (phase.topics.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('No active topics in current filter mode.', margin + 8, y);
      y += 16;
    }

    for (const topic of phase.topics) {
      const done = completedSet.has(topic.id);
      const statusTag = topic.skipped ? '[SKIPPED]' : done ? '[DONE]' : '[TODO]';
      const syllabusBadge = topic.aheadOfSyllabus ? ' [Ahead of syllabus]' : '';
      const titleLine = `${statusTag} ${topic.name} (${topic.adjustedHours} hrs — ${topic.statusTag})${syllabusBadge}`;
      const wrappedTitle = doc.splitTextToSize(titleLine, maxLineWidth - 16) as string[];
      const wrappedWhy = doc.splitTextToSize(
        `Why it matters: ${topic.whyItMatters}`,
        maxLineWidth - 26
      ) as string[];

      checkPageBreak((wrappedTitle.length + wrappedWhy.length) * 12 + 12);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(done ? 22 : 17, done ? 163 : 21, done ? 74 : 34);
      doc.text(wrappedTitle, margin + 8, y);
      y += wrappedTitle.length * 12;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(wrappedWhy, margin + 18, y);
      y += wrappedWhy.length * 12 + 8;
    }

    y += 8;
  }

  doc.save(`CHIPPATH-${career.shortTitle.replace(/\s+/g, '-')}-Roadmap.pdf`);
}
