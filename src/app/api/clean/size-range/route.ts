import { NextRequest, NextResponse } from 'next/server';
import { parseFile } from '@/lib/parsers/fileParser';
import { cleanSizeRange } from '@/lib/cleaners/sizeRangeCleaner';
import {
  exportCleanedFileRange,
  exportErrorReportRange,
  generateFileName,
} from '@/lib/exporters/xlsxExporter';
import { ProcessingResultRange, ProcessingStats } from '@/types';
import { SizeRangeRuleConfig } from '@/types/rules';
import { DEFAULT_RULES_CONFIG } from '@/lib/rules/defaultConfig';

// POST /api/clean/size-range
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const exportType = formData.get('export') as string | null;
    const rulesRaw = formData.get('rules_config') as string | null;

    let rulesConfig: SizeRangeRuleConfig = DEFAULT_RULES_CONFIG.size_range;
    if (rulesRaw) {
      try { rulesConfig = JSON.parse(rulesRaw); } catch { /* use default */ }
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'Aucun fichier fourni' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { rows, missing_columns } = await parseFile(buffer, file.name);

    const results = cleanSizeRange(rows, rulesConfig);
    const processedAt = new Date().toISOString();

    if (exportType === 'cleaned') {
      const xlsxBuffer = await exportCleanedFileRange(results, processedAt);
      return new NextResponse(new Uint8Array(xlsxBuffer), {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${generateFileName('size_range_cleaned')}"`,
        },
      });
    }

    if (exportType === 'errors') {
      const xlsxBuffer = await exportErrorReportRange(results);
      return new NextResponse(new Uint8Array(xlsxBuffer), {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${generateFileName('size_range_errors')}"`,
        },
      });
    }

    const stats: ProcessingStats = {
      total: results.length,
      valid: results.filter((r) => r.status === 'valid').length,
      corrected: results.filter((r) => r.status === 'corrected').length,
      invalid: results.filter((r) => r.status === 'invalid').length,
    };

    const response: ProcessingResultRange = {
      results,
      stats,
      missing_columns,
      processed_at: processedAt,
    };

    return NextResponse.json({ success: true, data: response });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
