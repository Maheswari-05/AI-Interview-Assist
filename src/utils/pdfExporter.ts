import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InterviewReport } from '../types/index.js';

/**
 * PDF Exporter Utility
 * Generates professional PDF reports from interview results
 */

interface ExportOptions {
  filename?: string;
  quality?: 'low' | 'medium' | 'high';
  includeMetadata?: boolean;
}

export class PDFExporter {
  /**
   * Export interview report to PDF
   */
  static async exportReportToPDF(
    element: HTMLElement,
    report: InterviewReport,
    options: ExportOptions = {}
  ): Promise<boolean> {
    const {
      filename = `VIVAI_Interview_Report_${report.jobRole.replace(/\s+/g, '_')}_${report.sessionId}.pdf`,
      quality = 'high',
      includeMetadata = true,
    } = options;

    try {
      // Determine scale based on quality
      const scale = quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;

      // Convert element to canvas
      const canvas = await html2canvas(element, {
        scale,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1280,
        ignoreElements: (el) => {
          return el.classList.contains('no-print-pdf') || 
                 el.classList.contains('print:hidden');
        },
      });

      // Create PDF from canvas
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      // Add metadata if requested
      if (includeMetadata) {
        pdf.setProperties({
          title: `VIVAI Interview Report - ${report.jobRole}`,
          subject: `Interview evaluation for ${report.jobRole} position`,
          author: 'VIVAI Interview Preparation Assistant',
          keywords: `interview, evaluation, ${report.jobRole}, ${report.interviewType}`,
          creator: 'VIVAI',
        });
      }

      // Calculate image dimensions for PDF
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save PDF
      pdf.save(filename);
      return true;
    } catch (error) {
      console.error('Error exporting PDF:', error);
      return false;
    }
  }

  /**
   * Generate simple text-based report for fallback
   */
  static generateSimpleReport(report: InterviewReport): string {
    const lines: string[] = [];

    lines.push('='.repeat(60));
    lines.push('VIVAI INTERVIEW EVALUATION REPORT');
    lines.push('='.repeat(60));
    lines.push('');

    lines.push(`Job Role: ${report.jobRole}`);
    lines.push(`Experience Level: ${report.experienceLevel}`);
    lines.push(`Interview Type: ${report.interviewType}`);
    lines.push(`Overall Score: ${report.overallScore}/100`);
    lines.push(`Date: ${new Date(report.completedAt).toLocaleDateString()}`);
    lines.push('');

    lines.push('-'.repeat(60));
    lines.push('PERFORMANCE METRICS');
    lines.push('-'.repeat(60));
    lines.push(`Technical Accuracy: ${report.metricsRadar.technicalAccuracy}/100`);
    lines.push(`Communication: ${report.metricsRadar.communication}/100`);
    lines.push(`Confidence: ${report.metricsRadar.confidence}/100`);
    lines.push(`Completeness: ${report.metricsRadar.completeness}/100`);
    lines.push(`Problem Solving: ${report.metricsRadar.problemSolving}/100`);
    lines.push(`Best Practices: ${report.metricsRadar.bestPractices}/100`);
    lines.push('');

    lines.push('-'.repeat(60));
    lines.push('STRENGTHS');
    lines.push('-'.repeat(60));
    report.strengths.forEach((strength) => {
      lines.push(`• ${strength}`);
    });
    lines.push('');

    lines.push('-'.repeat(60));
    lines.push('AREAS FOR IMPROVEMENT');
    lines.push('-'.repeat(60));
    report.weaknesses.forEach((weakness) => {
      lines.push(`• ${weakness}`);
    });
    lines.push('');

    lines.push('-'.repeat(60));
    lines.push('TOPIC BREAKDOWN');
    lines.push('-'.repeat(60));
    report.topicBreakdown.forEach((topic) => {
      lines.push(`${topic.topic}: ${topic.score}/100 (${topic.status})`);
    });
    lines.push('');

    return lines.join('\n');
  }

  /**
   * Download text report as file
   */
  static downloadTextReport(report: InterviewReport): void {
    const content = this.generateSimpleReport(report);
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', `VIVAI_Interview_Report_${report.jobRole.replace(/\s+/g, '_')}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }

  /**
   * Copy report to clipboard
   */
  static async copyReportToClipboard(report: InterviewReport): Promise<boolean> {
    try {
      const content = this.generateSimpleReport(report);
      await navigator.clipboard.writeText(content);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }
}

export default PDFExporter;
