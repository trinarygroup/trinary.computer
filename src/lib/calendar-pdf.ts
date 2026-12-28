import { monthWeeks } from './calendar';

export type Orientation = 'landscape' | 'portrait';

type CalendarOptions = {
  orientation: Orientation;
  year: number;
  system: string;
  months: string[];
  weekdays: string[];
  format: (value: number) => string;
};

export async function calendarPdf({ orientation, year, system, months, weekdays, format }: CalendarOptions) {
  const [{ jsPDF }, { default: ptMono }] = await Promise.all([
    import('jspdf'),
    import('@expo-google-fonts/pt-mono/400Regular/PTMono_400Regular.ttf?inline'),
  ]);
  const pdf = new jsPDF({ orientation, unit: 'pt', format: 'a4', compress: true, putOnlyUsedFonts: true });
  // Embed a monospaced font with Cyrillic and the mathematical minus sign.
  pdf.addFileToVFS('PTMono.ttf', ptMono.split(',')[1]);
  pdf.addFont('PTMono.ttf', 'PT Mono', 'normal');
  pdf.setFont('PT Mono', 'normal');
  pdf.setProperties({ title: `${year} · ${system}`, author: 'trinary.computer' });

  const ink = '#252d38';
  const muted = '#586575';
  const accent = '#c3450b';
  const margin = 30;
  const right = pdf.internal.pageSize.getWidth() - margin;
  const footer = pdf.internal.pageSize.getHeight() - 27;
  const portrait = orientation === 'portrait';
  const columns = portrait ? 3 : 4;
  const gap = portrait ? 14 : 22;
  const monthWidth = (right - margin - (columns - 1) * gap) / columns;
  const cellWidth = monthWidth / 7;
  const gridTop = 86;
  const rowHeight = (footer - gridTop) / (12 / columns);
  const weekHeight = portrait ? 20 : 17;
  const digits = (value: number) => format(value).toUpperCase();
  const daySize = digits(1).length === 4 ? cellWidth / 3 : 10;

  pdf.setFontSize(24).setTextColor(ink).text(String(year), margin, 44);
  pdf.setTextColor(accent).text(digits(year), margin + 78, 44);
  pdf.setFontSize(13).setTextColor(muted).text(system, right, 43, { align: 'right' });
  pdf.setDrawColor('#cad1d9').line(margin, 58, right, 58);

  // Keep the month rows aligned even when a month needs six weeks.
  months.forEach((name, month) => {
    const x = margin + (month % columns) * (monthWidth + gap);
    const y = gridTop + Math.floor(month / columns) * rowHeight;
    const center = (column: number) => x + (column + 0.5) * cellWidth;
    pdf.setFontSize(14).setTextColor(ink).text(name, x, y);
    pdf.setFontSize(9).setTextColor(muted);
    weekdays.forEach((label, column) => pdf.text(label, center(column), y + 20, { align: 'center' }));
    pdf.line(x, y + 26, x + monthWidth, y + 26);
    pdf.setFontSize(daySize);
    monthWeeks(year, month).forEach((week, row) => {
      week.forEach((day, column) => {
        if (day === null) return;
        pdf.setTextColor(column >= 5 ? accent : ink);
        pdf.text(digits(day), center(column), y + 41 + row * weekHeight, { align: 'center' });
      });
    });
  });
  pdf.setFontSize(9).setTextColor(muted).text('trinary.computer', right, footer, { align: 'right' });
  return pdf;
}
