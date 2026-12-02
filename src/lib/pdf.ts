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
  doc.setFillColor(10, 17, 40);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CHIPPATH — Personalized Semiconductor Roadmap', margin, 36);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Student: ${profile.name} (${profile.branch}, Sem ${profile.semester})  |  Target: ${career.title}`,
    margin,
    56
  );
  doc.text(
    `Schedule: ${roadmap.config.hoursPerDay} hrs/day for ${roadmap.config.targetWeeks} weeks (${roadmap.summary.targetBudgetHours} hrs)  |  Progress: ${progress.completedCount}/${progress.totalCount} (${progress.percentage}%)`,
    margin,
    72
  );

  y = 110;

  // Why this plan box
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Why This Plan (Rule-Based Personalization)', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const whyLines = doc.splitTextToSize(roadmap.summary.explanation, maxLineWidth) as string[];
  doc.text(whyLines, margin, y);
  y += whyLines.length * 13 + 16;

  // Phases
  for (const phase of roadmap.phases) {
    checkPageBreak(70);

    doc.setFillColor(238, 244, 255);
    doc.rect(margin, y - 12, maxLineWidth, 24, 'F');
    doc.setTextColor(29, 100, 232);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(
      `Phase ${phase.phaseNumber}: ${phase.title}  (${phase.estimatedHours} hrs / ~${phase.estimatedWeeks} wks)`,
      margin + 8,
      y + 4
    );
    y += 22;

    if (phase.topics.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text('All introductory topics in this phase were fast-tracked (score >= 4).', margin + 8, y);
      y += 18;
    }

    for (const topic of phase.topics) {
      const done = completedSet.has(topic.id);
      const statusTag = done ? '[DONE]' : '[    ]';
      const titleLine = `${statusTag} ${topic.title} (${topic.adjustedHours} hrs — ${topic.adaptation})`;
      const wrappedTitle = doc.splitTextToSize(titleLine, maxLineWidth - 16) as string[];
      const wrappedObj = doc.splitTextToSize(
        `Objective: ${topic.learningObjective}`,
        maxLineWidth - 26
      ) as string[];

      checkPageBreak((wrappedTitle.length + wrappedObj.length) * 13 + 10);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(done ? 22 : 15, done ? 163 : 23, done ? 74 : 42);
      doc.text(wrappedTitle, margin + 8, y);
      y += wrappedTitle.length * 12;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(wrappedObj, margin + 18, y);
      y += wrappedObj.length * 12 + 8;
    }

    if (phase.skippedTopics.length > 0) {
      checkPageBreak(24);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      const skippedNames = phase.skippedTopics.map((t) => t.title).join('; ');
      const skipLines = doc.splitTextToSize(
        `Fast-tracked / Skipped (Score >= 4): ${skippedNames}`,
        maxLineWidth - 16
      ) as string[];
      doc.text(skipLines, margin + 8, y);
      y += skipLines.length * 11 + 6;
    }

    y += 8;
  }

  doc.save(`CHIPPATH-${career.shortTitle.replace(/\s+/g, '-')}-Roadmap.pdf`);
}

