import PDFDocument from 'pdfkit';

export function generateCertificateBuffer({
  studentName,
  courseTitle,
  instructorName,
  completionDate
}) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const buffers = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));

    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f8fbff');
    doc
      .roundedRect(30, 30, doc.page.width - 60, doc.page.height - 60, 18)
      .lineWidth(3)
      .strokeColor('#10324a')
      .stroke();

    doc.fontSize(18).fillColor('#47627a').text('Certificate of Completion', { align: 'center' });
    doc.moveDown(1.5);
    doc.fontSize(34).fillColor('#0b2033').text(studentName, { align: 'center' });
    doc.moveDown(0.8);
    doc
      .fontSize(16)
      .fillColor('#4e687b')
      .text('has successfully completed the course', { align: 'center' });
    doc.moveDown(0.8);
    doc.fontSize(26).fillColor('#ff9b2f').text(courseTitle, { align: 'center' });
    doc.moveDown(1.2);
    doc
      .fontSize(14)
      .fillColor('#4e687b')
      .text(
        `Issued on ${new Date(completionDate).toLocaleDateString()} under the instruction of ${instructorName}.`,
        { align: 'center' }
      );
    doc.moveDown(3);
    doc.moveTo(120, 520).lineTo(260, 520).strokeColor('#89a8ba').stroke();
    doc.moveTo(340, 520).lineTo(480, 520).strokeColor('#89a8ba').stroke();
    doc.fillColor('#0b2033').fontSize(12).text('Learning Platform', 135, 525);
    doc.text(instructorName, 365, 525);

    doc.end();
  });
}

